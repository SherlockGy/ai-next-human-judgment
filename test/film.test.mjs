// 放映参数与时间线是同一份契约，章节、字幕和混音共用这套时间。
import test from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import fs from 'node:fs'
import { join } from 'node:path'
import { readAsset } from '../tools/build.mjs'
import { assets, fps, frameCount, source } from '../tools/paths.mjs'
import { audioSpec, header, mixScene } from '../tools/audio.mjs'
import { contact } from '../tools/contact.mjs'
import { elbow } from '../tools/elbow.mjs'
import { groups } from '../tools/plates.mjs'
import { checkTimeline } from '../tools/check.mjs'

test('九场时间线与独立字幕逐毫秒一致', () => {
  const story = readAsset('timeline.json'),
    chapters = readAsset('chapters.json')
  const srt = fs.readFileSync(join(assets, 'captions.srt'), 'utf8')
  assert.equal(checkTimeline(story, chapters, srt), 258)
  const broken = structuredClone(story)
  broken[1].at += 1 / fps
  assert.throws(() => checkTimeline(broken, chapters, srt), /未首尾相接/)
  assert.throws(
    () => checkTimeline(story, chapters, srt.replace('00:00:00,880', '00:00:00,881')),
    /第 1 条字幕/,
  )
})

test('肩肘轨迹与抱拳验收使用相同的骨架坐标', () => {
  const track = elbow()
  assert.equal(track.length, 81)
  assert.equal(track[0].f, 724)
  assert.equal(track.at(-1).f, 744)
  assert.equal(contact.final.samples.length, 256)
  assert.equal(contact.trial.stop, 750)
  assert.equal(contact.final.stop, null)
  assert(contact.final.peak < 0.001)
})

test('按采样求和可精确复原混音，单独关闭所有声部后得到静音', () => {
  const frames = (frameCount * audioSpec.sampleRate) / fps
  const sha = createHash('sha256').update(header(frames))
  for (const scene of audioSpec.scenes) sha.update(mixScene(scene))
  assert.equal(sha.digest('hex'), audioSpec.sha256)
  const shot = audioSpec.scenes[3]
  assert(!mixScene(shot, { voice: 0, music: 0, effects: 0 }).some((x) => x !== 0))
  assert.throws(() => mixScene(shot, { voice: NaN }), /增益/)
})

test('光追范围包括 382 个唯一画格，脚本和摄像机偏移均可用', () => {
  const keys = new Set()
  for (const [kind, file, start, end, samples, offset] of groups) {
    assert(fs.statSync(join(source, file)).isFile())
    assert(start >= offset && end >= start && samples > 0)
    for (let i = start; i <= end; i++) keys.add(kind + '/' + i)
  }
  assert.equal(keys.size, 382)
})

test('倒片的零点和时间线缩略图均落在独立引用内', () => {
  const { clip, strip, originFrame } = readAsset('rewind.json')
  assert.equal(clip[0] + originFrame, 1331)
  assert.equal(strip[0] + originFrame, 24)
  assert.equal(strip.at(-1) + originFrame, 1340)
})
