// 使用本机小样本检查分卷，不需要访问 GitHub 或读取整部影片。
import test from 'node:test'
import assert from 'node:assert/strict'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { createHash } from 'node:crypto'
import fs from 'node:fs'
import http from 'node:http'
import { joinParts } from '../tools/watch.mjs'
import { download } from '../tools/reference.mjs'
import { assetPath, parseRange, startServer } from '../tools/server.mjs'
import { assets } from '../tools/paths.mjs'

const sum = (data) => createHash('sha256').update(data).digest('hex')
function scratch(ctx) {
  const dir = fs.mkdtempSync(join(tmpdir(), 'film-'))
  ctx.after(() => fs.rmSync(dir, { recursive: true, force: true }))
  return dir
}
function fixture(ctx) {
  const dir = scratch(ctx)
  const sample = Buffer.from('单步决策与自主验收')
  const parts = [sample.subarray(0, 7), sample.subarray(7)].map((data, i) => {
    const name = 'film.00' + (i + 1)
    fs.writeFileSync(join(dir, name), data)
    return { name, bytes: data.length, sha256: sum(data) }
  })
  return {
    dir,
    sample,
    output: join(dir, 'film.mp4'),
    meta: { parts, bytes: sample.length, sha256: sum(sample) },
  }
}

test('分卷按字节拼接，已还原的原片可以复用', async (ctx) => {
  const { dir, output, sample, meta } = fixture(ctx)
  assert.equal(await joinParts(dir, output, meta), output)
  assert.deepEqual(fs.readFileSync(output), sample)
  fs.unlinkSync(join(dir, 'film.001'))
  assert.equal(await joinParts(dir, output, meta), output)
})

test('分卷缺失、长度错误、等长损坏和整片哈希错误均被拦截', async (ctx) => {
  const { dir, output, meta } = fixture(ctx)
  const file = join(dir, 'film.002')
  const good = fs.readFileSync(file)
  fs.unlinkSync(file)
  await assert.rejects(joinParts(dir, output, meta), /缺失/)
  fs.writeFileSync(file, good.subarray(1))
  await assert.rejects(joinParts(dir, output, meta), /不完整/)
  fs.writeFileSync(file, Buffer.alloc(good.length))
  await assert.rejects(joinParts(dir, output, meta), /校验失败/)
  fs.writeFileSync(file, good)
  await assert.rejects(joinParts(dir, output, { ...meta, sha256: '0'.repeat(64) }), /合并校验/)
  assert.equal(fs.existsSync(output), false)
  assert(!fs.readdirSync(dir).some((x) => x.endsWith('.part')))
})

test('目标文件有其他内容时原样保留', async (ctx) => {
  const { dir, output, meta } = fixture(ctx)
  fs.writeFileSync(output, '保留原内容')
  await assert.rejects(joinParts(dir, output, meta), /保留/)
  assert.equal(fs.readFileSync(output, 'utf8'), '保留原内容')
})

test('播放器支持首部、尾部和截断的区间，拒绝异常范围', () => {
  assert.deepEqual(parseRange('bytes=0-4', 20), [0, 4])
  assert.deepEqual(parseRange('bytes=4-', 20), [4, 19])
  assert.deepEqual(parseRange('bytes=-5', 20), [15, 19])
  assert.deepEqual(parseRange('bytes=16-22', 20), [16, 19])
  for (const x of ['bytes=-', 'bytes=-0', 'bytes=3-2', 'bytes=20-', 'bytes=0-1,6-8', 'bytes=a-0'])
    assert.equal(parseRange(x, 20), null)
  assert.equal(assetPath('/assets/cover.jpg?test'), join(assets, 'cover.jpg'))
  for (const x of ['/assets/%2e%2e/package.json', '/.git/config', '/assets/../.env', '/assets/%00'])
    assert.equal(assetPath(x), undefined)
})

test('放映服务按范围返回真实字幕，拒绝写入请求', async (ctx) => {
  const server = await startServer()
  ctx.after(() => server.close())
  const href = server.url + '/assets/captions.srt'
  const r = await fetch(href, { headers: { Range: 'bytes=0-31' } })
  assert.equal(r.status, 206)
  assert.deepEqual(
    Buffer.from(await r.arrayBuffer()),
    fs.readFileSync(join(assets, 'captions.srt')).subarray(0, 32),
  )
  assert.equal((await fetch(href, { method: 'POST' })).status, 405)
  assert.equal((await fetch(href, { method: 'HEAD', headers: { Range: 'bytes=123456789-' } })).status, 416)
})

test('续传复用完整分块，核对总校验值，再次执行没有网络请求', async (ctx) => {
  const dir = scratch(ctx)
  const data = Buffer.alloc(16 * 1024 * 1024 + 17, 33)
  const path = join(dir, 'take.mp4')
  const sha = sum(data)
  const cache = path + '.ranges-' + sha.slice(0, 16)
  fs.mkdirSync(cache)
  fs.writeFileSync(join(cache, '0.chunk'), data.subarray(0, -17))
  const received = []
  const server = http.createServer((req, res) => {
    const [a, b] = parseRange(req.headers.range, data.length)
    received.push([a, b])
    res.writeHead(206, { 'Content-Range': 'bytes ' + a + '-' + b + '/' + data.length })
    res.end(data.subarray(a, b + 1))
  })
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok))
  ctx.after(() => server.close())
  const url = 'http://127.0.0.1:' + server.address().port + '/take.mp4'
  for (let n = 0; n < 2; n++) assert.equal(await download(url, path, sha, 'sample', data.length), path)
  assert.deepEqual(received, [[data.length - 17, data.length - 1]])
  assert.equal(sum(fs.readFileSync(path)), sha)
  assert(!fs.existsSync(cache))
})
