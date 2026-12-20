// 由四个美术入口编译出渲染所需的浏览器模块，拍摄参数从同一份时间线导入。
import fs from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { build } from 'esbuild'
import { assets, source, root, workspace } from './paths.mjs'
import { contact, reportContact } from './contact.mjs'
import { elbow } from './elbow.mjs'

export const generated = join(workspace, 'browser')
export const readAsset = (file) => JSON.parse(fs.readFileSync(join(assets, file), 'utf8'))
function write(file, body) {
  const out = join(generated, file)
  fs.mkdirSync(dirname(out), { recursive: true })
  fs.writeFileSync(out, body)
}
export async function buildSource() {
  const logPrefix = '[buildSource 编译拍摄工程][scene=all]'
  const entries = {
    '布光/rig': '布光/source.js',
    '编导/镜组.bundle': '编导/镜组.js',
    '价值/film': '价值/studio.js',
    '摄影/新台.bundle': '摄影/新台.js',
  }
  await build({
    absWorkingDir: source,
    bundle: true,
    format: 'iife',
    entryPoints: entries,
    outdir: generated,
    minify: true,
    legalComments: 'inline',
    target: 'chrome130',
  })
  write(
    'sound.html',
    '<!doctype html><meta charset=utf-8><title>声音编码</title><link rel="icon" href="data:,">',
  )
  write('chapters.js', 'window.filmChapters=' + JSON.stringify(readAsset('chapters.json')) + ';')
  const variables = {
    stories: readAsset('timeline.json'),
    elbow7: elbow(),
    reel9: readAsset('rewind.json'),
    contactData: contact,
  }
  write(
    '全片/同步.js',
    Object.entries(variables)
      .map(([name, v]) => 'window.' + name + '=' + JSON.stringify(v) + ';')
      .join('\n'),
  )
  // 银幕上展示的验收算法直接来自本次计算所用的程序。
  const check = fs.readFileSync(join(root, 'tools/contact.mjs'), 'utf8')
  const clip = check
    .slice(check.indexOf('}\nfunction check('), check.indexOf('\nassert(final.stop'))
    .split('\n')
  if (clip.length !== 16) throw Error(logPrefix + ' 请检查验收程序的取景范围')
  write('编导/实测/程序摘录.js', 'const contactLines=' + JSON.stringify(clip) + ';')
  reportContact()
  console.log(logPrefix, '已载入', variables.stories.length, '场，骨架采样', variables.elbow7.length, '个')
}
if (process.argv[1] === fileURLToPath(import.meta.url)) await buildSource()
