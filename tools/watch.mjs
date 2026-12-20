// 命令行放映入口。支持离线合并，校验已有影片成功后不会重复下载。
import fs from 'node:fs'
import { join, resolve, dirname } from 'node:path'
import { createHash } from 'node:crypto'
import { fileURLToPath } from 'node:url'
import { readAsset } from './build.mjs'
import { download, digest } from './reference.mjs'
import { outputs, workspace } from './paths.mjs'
import { serve } from './server.mjs'
export const manifest = readAsset('release.json')
const logPrefix = '[restoreFilm 还原原版影片][tag=' + manifest.tag + ']'

export async function joinParts(dir, output, meta = manifest) {
  if (fs.existsSync(output)) {
    if (fs.statSync(output).size === meta.bytes && (await digest(output)) === meta.sha256) return output
    throw Error(logPrefix + ' 目标已存在且校验不符，原文件已保留')
  }
  const tmp = output + '.' + process.pid + '.part'
  const hash = createHash('sha256')
  fs.mkdirSync(dirname(output), { recursive: true })
  let bytes = 0
  const fd = fs.openSync(tmp, 'wx')
  try {
    for (const info of meta.parts) {
      const file = join(dir, info.name)
      if (!fs.existsSync(file) || fs.statSync(file).size !== info.bytes)
        throw Error(logPrefix + ' 分卷缺失或不完整 ' + info.name)
      const part = createHash('sha256')
      for await (const block of fs.createReadStream(file, { highWaterMark: 2 ** 20 })) {
        hash.update(block)
        part.update(block)
        let written = 0
        while (written < block.length) written += fs.writeSync(fd, block, written, block.length - written)
        bytes += written
      }
      if (part.digest('hex') !== info.sha256) throw Error(logPrefix + ' 校验失败 ' + info.name)
    }
    if (bytes !== meta.bytes || hash.digest('hex') !== meta.sha256) throw Error(logPrefix + ' 合并校验不符')
    fs.fsyncSync(fd)
  } catch (e) {
    fs.rmSync(tmp, { force: true })
    throw e
  } finally {
    fs.closeSync(fd)
  }
  if (fs.existsSync(output)) {
    fs.rmSync(tmp)
    throw Error(logPrefix + ' 目标已存在，已停止覆盖')
  }
  fs.renameSync(tmp, output)
  console.log(logPrefix, '校验通过 SHA-256', meta.sha256)
  return output
}
export async function restore(dir) {
  const file = join(outputs, manifest.name)
  const parts = dir ? resolve(dir) : join(workspace, 'download')
  if (!dir && !fs.existsSync(file)) {
    for (const item of manifest.parts) {
      const url =
        'https://github.com/' + manifest.project + '/releases/download/' + manifest.tag + '/' + item.name
      await download(url, join(parts, item.name), item.sha256, item.name, item.bytes)
    }
  }
  return joinParts(parts, file)
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [mode, ...args] = process.argv.slice(2)
  if (mode && mode !== '--join') throw Error(logPrefix + ' 用法 npm run restore -- 分卷所在目录')
  await restore(mode === '--join' ? (args[0] ?? outputs) : undefined)
  if (mode !== '--join') await serve()
}
