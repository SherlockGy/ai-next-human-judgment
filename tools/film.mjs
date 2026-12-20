// 一条命令完成外部引用校验、光追、场次渲染、混音和封装。
import { ensureReference } from './reference.mjs'
import { groups, shoot } from './plates.mjs'
import { render } from './render.mjs'
import { compose } from './compose.mjs'

const preview = process.argv.includes('--preview')
const force = process.argv.includes('--force')
await ensureReference()
const allFrames = new Set(
  groups.flatMap(([name, , first, last]) =>
    Array.from({ length: last - first + 1 }, (_, i) => name + '/' + (first + i)),
  ),
)
shoot({ preview, only: allFrames })
await render({ preview, force })
await compose({ preview })
