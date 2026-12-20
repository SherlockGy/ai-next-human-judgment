// 每个场次拥有独立的渲染上下文。整场成功后才将临时数据归入可续拍的缓存。
import fs from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { buildSource, readAsset } from './build.mjs'
import { withCamera } from './browser.mjs'
import { ensureReference } from './reference.mjs'
import { workspace, still } from './paths.mjs'
import { groups, dimensions } from './plates.mjs'
export const streamPath = (id, width) =>
  join(workspace, 'video', String(width), String(id).padStart(2, '0') + '.avc')
export function settings(preview = false) {
  return preview ? { width: 960, bitrate: 4400000 } : { width: 3840, bitrate: 45400000 }
}
export function checkPlates(scenes, preview) {
  const required = preview ? 960 : 3840
  for (const [name, , first, last] of groups) {
    if (!scenes.includes(name === '冲击4K' ? 2 : 1)) continue
    for (let i = first; i <= last; i++) {
      const size = dimensions(still(name, i))
      if (!size || size[0] !== required || size[1] !== (required * 9) / 16)
        throw Error('请先生成当前尺寸的光追帧 ' + name + '/' + i + '，可用 npm run film 完成全部步骤')
    }
  }
}
export async function record(n, { width, bitrate, start = 0, end, target }) {
  const logPrefix = '[recordScene 录制场次][scene=' + n + ']'
  const file = target || streamPath(n, width)
  fs.mkdirSync(dirname(file), { recursive: true })
  const tmp = file + '.' + process.pid + '.part'
  const fd = fs.openSync(tmp, 'wx')
  try {
    const count = await withCamera(async (page, check) => {
      page.on('console', (msg) => {
        if (msg.text().includes('正式拍摄')) console.log(logPrefix, msg.text())
      })
      await page.exposeFunction('outBinary', (base64) => {
        const part = Buffer.from(base64, 'base64')
        if (fs.writeSync(fd, part) !== part.length) throw Error(logPrefix + ' 写入视频帧失败')
      })
      const result = await page.evaluate(({ n, params }) => window.shootScene(n, params), {
        n,
        params: { width, bitrate, start, end },
      })
      check()
      return result
    })
    fs.fsyncSync(fd)
    if (!count || !fs.statSync(tmp).size) throw Error(logPrefix + ' 编码器无输出')
    console.log(logPrefix, '完成', count, '帧')
  } catch (error) {
    fs.rmSync(tmp, { force: true })
    throw error
  } finally {
    fs.closeSync(fd)
  }
  fs.renameSync(tmp, file)
}
export async function render({ preview = false, scenes, force = false } = {}) {
  const logPrefix = '[renderFilm 拍摄全片][preview=' + preview + ']'
  const all = readAsset('timeline.json').map((x) => x.n)
  scenes ??= all
  if (!scenes.length || scenes.some((n) => !all.includes(n)))
    throw RangeError(logPrefix + ' 请指定 1 至 9 的场号')
  checkPlates(scenes, preview)
  if (scenes.includes(6) || scenes.includes(7)) await ensureReference()
  await buildSource()
  const config = settings(preview)
  for (const n of scenes) {
    if (!force && fs.existsSync(streamPath(n, config.width))) {
      console.log(logPrefix, '已完成场次', n)
      continue
    }
    await record(n, config)
  }
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const scene = process.argv.find((x) => x.startsWith('--scene='))?.slice(8)
  await render({
    preview: process.argv.includes('--preview'),
    scenes: scene?.split(',').map(Number),
    force: process.argv.includes('--force'),
  })
}
