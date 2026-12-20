// 从骨架矩阵逐帧求取关节转角，实时绘制测量曲线。
import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import { assets } from './paths.mjs'
export function elbow() {
  const filename = path.join(assets, 'geometry/joints.bin')
  const fd = fs.openSync(filename, 'r'),
    desc = Buffer.alloc(24)
  fs.readSync(fd, desc, 0, 24, 0)
  const [nv, ni, count, first, last, rate] = new Uint32Array(desc.buffer, desc.byteOffset, 6)
  assert(first === 724 && last >= 744 && rate === 4)
  const frames = []
  for (let f = 724; f <= 744; f += 1 / rate) {
    const loc = 24 + nv * 32 + ni * 4 + (f - first) * rate * count * 16 * 4
    function loadJoint(index) {
      let b = Buffer.alloc(12)
      assert.equal(fs.readSync(fd, b, 0, 12, loc + 4 * (index * 16 + 12)), 12)
      return [0, 1, 2].map((i) => b.readFloatLE(4 * i))
    }
    const a = loadJoint(7),
      b = loadJoint(9),
      end = loadJoint(11)
    const arm = b.map((n, i) => n - a[i]),
      length = Math.hypot(...arm),
      v = arm.map((x) => x / length)
    const rest = frames.length ? frames[0].v : v
    const angle =
      (Math.acos(
        Math.max(
          -1,
          Math.min(
            1,
            v.reduce((s, k, i) => s + k * rest[i], 0),
          ),
        ),
      ) *
        180) /
      Math.PI
    assert(Number.isFinite(angle) && angle >= 0 && angle < 180)
    frames.push({ f, a, b, end, v, angle, length })
  }
  fs.closeSync(fd)
  const variations = frames.map(({ length }) => Math.abs(length - frames[0].length))
  assert(Math.max(...variations) < 0.002)

  return frames
}
