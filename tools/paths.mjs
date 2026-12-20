// 源码与生成物分开。工作目录可改到空间充足的数据盘，所有路径均从工程入口计算。
import { fileURLToPath } from 'node:url'
import { resolve, join } from 'node:path'
export const root = fileURLToPath(new URL('../', import.meta.url))
export const workspace = resolve(
  process.env.FILM_WORK || join(root, '.build', process.argv.includes('--preview') ? 'preview' : 'full'),
)
export const outputs = join(root, 'outputs')
export const releaseName = 'AI-Next-Human-Judgment-4K.mp4'
export const sourceName = 'Gipsy-Danger-4K.mp4'
export const reference = join(workspace, 'reference', sourceName)
export const still = (kind, frame) => join(workspace, 'plates', kind, String(frame).padStart(4, '0') + '.png')
export const source = join(root, 'src')
export const assets = join(root, 'assets')
export const fps = 24
export const frameCount = 14124
export const firstScreening = 344 * fps
export const referenceFrames = 56 * fps
