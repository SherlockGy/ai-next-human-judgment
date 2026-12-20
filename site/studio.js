const clamp = (x) => Math.min(1, Math.max(0, x)),
  u = (t, a, b) => clamp((t - a) / (b - a)),
  smooth = (x) => x * x * (3 - 2 * x),
  ease = (t, a, b) => smooth(u(t, a, b)),
  mix = (x, y, t) => x + (y - x) * t
function path9(shots, t) {
  if (t <= shots[0][0]) return shots[0].slice(1)
  if (t >= shots.at(-1)[0]) return shots.at(-1).slice(1)
  let i = shots.findLastIndex((k) => t >= k[0]),
    a = shots[i],
    b = shots[i + 1],
    v = u(t, a[0], b[0]),
    l = b[0] - a[0]
  const slope = (j, k) => (shots[j + 1][k] - shots[j][k]) / (shots[j + 1][0] - shots[j][0])
  function tangent(j, k) {
    if (j === 0) return 0.689 * slope(0, k)
    if (j === shots.length - 1) return 0.72 * slope(j - 1, k)
    let m = slope(j - 1, k),
      n = slope(j, k)
    return m * n > 0 ? (2 * m * n) / (m + n) : 0
  }
  return a
    .slice(1)
    .map(
      (x, j) =>
        mix(x, b[j + 1], smooth(v)) +
        l * v * (1 - v) * ((1 - v) * tangent(i, j + 1) - v * tangent(i + 1, j + 1)),
    )
}
function cam9(keys, t, more = {}) {
  let v = path9(keys, t)
  return {
    eye: v.slice(0, 3),
    aim: v.slice(3, 6),
    lens: v[6],
    roll: v[7] || 0,
    focus: v[8] || undefined,
    time: t,
    ...more,
  }
}

const travel9 = [
  [0, -37.38, 14.44, -3.23, -10.68, 16.48, 3.14, 2.94, 0],
  [1.24, -25.16, 14.46, 1.86, -13.38, 14.67, 4.71, 2.186, -0.037],
  [1.82, -18.93, 13.57, 3.53, -14.64, 14.4, 5.58, 1.916, -0.017],
  [2.37, -16.61, 14.31, 3.69, -14.24, 15.51, 6.65, 1.71, 0.028],
  [3.21, -16.2, 16.59, 6.56, -13.56, 18.03, 9.23, 1.51, 0.043],
  [3.75, -18.716, 21.88, 15.06, -5.12, 31.61, 11.05, 1.541, 0.078],
  [4.22, -27.91, 42.27, 25.24, -4.77, 57.95, 2.7, 1.861, 0.074],
  [4.79, -34.87, 65.37, 13.54, -3.15, 70.19, 2.23, 2.054, 0.02],
  [5.46, -39.35, 73.283, -7.85, -3.39, 70.12, 0.71, 2.48, -0.066],
  [6.11, -33.36, 75.06, -32.28, -2.89, 70.706, -1.811, 2.518, -0.073],
  [7.12, -17.28, 73.35, -53.41, 3.57, 72.391, -5.12, 2.645, -0.031],
  [8.23, 4.116, 68.16, -61.97, 6.18, 73.81, -3.12, 2.568, 0.022],
  [9.1, 15.46, 68.63, -60.24, 6.86, 74.11, -2.88, 2.661, 0.041],
]
const onRail9 = (v) =>
  cam9(travel9, v, {
    time: 3.3,
    beam: 1.087,
    aperture: 3.441,
    rail: 0.64 * (1 - ease(v, 1.95, 3.18)),
    relight: 0.61,
  })
const finale9 = [
  [0, -56, 32, 135, 0, 47, -3, 2.416, 0.027],
  [1.08, -53.61, 25, 99, 0, 56, 2, 2.139, 0.017],
  [2.61, -37, 20, 57, 0, 66.36, 5, 2.34, -0.028],
  [4.75, -21.37, 23.411, 48.872, -0.71, 70.28, 3.59, 2.44, -0.008],
  [7.15, -12.417, 26.741, 44.151, 0, 71.978, 5.29, 2.588, 0.013],
]
const finalCamera9 = (v) => cam9(finale9, v, { beam: 0.807, relight: 0.536, aperture: 4.5 })

// 启动时读取与影片共用的网格。鼠标、轨迹板和摄影机预演共享当前姿态。
;(() => {
  'use strict'
  const $ = (id) => document.getElementById(id)
  const logPrefix = '[openStudio 虚拟摄影棚][frame=273]'
  const stage = $('stage'),
    world = $('world'),
    surfaces = [...$('surface').children],
    names = [...document.querySelectorAll('[data-view]')]
  const width = 1920,
    height = 1080
  const limits = (x, a, b) => Math.min(b, Math.max(a, x))
  const plus = (a, b, n = 1) => a.map((v, k) => v + b[k] * n)
  const sub = (a, b) => plus(a, b, -1),
    unit = (a) => a.map((v) => v / Math.max(0.00001, Math.hypot(...a)))
  const mixVec = (a, b, t) => a.map((v, k) => mix(v, b[k], t))
  const make = (eye, aim, lens, beam = 0.85, roll = 0) => ({
    eye,
    aim,
    lens,
    beam,
    roll,
    time: 4.87,
    relight: 0.56,
    aperture: 4.2,
  })
  const bookmarks = [
    finalCamera9(6.12),
    make([-51, 32, 123], [0, 45, 1], 2.435, 0.78),
    { ...make([-24.91, 14.571, 1.412], [-14.01, 13.19, 5.03], 2.078, 0.57), rail: 0.68, aperture: 3.1 },
    make([11.639, 82.871, 21.622], [0, 82.91, 4.81], 3.248, 0.75),
    onRail9(8.24),
  ]
  const angles = (v) => [Math.atan2(v[0], v[2]), Math.asin(limits(v[1] / Math.hypot(...v), -1, 1))]
  const coord = (angle, pitch, rad) => [
    Math.sin(angle) * Math.cos(pitch) * rad,
    Math.sin(pitch) * rad,
    Math.cos(angle) * Math.cos(pitch) * rad,
  ]
  let data,
    draw,
    snap,
    shot,
    still = false,
    ready = false,
    interrupted = false
  let current = { ...bookmarks[0] },
    orbit,
    drag,
    active = 0,
    material = 0,
    target = 0,
    lastFrame = 0,
    slate
  let hide = false,
    explode = 0,
    play = false,
    progress = 0,
    changed = true,
    dirty = true,
    anim,
    quiet = false,
    cancel,
    walked = false
  let filmingTime = 0,
    tip
  // 缓动到指定的机位，左右取最短角度。跨越台车的近距离移位用短暂过片避开实体。
  function preset(index, immediate = false) {
    stopTour(false)
    const start = current,
      end = { ...bookmarks[index] }
    const delta = sub(start.eye, start.aim),
      d2 = sub(end.eye, end.aim)
    const [a, b] = angles(delta),
      [a2, b2] = angles(d2)
    const diff = Math.atan2(Math.sin(a2 - a), Math.cos(a2 - a))
    const jump = index === 2 || active === 2 || Math.min(Math.hypot(...delta), Math.hypot(...d2)) < 21
    const len = jump ? 415 : 762 + Math.abs(diff) * 224
    active = index
    paintSelection()
    anim = null
    current = { ...start }
    if (immediate) {
      current = end
      dirty = true
      return
    }
    anim = {
      since: performance.now(),
      len,
      run: (q) => {
        if (jump) {
          $('veil').style.opacity = String(1 - Math.abs(q * 2 - 1))
          current = q < 0.5 ? start : end
        } else {
          const u = smooth(q),
            r = mix(Math.hypot(...delta), Math.hypot(...d2), u) + Math.sin(Math.PI * u) * Math.abs(diff) * 7
          const eyeAim = mixVec(start.aim, end.aim, u)
          const pos = plus(eyeAim, coord(a + u * diff, mix(b, b2, u), r))
          current = {
            ...end,
            aim: eyeAim,
            eye: pos,
            lens: mix(start.lens, end.lens, u),
            beam: mix(start.beam, end.beam, u),
            roll: mix(start.roll || 0, end.roll || 0, u),
          }
        }
        if (q >= 1) {
          current = end
          $('veil').style.opacity = '0'
        }
      },
    }
  }
  function block() {
    if (!ready) return
    stopTour(false)
    anim = null
    active = -1
    paintSelection()
    $('veil').style.opacity = '0'
    $('toolTip').style.opacity = 0
  }
  function restore() {
    explode = 0
    hide = false
    target = 0
    progress = 0
    walked = false
    $('seek').value = 0
    $('seek').style.display = 'none'
    preset(0)
    dirty = true
  }
  function toast(msg, d = 1750) {
    $('toast').textContent = msg
    $('toast').style.opacity = 1
    clearTimeout(tip)
    tip = setTimeout(() => ($('toast').style.opacity = 0), d)
  }
  function label(e, on) {
    e.setAttribute('aria-pressed', String(!!on))
  }
  function paintSelection() {
    for (let i = 0; i < names.length; i++) label(names[i], i === active)
    for (let i = 0; i < surfaces.length; i++) label(surfaces[i], i === target)
    label($('ladder'), !hide)
    label($('walk'), play)
    $('walk').querySelector('span').textContent = play ? '暂停' : walked && progress < 9.094 ? '继续' : '跟拍'
    $('walk')
      .querySelector('path')
      .setAttribute('d', play ? 'M6 4H9V20H6zM15 4H18V20H15z' : 'M6 4l13 8-13 8z')
  }
  function inputs() {
    $('lens').value = current.lens
    $('fov').value = Math.round((Math.atan(1 / current.lens) * 360) / Math.PI) + '°'
    $('gap').value = Math.round(explode * 100)
    $('ratio').value = Math.round(explode * 100) + '%'
    $('beam').value = Math.round(current.beam * 100)
    $('lum').value = Math.round(current.beam * 100) + '%'
  }
  let white = 0,
    wire = 0
  function options() {
    return { ...current, white, wire, hide: hide ? 1 : 0, explode }
  }
  function stopTour(keep) {
    play = false
    if (!keep) {
      walked = false
      $('seek').style.display = 'none'
      progress = 0
    }
    paintSelection()
  }
  function goTo(t) {
    anim = null
    progress = limits(t, 0, 9.1)
    $('veil').style.opacity = '0'
    current = onRail9(progress)
    $('seek').value = progress
    dirty = true
  }
  function startTour() {
    if (!ready) return
    if (play) {
      stopTour(true)
      return
    }
    $('toolTip').style.opacity = 0
    if (progress >= 9.094) progress = 0
    explode = 0
    hide = false
    active = -1
    $('seek').style.display = 'block'
    $('box').hidden = true
    label($('param'), false)
    play = walked = true
    goTo(progress)
    paintSelection()
    lastFrame = performance.now()
  }
  function flipUI() {
    quiet = !quiet
    stage.classList.toggle('quiet', quiet)
  }
  function setMat(m) {
    target = m
    paintSelection()
    dirty = true
  }
  function shiftCamera(a, b, c, k) {
    const [px, py, pz] = coord(a, b, k)
    return [px + c[0], Math.max(6.9, py + c[1]), pz + c[2]]
  }
  // 避免拖动视点时把观众送进主体网格。
  function outside(pos, aim) {
    let [x, y, z] = pos
    y = limits(y, 6.9, 119.9)
    const radius = Math.hypot(x, z)
    let safe = y < 19.1 ? 19.4 : y < 48 ? 15.1 : y < 83 ? 21.33 : y < 91 ? 13.52 : 0
    if (y < 19.1 && Math.abs(x) < 19.3 && z >= -19.1 && z < 26.1) {
      if (aim[1] < 18 && Math.abs(aim[0]) > 10) {
        if (x < 0) x = Math.min(x, -15.95)
        else x = Math.max(x, 15.95)
        if (z > 16) x = Math.sign(x) * Math.max(Math.abs(x), 19.9)
        return [x, y, z]
      }
      safe = 26.9
    }
    if (radius < safe && radius > 0.0001) {
      x *= safe / radius
      z *= safe / radius
    }
    return [x, y, z]
  }
  function onDrag(e) {
    if (!drag || e.pointerId !== drag.id) return
    const dx = (e.clientX - drag.x) / world.clientWidth,
      dy = (e.clientY - drag.y) / world.clientHeight
    if (Math.abs(dx) + Math.abs(dy) < 0.001 && !drag.began) return
    if (!drag.began) {
      block()
      drag.began = true
    }
    const base = drag.start,
      offset = sub(base.eye, base.aim)
    const [az, el] = angles(offset),
      k = Math.hypot(...offset)
    if (drag.pan) {
      let scale = (2 * k) / base.lens
      let x = [Math.cos(az), 0, -Math.sin(az)],
        y = coord(az, el + Math.PI / 2, 1)
      const aim = plus(plus(base.aim, x, (-dx * scale * 16) / 9), y, dy * scale)
      aim[0] = limits(aim[0], -35, 35)
      aim[1] = limits(aim[1], 8, 93)
      aim[2] = limits(aim[2], -25, 25)
      current = { ...base, aim, eye: outside(plus(aim, offset), aim) }
    } else {
      let pitch = limits(
        el + dy * 2.607,
        Math.max(-1.355, Math.asin(limits((6.97 - base.aim[1]) / k, -1, 0))),
        1.331,
      )
      const eye = outside(shiftCamera(az - dx * 4.842, pitch, base.aim, k), base.aim)
      current = { ...base, eye, roll: 0 }
    }
    dirty = true
  }
  function focusOn(e) {
    block()
    const q = world.getBoundingClientRect(),
      start = { ...current }
    const end = draw.pickPoint((e.clientX - q.left) / q.width, (e.clientY - q.top) / q.height, current)
    dirty = true
    if (!end || Math.hypot(...sub(end, start.eye)) < 1.7) return
    anim = {
      since: performance.now(),
      len: 456,
      run: (q) => {
        const a = smooth(q)
        current = {
          ...start,
          aim: mixVec(start.aim, end, a),
          lens: mix(start.lens, Math.min(start.lens * 1.24, 11.5), a),
        }
      },
    }
  }
  async function exportStill() {
    if (!ready || still) return
    if (play) stopTour(true)
    const o = options()
    still = true
    $('still').disabled = true
    toast('正在生成 4K 剧照…', 3500)
    try {
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
      if (!snap) {
        shot = document.createElement('canvas')
        shot.width = 3840
        shot.height = 2160
        snap = await makeVirtualStage(shot, { raw: data, w: 4480, h: 2520 })
      }
      snap(o)
      const image = await new Promise((r) => shot.toBlob(r, 'image/png'))
      if (!image) throw Error('无法读取画面')
      const a = document.createElement('a')
      a.href = URL.createObjectURL(image)
      a.download =
        '危险流浪者-' + ['金属', '白模', '线框'][target] + '-' + String(Date.now()).slice(-6) + '.png'
      document.body.append(a)
      a.click()
      a.remove()
      setTimeout(() => URL.revokeObjectURL(a.href), 20000)
      toast('已生成 3840 × 2160 剧照')
    } catch (e) {
      toast('未能保存画面，请重新打开摄影棚')
      console.error(logPrefix, e)
    } finally {
      still = false
      $('still').disabled = false
    }
  }
  function events() {
    world.addEventListener('contextmenu', (event) => event.preventDefault())
    world.addEventListener('pointerdown', (e) => {
      if (!ready) return
      if (quiet) flipUI()
      world.setPointerCapture(e.pointerId)
      drag = {
        x: e.clientX,
        y: e.clientY,
        pan: e.button === 2 || e.shiftKey,
        id: e.pointerId,
        start: { ...current },
      }
      if (!$('box').hidden) {
        $('box').hidden = true
        label($('param'), false)
      }
    })
    world.addEventListener('pointermove', onDrag)
    world.addEventListener('pointerup', () => (drag = null))
    world.addEventListener('pointercancel', () => (drag = null))
    world.addEventListener('dblclick', focusOn)
    world.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault()
        block()
        current = {
          ...current,
          lens: limits(current.lens * Math.exp(-limits(e.deltaY, -100, 100) * 0.00238), 1.1, 11.5),
        }
        dirty = true
      },
      { passive: false },
    )
    names.forEach((v, j) => (v.onclick = () => preset(j)))
    surfaces.forEach((v, j) => (v.onclick = () => setMat(j)))
    $('param').onclick = () => {
      $('box').hidden = !$('box').hidden
      label($('param'), !$('box').hidden)
      $('toolTip').style.opacity = 0
    }
    $('still').onclick = exportStill
    $('full').onclick = async () => {
      try {
        if (document.fullscreenElement) await document.exitFullscreen()
        else await document.documentElement.requestFullscreen()
      } catch {
        toast('使用浏览器的全屏菜单可进入全屏。')
      }
    }
    $('gap').oninput = (e) => {
      block()
      explode = Number(e.target.value) * 0.01
      dirty = true
    }
    $('beam').oninput = (e) => {
      block()
      current = { ...current, beam: Number(e.target.value) * 0.01 }
      dirty = true
    }
    $('lens').oninput = (e) => {
      block()
      current = { ...current, lens: Number(e.target.value) }
      dirty = true
    }
    $('ladder').onclick = () => {
      block()
      hide = !hide
      dirty = true
      paintSelection()
    }
    $('reset').onclick = restore
    $('walk').onclick = startTour
    $('seek').oninput = (e) => {
      play = false
      walked = true
      goTo(Number(e.target.value))
      paintSelection()
    }
    window.addEventListener('keydown', (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey || !ready) return
      if (e.key.toLowerCase() === 'h') flipUI()
      else if (e.key.toLowerCase() === 'r') restore()
      else if (e.code === 'Space') {
        e.preventDefault()
        startTour()
      } else if (e.key === 'Escape') {
        if (quiet) flipUI()
        else if (!$('box').hidden) {
          $('box').hidden = true
          label($('param'), false)
        } else if (window.parent !== window) window.parent.postMessage('退出摄影棚', '*')
      } else if (['1', '2', '3', '4', '5'].includes(e.key)) preset(Number(e.key) - 1)
    })
    world.addEventListener('webglcontextlost', (e) => {
      e.preventDefault()
      interrupted = true
      $('boot').style.opacity = 1
      $('msg').textContent = '显卡连接已中断，正等待浏览器恢复…'
    })
    world.addEventListener('webglcontextrestored', () => location.reload())
    document.addEventListener('visibilitychange', () => (lastFrame = performance.now()))
  }
  function animate(now) {
    if (interrupted) return
    let dt = limits((now - lastFrame) * 0.001, 0, 0.08)
    lastFrame = now
    if (play) {
      goTo(progress + dt)
      if (progress >= 9.1) {
        stopTour(true)
        active = 4
        paintSelection()
      }
    }
    if (anim) {
      let q = clamp((now - anim.since) / anim.len)
      anim.run(q)
      if (q >= 1) anim = null
      dirty = true
    }
    const easeToward = (a, b) => (Math.abs(a - b) < 0.002 ? b : mix(a, b, 1 - Math.exp(-dt * 18)))
    const w = easeToward(white, +(target === 1)),
      r = easeToward(wire, +(target === 2))
    if (w !== white || r !== wire) dirty = true
    white = w
    wire = r
    if (dirty) {
      draw(options())
      inputs()
      dirty = false
    }
    requestAnimationFrame(animate)
  }
  async function begin() {
    const label = $('msg')
    $('bar').style.width = '18%'
    const geometry = await fetch('/assets/geometry/hangar.bin')
    if (!geometry.ok) throw Error('无法读取摄影棚几何数据')
    data = await geometry.arrayBuffer()
    const hdr = new Uint32Array(data, 0, 4)
    if (hdr[3] !== 273 || hdr[1] !== 2718264 * 3) throw Error('没有读到完整的摄影棚网格。')
    $('bar').style.width = '67%'
    label.textContent = '正在布光…'
    await new Promise((r) => requestAnimationFrame(r))
    draw = await makeVirtualStage(world, { raw: data, w: 2304, h: 1296 })
    $('bar').style.width = '100%'
    draw(options())
    ready = true
    document.body.dataset.ready = String(hdr[3])
    events()
    paintSelection()
    inputs()
    $('boot').style.opacity = 0
    lastFrame = performance.now()
    requestAnimationFrame(animate)
    setTimeout(() => ($('toolTip').style.opacity = 0), 7800)
  }
  begin().catch((e) => {
    console.error(logPrefix, e)
    $('msg').textContent = '摄影棚暂时没能打开。' + e.message
  })
})()
