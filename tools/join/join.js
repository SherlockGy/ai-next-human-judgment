// 以 8 MiB 为单位流式校验。最终的 Blob 只引用用户选定的本地文件。
import { sha256 } from '@noble/hashes/sha2.js'
import { bytesToHex } from '@noble/hashes/utils.js'

const entries = FILM.parts
const at = (id) => document.getElementById(id)
const input = at('input'),
  button = at('action'),
  save = at('save'),
  status = at('status')
let busy = false
const ready = new Map()
at('sum').textContent = FILM.sha256

function mark(index, text, state = '') {
  const line = at('part' + (index + 1))
  line.className = 'file ' + state
  line.querySelector('span').textContent = text
}
async function combine(files) {
  if (busy) return
  busy = true
  document.body.classList.remove('drop')
  button.disabled = true
  save.hidden = true
  if (save.href) URL.revokeObjectURL(save.href)
  button.hidden = false
  at('bar').style.width = '0'
  status.className = ''
  try {
    const selected = [...files]
    for (const file of selected) {
      const i = entries.findIndex((part) => file.name.toLowerCase().endsWith(part.name.slice(-4)))
      if (i < 0) throw Error('请选择以 .001 和 .002 结尾的两个文件。')
      if (file.size !== entries[i].bytes) {
        ready.delete(i)
        mark(i, '长度不符', 'bad')
        throw Error('第 ' + (i + 1) + ' 卷下载不完整，请重新下载这一卷。')
      }
      ready.set(i, file)
      mark(i, '已选中')
    }
    if (ready.size !== 2) {
      status.textContent = '再选择另一卷，即可继续。'
      return
    }
    const full = sha256.create()
    const ordered = entries.map((_, i) => ready.get(i))
    let bytes = 0
    status.textContent = '正在核对两卷和整部影片，请保持页面打开。'
    button.textContent = '正在校验…'
    for (const [i, item] of entries.entries()) {
      const hash = sha256.create(),
        file = ordered[i]
      for (let start = 0; start < file.size; start += 8 * 1024 * 1024) {
        const data = new Uint8Array(await file.slice(start, start + 8 * 1024 * 1024).arrayBuffer())
        hash.update(data)
        full.update(data)
        bytes += data.length
        mark(i, Math.floor((Math.min(file.size, start + data.length) * 100) / file.size) + '%')
        at('bar').style.width = (100 * bytes) / FILM.bytes + '%'
      }
      if (bytesToHex(hash.digest()) !== item.sha256) {
        ready.delete(i)
        mark(i, '校验失败', 'bad')
        throw Error('第 ' + (i + 1) + ' 卷内容不符，请重新下载这一卷。')
      }
      mark(i, '校验通过', 'done')
    }
    if (bytes !== FILM.bytes || bytesToHex(full.digest()) !== FILM.sha256)
      throw Error('整片校验失败，未写出文件。')
    const film = new Blob(ordered, { type: 'video/mp4' })
    save.href = URL.createObjectURL(film)
    save.download = FILM.name
    button.hidden = true
    save.hidden = false
    status.textContent = '整片校验通过。若下载没有自动开始，请点击上方按钮。'
    save.click()
  } catch (error) {
    status.textContent = error.name === 'NotReadableError' ? '无法读取文件，请重新选择两卷。' : error.message
    status.className = 'bad'
  } finally {
    button.textContent = '选择分卷'
    input.value = ''
    button.disabled = false
    busy = false
  }
}
button.onclick = () => input.click()
input.onchange = () => combine(input.files)
document.addEventListener('dragover', (event) => {
  event.preventDefault()
  if (!busy) document.body.classList.add('drop')
})
document.addEventListener('dragleave', (event) => {
  if (!event.relatedTarget) document.body.classList.remove('drop')
})
document.addEventListener('drop', (event) => {
  event.preventDefault()
  combine(event.dataTransfer.files)
})
