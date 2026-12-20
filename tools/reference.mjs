// 原片由独立项目维护。仅在第一次拍摄需要原片的场次时下载，并核对发布方的 SHA-256。
import fs from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createHash } from 'node:crypto'
import { pipeline } from 'node:stream/promises'
import { setTimeout as pause } from 'node:timers/promises'
import { reference, sourceName } from './paths.mjs'
export const project = 'SherlockGy/gipsy-danger-metal'
export const referenceHash = '3a8d9b274dbab70652b0754841e1ae6b9025a54da8add57d5d7ddbbe9f1a03c5'
export const url = 'https://github.com/' + project + '/releases/download/v1.0.0/' + sourceName

export async function digest(file) {
  const hash = createHash('sha256')
  for await (const block of fs.createReadStream(file)) hash.update(block)
  return hash.digest('hex')
}
// 一块完整校验长度后才记入缓存。中断后重跑同一命令，只读取还没完成的区间。
export async function download(url, file, expected, label, size) {
  const logPrefix = '[fetchMedia 下载影片][asset=' + label + ']'
  if (!Number.isSafeInteger(size) || size <= 0 || !/^[0-9a-f]{64}$/.test(expected))
    throw Error(logPrefix + ' 清单内容无效')
  if (fs.existsSync(file)) {
    if (fs.statSync(file).size !== size || (await digest(file)) !== expected)
      throw Error(logPrefix + ' 已有文件与发行校验值不符，已原样保留')
    return file
  }
  const step = 16 * 1024 * 1024
  const count = Math.ceil(size / step)
  const cache = file + '.ranges-' + expected.slice(0, 16)
  fs.mkdirSync(dirname(file), { recursive: true })
  fs.mkdirSync(cache, { recursive: true })
  const part = (i) => join(cache, i + '.chunk')
  const tmp = file + '.' + process.pid + '.part'
  const pending = []
  let done = 0,
    source = url
  for (let i = 0; i < count; i++) {
    const start = i * step,
      end = Math.min(size, (i + 1) * step) - 1
    if (fs.statSync(part(i), { throwIfNoEntry: false })?.size === end - start + 1) done++
    else pending.push({ i, start, end })
  }
  console.log(logPrefix, '已缓存', done, '/', count, '块')
  async function readBlock({ i, start, end }) {
    const temp = part(i) + '.' + process.pid + '.part'
    for (let attempt = 0; attempt < 4; attempt++) {
      try {
        const response = await fetch(source, {
          headers: { Range: 'bytes=' + start + '-' + end, 'Accept-Encoding': 'identity' },
          redirect: 'follow',
          signal: AbortSignal.timeout(6 * 60 * 1000),
        })
        const range = response.headers.get('content-range')
        const complete = response.status === 200 && start === 0 && end === size - 1
        if (!complete && (response.status !== 206 || range !== 'bytes ' + start + '-' + end + '/' + size)) {
          await response.body?.cancel()
          throw Error('未能读取对应区间，HTTP ' + response.status)
        }
        // 带时效的下载地址仅保存在内存中，过期或失败时从公开链接重新获取。
        if (response.redirected) source = response.url
        await pipeline(response.body, fs.createWriteStream(temp, { flags: 'wx' }))
        if (fs.statSync(temp).size !== end - start + 1) throw Error('数据块长度不符')
        fs.renameSync(temp, part(i))
        done++
        if (done === count || done % 4 === 0) console.log(logPrefix, done, '/', count, '块')
        return
      } catch (error) {
        fs.rmSync(temp, { force: true })
        source = url
        if (attempt === 3)
          throw Error(logPrefix + ' 读取第 ' + (i + 1) + ' 块失败，重新运行可续传。' + error.message)
        await pause(750 * 2 ** attempt)
      }
    }
  }
  // 首次请求取得下载地址，再并行读取其余区间，避免重复请求发行详情。
  if (pending.length) await readBlock(pending.shift())
  let error
  async function worker() {
    while (pending.length && !error) {
      try {
        await readBlock(pending.shift())
      } catch (e) {
        error = e
      }
    }
  }
  await Promise.all(Array.from({ length: Math.min(4, pending.length) }, worker))
  if (error) throw error
  const clear = () => {
    for (let i = 0; i < count; i++) fs.rmSync(part(i), { force: true })
    if (fs.readdirSync(cache).length === 0) fs.rmdirSync(cache)
  }
  try {
    const hash = createHash('sha256')
    const fd = fs.openSync(tmp, 'wx')
    try {
      for (let i = 0; i < count; i++) {
        const buf = fs.readFileSync(part(i))
        hash.update(buf)
        let written = 0
        while (written < buf.length) written += fs.writeSync(fd, buf, written, buf.length - written)
      }
      fs.fsyncSync(fd)
    } finally {
      fs.closeSync(fd)
    }
    if (fs.statSync(tmp).size !== size || hash.digest('hex') !== expected) {
      clear()
      throw Error(logPrefix + ' SHA-256 校验失败，已丢弃错误分块')
    }
    if (fs.existsSync(file)) throw Error(logPrefix + ' 目标已存在，已停止覆盖')
    fs.renameSync(tmp, file)
    clear()
    console.log(logPrefix, '校验完成')
    return file
  } finally {
    fs.rmSync(tmp, { force: true })
  }
}
export async function ensureReference() {
  return download(url, reference, referenceHash, sourceName, 764065827)
}
if (process.argv[1] === fileURLToPath(import.meta.url)) await ensureReference()
