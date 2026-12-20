// 48 kHz、16 位、立体声。分轨已经过母带增益自动化，默认单位增益相加可逐个采样复原全片。
import fs from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createHash } from 'node:crypto'
import { assets, frameCount, fps, workspace } from './paths.mjs'
import { readAsset } from './build.mjs'
export const audioSpec = readAsset('audio/mix.json')
export const mixFile = join(workspace, 'sound', 'film.wav')
export function header(samples) {
  const size = samples * 4
  const b = Buffer.alloc(44)
  b.write('RIFF', 0)
  b.writeUInt32LE(size + 36, 4)
  b.write('WAVEfmt ', 8)
  b.writeUInt32LE(16, 16)
  b.writeUInt16LE(1, 20)
  b.writeUInt16LE(2, 22)
  b.writeUInt32LE(48000, 24)
  b.writeUInt32LE(192000, 28)
  b.writeUInt16LE(4, 32)
  b.writeUInt16LE(16, 34)
  b.write('data', 36)
  b.writeUInt32LE(size, 40)
  return b
}
export function mixScene(scene, gains = {}) {
  const logPrefix = '[mixScene 分轨混音][scene=' + scene.scene + ']'
  const layers = scene.tracks.map(({ role, file }) => {
    const bytes = fs.readFileSync(join(assets, 'audio', file))
    if (bytes.length !== 44 + 4 * scene.samples || !bytes.subarray(0, 44).equals(header(scene.samples)))
      throw Error(logPrefix + ' 格式或长度不符 ' + file)
    const gain = gains[role] ?? 1
    if (!Number.isFinite(gain) || gain < 0) throw Error(logPrefix + ' 增益必须为非负数')
    return { gain, data: new Int16Array(bytes.buffer, bytes.byteOffset + 44, scene.samples * 2) }
  })
  const buf = Buffer.allocUnsafe(scene.samples * 4)
  const result = new Int16Array(buf.buffer, buf.byteOffset, scene.samples * 2)
  for (let i = 0; i < result.length; i++) {
    let v = 0
    for (const layer of layers) v += layer.data[i] * layer.gain
    const value = Math.round(v)
    if (value < -32768 || value > 32767) throw Error(logPrefix + ' 电平溢出，请降低增益')
    result[i] = value
  }
  return buf
}
export function mixAudio(gains = {}) {
  const logPrefix = '[mixAudio 还原声轨][rate=48000]'
  const temp = mixFile + '.' + process.pid + '.part'
  const timeline = readAsset('timeline.json')
  const hash = createHash('sha256')
  const total = (frameCount * 48000) / fps
  fs.mkdirSync(dirname(mixFile), { recursive: true })
  try {
    const h = header(total)
    fs.writeFileSync(temp, h, { flag: 'wx' })
    hash.update(h)
    for (const scene of audioSpec.scenes) {
      if (scene.samples !== (timeline[scene.scene - 1].frames * 48000) / fps)
        throw Error(logPrefix + ' 第 ' + scene.scene + ' 场声画长度不一致')
      const data = mixScene(scene, gains)
      fs.appendFileSync(temp, data)
      hash.update(data)
    }
    const actual = hash.digest('hex')
    if (fs.statSync(temp).size !== 44 + total * 4) throw Error(logPrefix + ' 总采样数不符')
    if (!Object.keys(gains).length && actual !== audioSpec.sha256)
      throw Error(logPrefix + ' 与母带校验值不一致')
    fs.renameSync(temp, mixFile)
    console.log(logPrefix, total, '组立体声采样 SHA-256', actual)
    return actual
  } finally {
    fs.rmSync(temp, { force: true })
  }
}
if (process.argv[1] === fileURLToPath(import.meta.url)) mixAudio()
