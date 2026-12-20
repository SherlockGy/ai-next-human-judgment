// 在同一浏览器测量 AAC 编码与解码的启动延迟。按整包移除填充，不向画面累积时差。
import { launchBrowser } from './browser.mjs'
import { startServer } from './server.mjs'

async function encode() {
  const sampleRate = 48000,
    block = 1024
  const config = { codec: 'mp4a.40.2', sampleRate, numberOfChannels: 2, bitrate: 320000 }
  if (!(await AudioEncoder.isConfigSupported(config)).supported)
    throw Error('当前浏览器无法编码 AAC，请使用支持 WebCodecs AAC 的 Chrome')
  function input(encoder, pcm, offset) {
    const frame = new AudioData({
      format: 's16',
      sampleRate,
      numberOfFrames: pcm.length / 2,
      numberOfChannels: 2,
      timestamp: Math.round((offset * 1e6) / sampleRate),
      data: pcm,
    })
    try {
      encoder.encode(frame)
    } finally {
      frame.close()
    }
  }
  async function latency() {
    const samples = []
    let descriptor, error
    const code = new AudioEncoder({
      output: (chunk, meta) => {
        descriptor ??= meta.decoderConfig
        samples.push(chunk)
      },
      error: (err) => (error = err),
    })
    code.configure(config)
    const center = 10 * block + 88
    const pulse = new Int16Array(block * 50 * 2)
    pulse[center * 2] = 26000
    for (let i = 0; i < 50 * block; i += block) input(code, pulse.subarray(i * 2, (i + block) * 2), i)
    await code.flush()
    if (error) throw error
    code.close()
    const wave = []
    const decoder = new AudioDecoder({
      output: (frame) => {
        const out = new Float32Array(frame.numberOfFrames)
        frame.copyTo(out, { planeIndex: 0, format: 'f32-planar' })
        wave.push(...out)
        frame.close()
      },
      error: (err) => (error = err),
    })
    decoder.configure(descriptor)
    for (const sample of samples) decoder.decode(sample)
    await decoder.flush()
    if (error) throw error
    decoder.close()
    const peak = wave.reduce((j, v, i) => (Math.abs(v) > Math.abs(wave[j]) ? i : j), 0)
    if (!(Math.abs(wave[peak]) > 0.02 && peak >= center && peak - center < 8 * block))
      throw Error('AAC 启动延迟超出校准范围')
    return peak - center
  }
  const delay = await latency()
  const pad = (block - (delay % block)) % block,
    skip = (delay + pad) / block
  const response = await fetch('/sound/film.wav')
  if (!response.ok) throw Error('请先混音')
  const pcm = new Int16Array(await response.arrayBuffer(), 44)
  const length = pcm.length / 2
  const expected = Math.ceil(length / block)
  const packets = []
  let description,
    error,
    count = 0
  const encoder = new AudioEncoder({
    output: (c, m) => {
      if (!description && m.decoderConfig?.description)
        description = [...new Uint8Array(m.decoderConfig.description)]
      if (count++ < skip || packets.length === expected) return
      const buffer = new Uint8Array(c.byteLength)
      c.copyTo(buffer)
      packets.push(new Blob([new Uint32Array([buffer.length]), buffer]))
    },
    error: (err) => (error = err),
  })
  encoder.configure(config)
  const chunk = block * 16
  for (let t = 0; t < length + pad; t += chunk) {
    const frames = Math.min(chunk, length + pad - t)
    const data = new Int16Array(frames * 2)
    data.set(pcm.subarray(Math.max(0, 2 * (t - pad)), 2 * (t + frames - pad)), Math.max(0, 2 * (pad - t)))
    input(encoder, data, t)
    while (encoder.encodeQueueSize > 24 && !error) await new Promise((r) => setTimeout(r, 2))
    if (error) throw error
  }
  await encoder.flush()
  if (error) throw error
  encoder.close()
  if (packets.length !== expected || !description?.length)
    throw Error('AAC 编码数据不完整 ' + packets.length + '/' + expected)
  // 将二进制数据分批交回进程，峰值内存只与数据块大小有关。
  const result = new Blob(packets)
  for (let i = 0; i < result.size; i += 4194304) {
    const str = await new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(reader.result.split(',')[1])
      reader.onerror = () => reject(reader.error)
      reader.readAsDataURL(result.slice(i, i + 4194304))
    })
    await window.receiveAudio(str)
  }
  return { length, description, delay, count: packets.length, block }
}

export async function encodeSound() {
  const logPrefix = '[encodeSound 校准声音][codec=AAC]'
  const server = await startServer()
  let browser
  try {
    browser = await launchBrowser()
    const page = await browser.newPage()
    const chunks = []
    await page.exposeFunction('receiveAudio', (s) => chunks.push(Buffer.from(s, 'base64')))
    await page.goto(server.url + '/sound.html')
    const info = await page.evaluate(encode)
    console.log(logPrefix, '启动延迟', info.delay, '采样，写入', info.count, '包')
    return { ...info, data: Buffer.concat(chunks) }
  } finally {
    if (browser) await browser.close()
    await server.close()
  }
}
