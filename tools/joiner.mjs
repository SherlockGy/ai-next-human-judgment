// 将前端、校验清单和封面打入单页。离线打开即可校验，网页无须安装 Node.js。
import fs from 'node:fs'
import { join } from 'node:path'
import { build } from 'esbuild'
import { assets, outputs, root } from './paths.mjs'
import { readAsset } from './build.mjs'

const logPrefix = '[buildJoiner 生成离线合并工具][format=4K]'
const component = join(root, 'tools/join')
const license = fs.readFileSync(join(root, 'node_modules/@noble/hashes/LICENSE'), 'utf8')
const bundle = await build({
  absWorkingDir: root,
  entryPoints: [join(component, 'join.js')],
  format: 'iife',
  bundle: true,
  write: false,
  minify: true,
  platform: 'browser',
  target: 'es2021',
  legalComments: 'inline',
  define: { FILM: JSON.stringify(readAsset('release.json')) },
})
const body = fs
  .readFileSync(join(component, 'join.html'), 'utf8')
  .replace('COVER_DATA', fs.readFileSync(join(assets, 'cover.jpg')).toString('base64'))
  .replace(
    '<!-- BUNDLE -->',
    () =>
      '<script>/*\n' +
      license +
      '\n*/\n' +
      bundle.outputFiles[0].text.replaceAll('</script', '<\\/script') +
      '</script>',
  )
fs.mkdirSync(outputs, { recursive: true })
fs.writeFileSync(join(outputs, 'Join-4K.html'), body)
console.log(logPrefix, '已生成 Join-4K.html')
