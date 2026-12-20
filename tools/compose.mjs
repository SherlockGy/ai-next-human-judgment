// 逐场交织画面与声音。所有时间戳依照绝对帧号和采样号计算，避免逐段舍入。
import fs from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'
import { Muxer, StreamTarget } from 'mp4-muxer'
import { readAsset } from './build.mjs'
import { outputs, frameCount, fps } from './paths.mjs'
import { streamPath, settings } from './render.mjs'
import { mixAudio } from './audio.mjs'
import { encodeSound } from './aac.mjs'
import { inspect } from './inspect.mjs'

export async function compose({ preview = false } = {}) {
  const logPrefix = '[composeFilm 合成影片][fps=' + fps + ']'
  const { width } = settings(preview),
    height = (width * 9) / 16
  const scenes = readAsset('timeline.json')
  for (const scene of scenes)
    assert(fs.existsSync(streamPath(scene.n, width)), '缺少场次 ' + scene.n + '，请先运行 npm run render')
  mixAudio()
  const audio = await encodeSound()
  assert.equal(audio.length, (frameCount * 48000) / fps)
  const destination = join(outputs, preview ? 'preview.mp4' : 'render-4K.mp4')
  const temporary = destination + '.' + process.pid + '.part'
  fs.mkdirSync(outputs, { recursive: true })
  const fd = fs.openSync(temporary, 'wx')
  try {
    const target = new StreamTarget({
      onData: (data, offset) => {
        if (fs.writeSync(fd, data, 0, data.byteLength, offset) !== data.byteLength)
          throw Error(logPrefix + ' 文件写入不足')
      },
      chunked: true,
    })
    const mux = new Muxer({
      target,
      video: { codec: 'avc', width, height, frameRate: fps },
      audio: { codec: 'aac', numberOfChannels: 2, sampleRate: 48000 },
      fastStart: { expectedVideoChunks: frameCount, expectedAudioChunks: audio.count },
    })
    let samples = 0,
      pointer = 0,
      clock = 0,
      desc
    const time = (n, rate) => Math.round((n * 1e6) / rate)
    function writeAudio(end) {
      while (samples < end && samples < audio.length) {
        const size = audio.data.readUInt32LE(pointer)
        pointer += 4
        const amount = Math.min(audio.block, audio.length - samples)
        const ts = time(samples, 48000)
        const meta = samples
          ? undefined
          : {
              decoderConfig: {
                codec: 'mp4a.40.2',
                numberOfChannels: 2,
                sampleRate: 48000,
                description: Uint8Array.from(audio.description),
              },
            }
        mux.addAudioChunkRaw(
          new Uint8Array(audio.data.subarray(pointer, pointer + size)),
          'key',
          ts,
          time(samples + amount, 48000) - ts,
          meta,
        )
        pointer += size
        samples += amount
      }
    }
    for (const info of scenes) {
      const b = fs.readFileSync(streamPath(info.n, width))
      let p = 0,
        count = 0
      while (p < b.length) {
        const size = b.readUInt32LE(p),
          key = b.readUInt32LE(p + 4),
          extra = b.readUInt32LE(p + 8)
        p += 12
        assert(size > 0 && p + extra + size <= b.length, '场次内容不完整 ' + info.n)
        assert(count !== 0 || key === 1, '场次缺少独立的起始帧')
        if (extra) {
          const cfg = b.subarray(p, p + extra)
          if (!desc) desc = Buffer.from(cfg)
          assert(desc.equals(cfg), '场次编码参数不一致，请使用同一浏览器重拍')
          p += extra
        }
        assert(desc, '缺少 AVC 编码配置')
        const meta = clock
          ? undefined
          : {
              decoderConfig: {
                codec: preview ? 'avc1.640028' : 'avc1.640033',
                codedWidth: width,
                codedHeight: height,
                description: new Uint8Array(desc),
              },
            }
        const ts = time(clock, fps)
        mux.addVideoChunkRaw(
          new Uint8Array(b.subarray(p, p + size)),
          key ? 'key' : 'delta',
          ts,
          time(clock + 1, fps) - ts,
          meta,
        )
        p += size
        count++
        clock++
        writeAudio((clock * 48000) / fps)
      }
      assert.equal(count, info.frames)
    }
    assert.equal(pointer, audio.data.length)
    assert.equal(clock, frameCount)
    assert.equal(samples, audio.length)
    mux.finalize()
    fs.fsyncSync(fd)
  } catch (error) {
    fs.rmSync(temporary, { force: true })
    throw error
  } finally {
    fs.closeSync(fd)
  }
  const result = inspect(temporary, width)
  fs.renameSync(temporary, destination)
  console.log(logPrefix, result)
  return destination
}
if (process.argv[1] === fileURLToPath(import.meta.url))
  await compose({ preview: process.argv.includes('--preview') })
