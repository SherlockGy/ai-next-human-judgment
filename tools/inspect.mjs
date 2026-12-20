// 读取容器的节目索引，无需把整部影片放进内存。
import fs from 'node:fs'
import assert from 'node:assert/strict'
import { createFile } from 'mp4box'
import { fps, frameCount } from './paths.mjs'
export function inspect(file, width = 3840, frames = frameCount) {
  const parser = createFile()
  let info
  parser.onError = (where, message) => {
    throw Error('封装解析失败 ' + where + ' ' + message)
  }
  parser.onReady = (metadata) => (info = metadata)
  const fd = fs.openSync(file, 'r')
  const size = fs.fstatSync(fd).size
  try {
    for (let pos = 0; pos < size && !info;) {
      const data = new ArrayBuffer(Math.min(size - pos, 2 ** 20))
      const read = fs.readSync(fd, new Uint8Array(data), 0, data.byteLength, pos)
      assert.equal(read, data.byteLength)
      data.fileStart = pos
      const next = parser.appendBuffer(data)
      pos = next > pos ? next : pos + read
    }
    parser.flush()
  } finally {
    fs.closeSync(fd)
  }
  assert(info, '未读取到视频索引')
  assert.equal(info.videoTracks.length, 1)
  assert.equal(info.audioTracks.length, 1)
  const v = info.videoTracks[0],
    a = info.audioTracks[0]
  assert.equal(v.video.width, width)
  assert.equal(v.video.height, (width * 9) / 16)
  assert.equal(v.nb_samples, frames)
  assert.equal(a.audio.sample_rate, 48000)
  assert.equal(a.audio.channel_count, 2)
  assert(Math.abs(v.duration / v.timescale - frames / fps) < 0.001, '视频时长不符')
  assert(Math.abs(a.duration / a.timescale - frames / fps) < 0.05, '声音长度不符')
  return {
    width,
    height: v.video.height,
    frames,
    seconds: v.duration / v.timescale,
    video: v.codec,
    audio: a.codec,
    bytes: size,
  }
}
