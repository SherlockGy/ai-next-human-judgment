// 开场微距与海面、湿甲、水冠使用 Cycles。按摄影机的片内帧号分组，允许中断后继续。
import fs from 'node:fs'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { source, workspace, still } from './paths.mjs'
const link = (n) => (n >= 46 && n <= 51) || (n >= 88 && n <= 92) || (n >= 116 && n <= 119)
export const groups = [
  ['慢镜4K', '映演/近景/慢镜.py', 0, 23, 112, 0],
  ['慢镜4K', '映演/近景/蓝钢.py', 24, 95, 112, 12],
  ['涌浪4K', '映演/开篇/涌浪.py', 0, 57, 48, 0],
  ['雨幕4K', '拍摄/湿甲.py', 0, 58, 88, 0],
  ['冲击4K', '拍摄/水冠.py', 0, 168, 96, 0],
]
export function dimensions(file) {
  if (!fs.existsSync(file)) return null
  const fd = fs.openSync(file, 'r')
  try {
    const head = Buffer.alloc(24),
      tail = Buffer.alloc(12)
    if (fs.readSync(fd, head, 0, 24, 0) !== 24 || head.toString('hex', 0, 8) !== '89504e470d0a1a0a')
      return null
    const size = fs.fstatSync(fd).size
    if (
      size < 48 ||
      fs.readSync(fd, tail, 0, 12, size - 12) !== 12 ||
      tail.toString('ascii', 4, 8) !== 'IEND'
    )
      return null
    return [head.readUInt32BE(16), head.readUInt32BE(20)]
  } finally {
    fs.closeSync(fd)
  }
}
export function shoot({ preview = false, only = null } = {}) {
  const W = preview ? 960 : 3840
  const subset = [[9], [51], [33], [20], [49, 76]]
  let count = 0
  for (const [i, [name, script, lo, hi, samples, offset]] of groups.entries()) {
    const logPrefix = '[renderPlate 光追底片][shot=' + name + '][range=' + lo + '-' + hi + ']'
    const shots = new Map()
    for (let f = lo; f <= hi; f++) {
      if (only && !only.has(name + '/' + f)) continue
      if (preview && !only && !subset[i].includes(f)) continue
      const mode = name === '冲击4K' && link(f) ? '连水' : '常规'
      const target = still(name, f)
      const wh = dimensions(target)
      if (wh && wh[0] === W && wh[1] === (W * 9) / 16) continue
      if (fs.existsSync(target)) throw Error(logPrefix + ' 图像不完整或分辨率不同，请另选工作目录。帧 ' + f)
      if (!shots.has(mode)) shots.set(mode, [])
      shots.get(mode).push(f)
    }
    for (const [mode, ids] of shots) {
      const temp = path.join(workspace, 'stage', name + '-' + process.pid + '-' + lo + '-' + mode)
      fs.mkdirSync(temp, { recursive: true })
      const inputs = ids.map((n) => n - offset)
      const args = [
        '--background',
        '--factory-startup',
        '--python-exit-code',
        '43',
        '-P',
        script,
        '--',
        String(W),
        String(preview ? 3 : samples),
        inputs.join(','),
        temp,
      ]
      if (mode === '连水') args.push('连水')
      console.log(logPrefix, '合计', ids.length, '帧')
      const run = spawnSync(process.env.BLENDER || 'blender', args, { cwd: source, stdio: 'inherit' })
      // 即使应用中途退出，也保留此前已经完整落盘的帧。
      for (const f of ids) {
        const tmp = path.join(temp, String(f - offset).padStart(4, '0') + '.png')
        const wh = dimensions(tmp)
        if (wh && wh[0] === W && wh[1] === (W * 9) / 16) {
          fs.mkdirSync(path.dirname(still(name, f)), { recursive: true })
          fs.renameSync(tmp, still(name, f))
          count++
        } else if (run.status === 0) throw Error(logPrefix + ' 底片缺失，帧 ' + f)
      }
      if (run.error || run.status !== 0)
        throw run.error || Error(logPrefix + ' 渲染中断，退出码 ' + run.status)
      if (!fs.readdirSync(temp).length) fs.rmdirSync(temp)
    }
  }
  return count
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const preview = process.argv.includes('--preview')
  const from = process.argv.find((a) => a.startsWith('--frames='))?.slice(9)

  const logPrefix = '[renderPlate 光追底片][scene=all]'
  console.log(logPrefix, '生成帧数', shoot({ preview, only: from ? new Set(from.split(',')) : null }))
}
