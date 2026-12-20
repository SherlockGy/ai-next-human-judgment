// 在没有影片和光追缓存的全新目录中也可运行。核对时间线、字幕、音轨、资产和发布清单。
import fs from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'
import {
  assets,
  fps,
  frameCount,
  firstScreening,
  referenceFrames,
  outputs,
  releaseName,
  reference,
} from './paths.mjs'
import { readAsset } from './build.mjs'
import { digest, referenceHash } from './reference.mjs'
import { audioSpec } from './audio.mjs'
import { inspect } from './inspect.mjs'

export function checkTimeline(story, chapters, srt) {
  const entries = srt.trim().split(/\r?\n\r?\n/)
  const ms = (stamp) => {
    assert.match(stamp, /^\d\d:[0-5]\d:[0-5]\d,\d{3}$/, 'SRT 时间码错误')
    return stamp.split(/[:,]/).reduce((t, n, i) => t * (i < 3 ? 60 : 1000) + Number(n), 0)
  }
  let total = 0,
    number = 0,
    lastEnd = 0
  assert.equal(story.length, 9)
  assert.equal(chapters.length, 13)
  assert.equal(chapters[0].t, 0)
  for (const [i, ch] of chapters.entries()) {
    assert(ch.t >= 0 && ch.t < frameCount / fps && (!i || ch.t > chapters[i - 1].t), '章节时间未依次递增')
    assert(ch.title.trim() && ch.long.trim(), '章节缺少标题')
  }
  for (const [i, scene] of story.entries()) {
    const { n, at, d, frames, words, cues } = scene
    assert.equal(n, i + 1)
    assert.equal(at * fps, total, '场次未首尾相接')
    assert.equal(d * fps, frames)
    assert.equal(words[0], 0)
    assert.equal(words.at(-1), d)
    assert(
      words.every((x, j) => j === 0 || x > words[j - 1]),
      '段落顺序错误',
    )
    if (n === 6) {
      assert.equal(at * fps + 4 * fps, firstScreening)
      assert.equal(frames, referenceFrames + 4 * fps)
      assert.equal(cues.length, 0)
    }
    total += frames
    for (const cue of cues) {
      const [idx, stamp, ...lines] = (entries[number] || '').split(/\r?\n/)
      assert.equal(Number(idx), ++number, '字幕序号不连续')
      const [a, b] = stamp.split(' --> ').map(ms)
      assert(cue.a >= 0 && cue.a < cue.b && cue.b <= d && a >= lastEnd, '字幕越界或重叠')
      assert.deepEqual(
        [a, b, lines.join('\n')],
        [Math.round((at + cue.a) * 1000), Math.round((at + cue.b) * 1000), cue.text],
        '第 ' + number + ' 条字幕与场内时间线不一致',
      )
      lastEnd = b
    }
  }
  assert.equal(total, frameCount)
  assert.equal(number, entries.length)
  return number
}

export async function checkProject() {
  const logPrefix = '[checkProject 核对工程][scene=all]'
  const story = readAsset('timeline.json'),
    chapters = readAsset('chapters.json')
  const count = checkTimeline(story, chapters, fs.readFileSync(join(assets, 'captions.srt'), 'utf8'))
  const rewind = readAsset('rewind.json')
  assert.equal(rewind.strip.length, 29)
  assert.equal(rewind.clip.length, 192)
  for (const id of rewind.strip.concat(rewind.clip)) {
    const at = id + rewind.originFrame
    assert(Number.isInteger(at) && at >= 0 && at < referenceFrames, '倒片取景超出引用范围')
  }

  const tracks = new Set()
  assert.deepEqual([audioSpec.sampleRate, audioSpec.channels, audioSpec.bits], [48000, 2, 16])
  assert.equal(audioSpec.scenes.length, story.length)
  for (const [i, scene] of audioSpec.scenes.entries()) {
    assert.equal(scene.scene, story[i].n)
    assert.equal(scene.samples, (story[i].frames * audioSpec.sampleRate) / fps)
    assert.deepEqual(
      scene.tracks.map((t) => t.role),
      i === 5 ? ['screen'] : ['voice', 'music', 'effects'],
    )
    for (const { file } of scene.tracks) tracks.add('audio/' + file)
  }
  const binary = new Set([
    'cover.jpg',
    'map.png',
    'geometry/joints.bin',
    'geometry/hangar.bin',
    'geometry/contact.bin',
    'geometry/chassis.bin',
    ...tracks,
  ])
  const fingerprints = fs.readFileSync(join(assets, 'SHA256SUMS'), 'utf8').trim().split(/\r?\n/)
  for (const line of fingerprints) {
    const [sha, name] = line.split('  ')
    assert(binary.delete(name), '清单有重复或不使用的资产 ' + name)
    assert.equal(await digest(join(assets, name)), sha, '资产不完整 ' + name)
  }
  assert.equal(binary.size, 0, '存在未校验的二进制资产')
  console.log(
    logPrefix,
    story.length,
    '场',
    chapters.length,
    '章',
    count,
    '条字幕',
    tracks.size,
    '条音轨',
    frameCount,
    '帧',
  )
  const manifest = readAsset('release.json')
  assert.equal(manifest.name, releaseName)
  assert.equal(manifest.parts.length, 2)
  assert.equal(
    manifest.parts.reduce((n, x) => n + x.bytes, 0),
    manifest.bytes,
  )
  for (const [i, x] of manifest.parts.entries()) {
    assert.equal(x.name, releaseName + '.00' + (i + 1))
    assert(x.bytes > 0 && x.bytes < 2 ** 31)
    assert.match(x.sha256, /^[a-f0-9]{64}$/)
  }
  assert.match(manifest.sha256, /^[a-f0-9]{64}$/)
  if (fs.existsSync(reference)) assert.equal(await digest(reference), referenceHash, '外部片源与指定发行不符')
  const master = join(outputs, releaseName)
  if (fs.existsSync(master)) {
    assert.equal(await digest(master), manifest.sha256, '影片校验失败')
    console.log(logPrefix, '成片校验通过', inspect(master))
  }
  console.log(logPrefix, fingerprints.length, '份二进制资产及时间线已核验')
}
if (process.argv[1] === fileURLToPath(import.meta.url)) await checkProject()
