// 只在本机回环接口提供只读素材，支持视频随机定位和中文文件名。
import http from 'node:http'
import fs from 'node:fs'
import { join, extname, relative, resolve, isAbsolute } from 'node:path'
import { fileURLToPath } from 'node:url'
import { generated, buildSource } from './build.mjs'
import { source, workspace, assets, root, reference, releaseName, outputs } from './paths.mjs'
const mime = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.wav': 'audio/wav',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.mp4': 'video/mp4',
  '.srt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.md': 'text/plain; charset=utf-8',
}
function within(dir, part) {
  const file = resolve(dir, part)
  const path = relative(dir, file)
  if (
    !path ||
    path.startsWith('..') ||
    isAbsolute(path) ||
    path.split(/[\\/]/).some((s) => s.startsWith('.'))
  )
    return
  if (!fs.statSync(file, { throwIfNoEntry: false })?.isFile()) return
  const actual = relative(fs.realpathSync(dir), fs.realpathSync(file))
  if (actual.startsWith('..') || isAbsolute(actual)) return
  return file
}
export function assetPath(url) {
  const req = decodeURIComponent(url.split('?')[0])
  if (!req.startsWith('/') || req.includes('\0') || req.includes('\\') || req.split('/').includes('..'))
    return
  if (req === '/reference.mp4') return reference
  if (req === '/sound/film.wav') return within(workspace, 'sound/film.wav')
  if (req === '/' + releaseName) return join(outputs, releaseName)
  if (req.startsWith('/plates/')) return within(join(workspace, 'plates'), req.slice(8))
  if (req.startsWith('/assets/')) return within(assets, req.slice(8))
  const sub = req === '/' ? 'index.html' : req.slice(1)
  return within(generated, sub) ?? within(join(root, 'site'), sub) ?? within(source, sub)
}
export function parseRange(value, size) {
  if (!value) return [0, size - 1]
  const match = /^bytes=(\d*)-(\d*)$/.exec(value)
  if (!match || !(match[1] || match[2])) return null
  const a = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]))
  const b = match[2] && match[1] ? Math.min(size - 1, Number(match[2])) : size - 1
  if (!Number.isSafeInteger(a) || !Number.isSafeInteger(b) || a > b || a >= size) return null
  return [a, b]
}
export async function startServer(port = 0) {
  const server = http.createServer((req, res) => {
    const fail = (status, msg) => {
      res.writeHead(status, { 'Content-Type': 'text/plain; charset=utf-8' })
      res.end(msg)
    }
    if (!['GET', 'HEAD'].includes(req.method)) return fail(405, '仅支持只读请求')
    let file
    try {
      file = assetPath(req.url)
    } catch {
      return fail(400, '路径无效')
    }
    if (!file || !fs.existsSync(file)) return fail(404, '未找到素材')
    const { size } = fs.statSync(file)
    const part = parseRange(req.headers.range, size)
    if (!part) {
      res.setHeader('Content-Range', 'bytes */' + size)
      return fail(416, '范围无效')
    }
    const [start, end] = part
    if (req.headers.range) res.setHeader('Content-Range', 'bytes ' + start + '-' + end + '/' + size)
    res.writeHead(req.headers.range ? 206 : 200, {
      'Accept-Ranges': 'bytes',
      'Content-Type': mime[extname(file)] || 'application/octet-stream',
      'Content-Length': end - start + 1,
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    })
    if (req.method === 'HEAD') return res.end()
    const stream = fs.createReadStream(file, { start, end })
    res.on('close', () => stream.destroy())
    stream.on('error', (err) => res.destroy(err))
    stream.pipe(res)
  })
  await new Promise((ok, fail) => {
    server.once('error', fail)
    server.listen(port, '127.0.0.1', ok)
  })
  const url = 'http://127.0.0.1:' + server.address().port
  return {
    url,
    close: () =>
      new Promise((resolve) => {
        server.close(resolve)
        server.closeAllConnections()
      }),
  }
}
export async function serve() {
  const logPrefix = '[serveScreening 放映厅][scene=all]'
  await buildSource()
  const server = await startServer(Number(process.env.PORT ?? 0))
  console.log(logPrefix, '打开', server.url, ' 按 Ctrl+C 退出')
  return server
}
if (process.argv[1] === fileURLToPath(import.meta.url)) await serve()
