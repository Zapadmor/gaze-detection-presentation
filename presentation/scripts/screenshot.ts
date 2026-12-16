import { chromium } from 'playwright-core'
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, unlinkSync, writeFileSync } from 'node:fs'
import { createServer, type Server } from 'node:http'
import { extname, join, resolve } from 'node:path'

const DIST_DIR = resolve(process.cwd(), 'dist')
const OUT_DIR = resolve(process.cwd(), 'exports/screenshots')
const REPORT_PATH = resolve(process.cwd(), 'exports/qa-metrics.json')
const CHROME_PATH = process.env.CHROME_PATH || '/usr/bin/google-chrome'

const MIME: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.json': 'application/json',
}

function startDistServer(): Promise<{ server: Server; url: string }> {
  return new Promise((res, rej) => {
    const server = createServer((req, resp) => {
      const reqUrl = new URL(req.url || '/', 'http://127.0.0.1')
      let pathname = decodeURIComponent(reqUrl.pathname)
      if (pathname === '/') pathname = '/index.html'
      let filePath = join(DIST_DIR, pathname)
      if (!existsSync(filePath) || statSync(filePath).isDirectory()) {
        filePath = join(DIST_DIR, 'index.html')
      }
      try {
        const content = readFileSync(filePath)
        const mime = MIME[extname(filePath)] || 'application/octet-stream'
        resp.writeHead(200, { 'Content-Type': mime })
        resp.end(content)
      } catch {
        resp.writeHead(404)
        resp.end('Not found')
      }
    })
    server.on('error', rej)
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address()
      if (!addr || typeof addr === 'string') return rej(new Error('Failed to bind server'))
      res({ server, url: `http://127.0.0.1:${addr.port}` })
    })
  })
}

interface SlideAudit {
  slide: number
  overflowY: number
  overflowX: number
  minFontPx: number
  consoleErrors: string[]
  file: string
}

async function main() {
  mkdirSync(OUT_DIR, { recursive: true })
  for (const f of readdirSync(OUT_DIR)) {
    if (f.endsWith('.png')) unlinkSync(resolve(OUT_DIR, f))
  }

  let server: Server | null = null
  let baseUrl = process.env.SLIDEV_URL || ''

  if (!baseUrl) {
    if (!existsSync(join(DIST_DIR, 'index.html'))) {
      console.error('dist/index.html not found. Run `pnpm build` first or pass SLIDEV_URL.')
      process.exit(1)
    }
    const started = await startDistServer()
    server = started.server
    baseUrl = started.url
  }

  const browser = await chromium.launch({
    headless: true,
    executablePath: existsSync(CHROME_PATH) ? CHROME_PATH : undefined,
    args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage'],
  })

  try {
    const page = await browser.newPage({
      viewport: { width: 1920, height: 1080 },
      deviceScaleFactor: 1,
    })

    const consoleErrors: string[] = []
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        const txt = msg.text()
        // Known benign Slidev 51.8 + @shikijs/vitepress-twoslash FloatingVue warning
        if (txt.includes('Failed to patch FloatingVue')) return
        consoleErrors.push(txt)
      }
    })
    page.on('pageerror', (err) => {
      consoleErrors.push(err.message)
    })

    await page.goto(`${baseUrl}/1`, { waitUntil: 'networkidle', timeout: 30000 })
    await page.evaluate(() => document.fonts.ready)
    await page.waitForTimeout(450)

    // Determine exact slide count from Slidev slides.md or footer .sf-total
    let total = Number(process.env.SLIDE_COUNT || '0')
    if (!total) {
      const mdPath = resolve(process.cwd(), 'slides.md')
      if (existsSync(mdPath)) {
        const md = readFileSync(mdPath, 'utf-8')
        // Count slides separated by horizontal frontmatter/slide dividers at line start
        // Each slide after the first starts with a line '---' (frontmatter blocks have opening + closing '---')
        let count = 0
        const lines = md.split('\n')
        let inCode = false
        let inFrontmatter = false
        for (let idx = 0; idx < lines.length; idx++) {
          const line = lines[idx].trim()
          if (line.startsWith('```')) { inCode = !inCode; continue }
          if (inCode) continue
          if (line === '---') {
            if (idx === 0) {
              count = 1
              inFrontmatter = true
            } else if (inFrontmatter) {
              inFrontmatter = false
            } else {
              count++
              // Peek ahead to see if next non-empty line looks like YAML key: value
              const next = (lines[idx + 1] || '').trim()
              if (/^[a-zA-Z0-9_-]+\s*:/.test(next)) inFrontmatter = true
            }
          }
        }
        total = count
      }
    }

    console.log(`Capturing ${total} slides at 1920x1080 from ${baseUrl}...`)
    const audits: SlideAudit[] = []

    for (let i = 1; i <= total; i++) {
      const startErrCount = consoleErrors.length
      await page.goto(`${baseUrl}/${i}?clicks=99`, { waitUntil: 'networkidle', timeout: 25000 })
      await page.evaluate(() => document.fonts.ready)
      await page.waitForTimeout(350)

      const metrics = await page.evaluate((idx) => {
        const root =
          (document.querySelector(`.slidev-page-${idx} .ed-slide`) as HTMLElement) ||
          (document.querySelector(`.slidev-page-${idx} .full-canvas`) as HTMLElement) ||
          (document.querySelector(`.slidev-page-${idx} .dark-canvas`) as HTMLElement) ||
          (document.querySelector(`.slidev-page-${idx}`) as HTMLElement) ||
          document.body

        const overflowY = Math.max(0, Math.round(root.scrollHeight - root.clientHeight))
        const overflowX = Math.max(0, Math.round(root.scrollWidth - root.clientWidth))

        let minFontPx = 999
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
        let node: Node | null
        while ((node = walker.nextNode())) {
          if (!node.textContent || !node.textContent.trim()) continue
          const el = node.parentElement
          if (!el) continue
          const style = getComputedStyle(el)
          if (style.visibility === 'hidden' || style.display === 'none') continue
          const fs = parseFloat(style.fontSize)
          if (!Number.isNaN(fs) && fs > 0 && fs < minFontPx) minFontPx = fs
        }
        return { overflowY, overflowX, minFontPx: minFontPx === 999 ? 0 : Math.round(minFontPx * 10) / 10 }
      }, i)

      const num = String(i).padStart(2, '0')
      const outFile = resolve(OUT_DIR, `slide-${num}.png`)
      await page.screenshot({ path: outFile, type: 'png' })

      const slideErrors = consoleErrors.slice(startErrCount)
      audits.push({
        slide: i,
        overflowY: metrics.overflowY,
        overflowX: metrics.overflowX,
        minFontPx: metrics.minFontPx,
        consoleErrors: slideErrors,
        file: `exports/screenshots/slide-${num}.png`,
      })

      const status = metrics.overflowY > 2 || metrics.overflowX > 2 || slideErrors.length ? 'WARN' : 'OK'
      console.log(
        `  [${status}] Slide ${num}/${String(total).padStart(2, '0')} — overflow(${metrics.overflowX}x${metrics.overflowY}), minFont=${metrics.minFontPx}px, errs=${slideErrors.length}`
      )
    }

    writeFileSync(REPORT_PATH, JSON.stringify({ total, audits }, null, 2))
    console.log(`Done. Metrics written to ${REPORT_PATH}`)
  } finally {
    await browser.close()
    if (server) server.close()
  }
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
