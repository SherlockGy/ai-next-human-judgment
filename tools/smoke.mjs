// 不依赖外部下载。抽查九场的正式摄像机，并试录一小段原生 4K 视频。
import fs from 'node:fs'
import { join } from 'node:path'
import assert from 'node:assert/strict'
import { buildSource } from './build.mjs'
import { withCamera } from './browser.mjs'
import { workspace, reference } from './paths.mjs'
import { record, settings } from './render.mjs'

const logPrefix = '[smokeTest 试拍九场][size=3840x2160]'
const shots = [
  [1, 55.67],
  [1, 108 - 1 / 2],
  [2, 16.542],
  [3, 71],
  [4, 15],
  [5, 27],
  [6, 2],
  [7, 26],
  [8, 20],
  [9, 44],
]
if (fs.existsSync(reference)) shots.push([6, 15], [7, 1.2])
await buildSource()
await withCamera(async (page, assertClean) => {
  const widths = await page.evaluate(async (shots) => {
    const c = document.createElement('canvas')
    c.width = 128
    c.height = 72
    const ctx = c.getContext('2d', { willReadFrequently: true })
    const exposure = []
    for (const [n, t] of shots) {
      const source = await window.screenShot(n, t)
      ctx.drawImage(source, 0, 0, c.width, c.height)
      const rgb = ctx.getImageData(0, 0, c.width, c.height).data
      let lo = 255,
        hi = 0
      for (let i = 0; i < rgb.length; i += 4) {
        const light = (rgb[i] + 2 * rgb[i + 1] + rgb[i + 2]) / 4
        lo = Math.min(lo, light)
        hi = Math.max(hi, light)
      }
      if (hi - lo < 20) throw Error('检查到空画面，场次 ' + n + '，场内秒 ' + t)
      exposure.push([source.width, source.height])
    }
    if (
      !(
        await AudioEncoder.isConfigSupported({
          codec: 'mp4a.40.2',
          sampleRate: 48000,
          numberOfChannels: 2,
          bitrate: 320000,
        })
      ).supported
    )
      throw Error('浏览器未提供 AAC 编码')
    return exposure
  }, shots)
  assertClean()
  for (const size of widths) assert.deepEqual(size, [3840, 2160])
})
const scratch = fs.mkdtempSync(join(workspace, 'smoke-'))
try {
  await record(2, { ...settings(), start: 372, end: 384, target: join(scratch, 'stairs.avc') })
} finally {
  fs.rmSync(scratch, { recursive: true, force: true })
}
console.log(logPrefix, shots.length, '个机位、H.264 试录和 AAC 编码支持检查通过')
