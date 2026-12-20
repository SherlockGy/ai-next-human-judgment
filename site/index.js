// 影片和交互内容均由本机的放映服务提供。
;(() => {
  'use strict'
  const $ = (key) => document.getElementById(key)
  const chapters = window.filmChapters

  const show = $('movie')

  const tabs = [$('tabFilm'), $('tabMap'), $('tabStage')]
  const mm = (v) => String(Math.max(0, Math.floor(v))).padStart(2, '0')
  const time = (t) => mm(t / 60) + ':' + mm(t % 60)
  const frame = (t) => Math.round(t * 24) / 24
  const constrain = (val, a, b) => Math.max(a, Math.min(val, b))
  const play = (m) =>
    m.play().catch(() => {
      if (m.error && m === show) $('problem').hidden = false
    })
  let lastChapter = -1,
    section = 0,
    solo = false,
    back = 0,
    backWasPlaying = false,
    stage = null,
    blobUrl = ''
  let swapping = null,
    playHead = 0

  // 章节使用画面时间定位。跳回、拖动进度条或单看短片都会更新当前标题。
  const buttons = chapters.map((c, k) => {
    const b = document.createElement('button')
    const stamp = document.createElement('time'),
      mark = document.createElement('i')
    stamp.textContent = time(c.t)
    b.append(stamp, document.createTextNode(c.title), mark)
    b.title = c.long
    b.onclick = () => {
      setSolo(false)
      jump(c.t, true)
    }
    $('chapters').appendChild(b)
    return b
  })
  function reflect() {
    if (swapping) return
    const t = show.currentTime
    let k = 0
    while (k < chapters.length - 1 && t + 0.002 >= chapters[k + 1].t) k++
    if (k !== lastChapter) {
      lastChapter = k
      buttons.forEach((e, i) => {
        e.classList.toggle('current', i === k)
        if (i === k) e.setAttribute('aria-current', 'true')
        else e.removeAttribute('aria-current')
      })
      const item = buttons[k],
        box = $('chapters')
      if (box.scrollHeight > box.clientHeight) {
        const y = item.getBoundingClientRect().top - box.getBoundingClientRect().top
        if (y < 0 || y + item.offsetHeight > box.clientHeight)
          box.scrollTop += y - (box.clientHeight - item.offsetHeight) / 2
      }
    }
    $('cueName').textContent = solo ? '危险流浪者 · 出击' : chapters[k].title
    $('duration').textContent = solo ? time(constrain(t - 344, 0, 56)) + ' / 00:56' : time(t) + ' / 09:48.5'
    if (t < 588.4) $('last').hidden = true
    if (solo && !show.seeking && !show.paused && t >= 399.97) endSolo()
  }
  function jump(t, run) {
    $('last').hidden = $('soloEnd').hidden = true
    if (swapping) {
      swapping.at = t
      swapping.run = run
      return
    }
    if (!run) show.pause()
    show.currentTime = frame(t)
    if (run) play(show)
    reflect()
  }
  function setSolo(v) {
    solo = v
    $('show').setAttribute('aria-pressed', String(v))
    $('standalone').textContent = v ? '回到正片' : '单看《出击》'
    $('show').querySelector('small').textContent = v ? time(back) : '56 秒'
    $('soloEnd').hidden = true
    reflect()
  }
  function startSolo() {
    back = show.currentTime
    backWasPlaying = !show.paused
    show.pause()
    setSolo(true)
    jump(344, true)
  }
  function endSolo() {
    if (!solo || !$('soloEnd').hidden) return
    show.pause()
    $('soloEnd').hidden = false
    if (Math.abs(show.currentTime - 400) > 0.012) show.currentTime = 400
  }
  function resume() {
    setSolo(false)
    jump(back >= 588.38 ? 0 : back, backWasPlaying)
  }
  // 单看模式保留完整的 56 秒尾音，停在实际片尾帧。
  function watch() {
    if (!show.paused && solo && !swapping && !show.seeking && show.currentTime >= 399.995) endSolo()
    if (show.paused || !solo) playHead = 0
    else playHead = requestAnimationFrame(watch)
  }
  $('show').onclick = () => (solo ? resume() : startSolo())
  $('again').onclick = () => jump(344, true)
  $('resume').onclick = resume
  $('replay').onclick = () => {
    setSolo(false)
    jump(0, true)
  }
  $('enter').onclick = () => tab(2)
  show.onplay = () => {
    if (!$('soloEnd').hidden) {
      $('soloEnd').hidden = true
      show.currentTime = 344
    }
    $('last').hidden = true
    if (!playHead && solo) playHead = requestAnimationFrame(watch)
  }
  show.onended = () => {
    if (solo) endSolo()
    else $('last').hidden = false
  }
  show.ontimeupdate = reflect
  show.onseeking = () => {
    if (!swapping && solo && (show.currentTime < 343.97 || show.currentTime > 400.2)) setSolo(false)
    if (solo && show.currentTime < 399.95) $('soloEnd').hidden = true
    reflect()
  }
  show.onseeked = reflect
  // 载入手动选择的本地影片，保留播放进度和倍速。
  function replaceMovie(path) {
    if (!swapping) swapping = { at: show.currentTime, run: !show.paused, rate: show.playbackRate }
    show.pause()

    $('problem').hidden = true
    show.src = path
    show.load()
  }

  show.onloadedmetadata = () => {
    $('problem').hidden = true
    if (!swapping) {
      reflect()
      return
    }
    const previous = swapping
    swapping = null
    show.playbackRate = previous.rate
    show.currentTime = constrain(previous.at, 0, show.duration)
    if (previous.run && !section) play(show)
    reflect()
  }
  show.onerror = () => {
    $('problem').hidden = false
  }
  if (show.error) $('problem').hidden = false
  $('file').onchange = (e) => {
    const f = e.target.files[0]
    if (!f) return
    if (blobUrl) URL.revokeObjectURL(blobUrl)
    blobUrl = URL.createObjectURL(f)
    replaceMovie(blobUrl)
  }

  // 暂停放映后再进入地图或摄影棚。返回影片保留时间，离开互动页就释放三维场景。
  function tab(idx) {
    if (section === idx) return
    section = idx
    show.pause()
    if (swapping) swapping.run = false
    tabs.forEach((btn, i) => btn.setAttribute('aria-pressed', String(i === idx)))
    $('base').hidden = !!idx
    $('exhibit').hidden = !idx
    $('app').classList.toggle('alt', !!idx)
    if (stage) {
      stage.remove()
      stage = null
    }
    if (idx) {
      stage = document.createElement('iframe')
      stage.setAttribute('allowfullscreen', '')
      stage.title = idx === 1 ? '全片逻辑地图' : '互动摄影棚'
      stage.src = idx === 1 ? 'map.html#film=' + frame(show.currentTime) : 'studio.html'
      $('exhibit').append(stage)
    }
  }
  tabs.forEach((btn, i) => (btn.onclick = () => tab(i)))
  // 只处理当前地图发来的片内时间，关闭互动页后即使有消息抵达也会忽略。
  window.addEventListener('message', (event) => {
    if (section !== 1 || !stage || event.source !== stage.contentWindow) return
    if (event.data?.kind === 'back12') {
      tab(0)
      return
    }
    if (event.data?.kind !== 'example12') return
    const at = event.data?.at
    if (!Number.isFinite(at) || at < 0 || at > 588.4) return
    tab(0)
    setSolo(false)
    jump(at, true)
    show.focus({ preventScroll: true })
  })

  window.addEventListener('keydown', (e) => {
    if (
      section ||
      e.ctrlKey ||
      e.altKey ||
      e.metaKey ||
      e.target.closest('button,a,input,video,canvas,select')
    )
      return
    if (e.code === 'Space') {
      e.preventDefault()
      show.paused ? play(show) : show.pause()
    }
    if (['ArrowLeft', 'ArrowRight'].includes(e.key)) {
      e.preventDefault()
      show.currentTime = constrain(
        show.currentTime + (e.key === 'ArrowLeft' ? -5 : 5),
        solo ? 344 : 0,
        solo ? 400 : 588.5,
      )
    }
  })
  // 保留放映位置和倍速。进度采用原片的 24 帧时间轴。
  const deck = $('deck21'),
    positionBar = $('seek21'),
    volume = $('level21'),
    rate = $('speed21'),
    go = $('go21')
  const toggle = () => (show.paused ? play(show) : show.pause())
  const percent = (slider, amount) => slider.style.setProperty('--pos', 100 * constrain(amount, 0, 1) + '%')
  const toggleFull = async () => {
    if (document.fullscreenElement) {
      await document.exitFullscreen()
      return
    }
    if (deck.requestFullscreen) await deck.requestFullscreen()
    else if (show.webkitEnterFullscreen) show.webkitEnterFullscreen()
  }
  $('full21').onclick = toggleFull
  document.addEventListener('fullscreenchange', () => {
    const str = document.fullscreenElement ? '退出全屏' : '全屏'
    $('full21').title = str
    $('full21').setAttribute('aria-label', str)
  })
  go.onclick = toggle
  show.onclick = toggle
  show.ondblclick = toggleFull
  show.tabIndex = 0
  show.onkeydown = (e) => {
    if (e.code === 'Space' || e.key === 'Enter') {
      e.preventDefault()
      toggle()
    }
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault()
      show.currentTime = constrain(
        show.currentTime + (e.key === 'ArrowLeft' ? -5 : 5),
        solo ? 344 : 0,
        solo ? 400 : 588.5,
      )
    }
  }
  const updateMark = () => {
    const length = solo ? 56 : 588.5
    const pos = constrain(show.currentTime - (solo ? 344 : 0), 0, length)
    positionBar.max = length
    positionBar.value = pos
    percent(positionBar, pos / length)
    positionBar.setAttribute('aria-valuetext', time(pos))
  }
  function reflectBar() {
    go.setAttribute('aria-label', show.paused ? '播放' : '暂停')
    go.querySelector('path').setAttribute(
      'd',
      show.paused ? 'M6 4 20 12 6 20Z' : 'M6 5H10V19H6Z M14 5H18V19H14Z',
    )
    const silent = show.muted || show.volume === 0
    $('volume21').setAttribute('d', silent ? 'M16 9L22 15M16 15L22 9' : 'M16 8Q20 12 16 16M19 5Q26 12 19 19')
    $('mute21').setAttribute('aria-label', silent ? '恢复声音' : '静音')
    $('mute21').title = silent ? '恢复声音' : '静音'
    volume.value = silent ? 0 : show.volume
    percent(volume, +volume.value)
    for (let option of rate.options) option.selected = +option.value === show.playbackRate
    updateMark()
  }
  positionBar.oninput = () => jump(+positionBar.value + (solo ? 344 : 0), !show.paused)
  volume.oninput = () => {
    show.volume = +volume.value
    show.muted = show.volume === 0
  }
  $('mute21').onclick = () => {
    if (show.volume === 0) {
      show.volume = 0.8
      show.muted = false
    } else show.muted = !show.muted
  }
  rate.onchange = () => {
    show.playbackRate = Number(rate.value)
    rate.blur()
  }
  for (const name of ['play', 'pause', 'ended', 'volumechange', 'ratechange', 'loadedmetadata'])
    show.addEventListener(name, reflectBar)
  for (const name of ['timeupdate', 'seeked']) show.addEventListener(name, updateMark)
  show.controls = false
  reflectBar()

  reflect()
  // 打开带时间戳的章节链接。
  const here = new URLSearchParams(location.hash.slice(1))
  const fromTime = Number(here.get('t'))
  if (here.has('t') && Number.isFinite(fromTime) && fromTime >= 0 && fromTime < 588.5) {
    const openFrom = () => jump(fromTime, false)
    if (show.readyState >= 1) openFrom()
    else show.addEventListener('loadedmetadata', openFrom, { once: true })
  }
})()
