// 自动化拍摄与交互放映厅复用同一套 Canvas、WebGL 和字体排版。
import { chromium } from 'playwright-core'
import { startServer } from './server.mjs'

export async function launchBrowser() {
  const config = process.env.CHROME_BIN ? { executablePath: process.env.CHROME_BIN } : { channel: 'chrome' }
  return chromium.launch({
    ...config,
    headless: true,
    args: [
      ...(process.platform === 'darwin' ? ['--use-angle=metal'] : []),
      '--disable-renderer-backgrounding',
      '--disable-background-timer-throttling',
      '--disable-background-networking',
      '--autoplay-policy=no-user-gesture-required',
    ],
  })
}
export async function withCamera(callback) {
  const server = await startServer()
  let browser
  try {
    browser = await launchBrowser()
    const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } })
    const errors = []
    page.on('pageerror', (err) => errors.push(err.stack || err.message))
    page.on('response', (res) => {
      if (res.status() >= 400) errors.push(res.status() + ' ' + decodeURI(res.url()))
    })
    page.on('console', (entry) => {
      if (entry.type() === 'error') errors.push(entry.text())
    })
    const assertClean = () => {
      if (errors.length) throw Error([...new Set(errors)].join('\n').slice(0, 2400))
    }
    await page.goto(server.url + '/全篇.html', { waitUntil: 'load' })
    assertClean()
    await page.evaluate(async () => {
      await startup
      if (f.width !== 3840 || f.height !== 2160 || typeof atlasAll.contentWindow.paper11 !== 'function')
        throw Error('摄影台初始化失败')
    })
    const result = await callback(page, assertClean)
    assertClean()
    return result
  } finally {
    if (browser) await browser.close()
    await server.close()
  }
}
