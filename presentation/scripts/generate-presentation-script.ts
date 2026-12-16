// Script oral A4 depuis scripts/script-data.ts : version complète (avec la miniature de chaque slide) et texte seul.
// Prérequis pour la version complète : pnpm screenshot (exports/screenshots/slide-XX.png).
import { chromium } from 'playwright-core'
import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { SLIDE_SCRIPTS, SPEAKERS, clock, seconds, wordCount } from './script-data.ts'

const CHROME_PATH = process.env.CHROME_PATH || '/usr/bin/google-chrome'
const SHOTS = resolve(process.cwd(), 'exports/screenshots')
const sp = new Map(SPEAKERS.map((s) => [s.id, s]))

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const speech = (s: string) => esc(s).replace(/\[CLIC\]/g, '<span class="clic">▶ clic</span>')

function html(withShots: boolean): string {
  let t = 0
  const total = SLIDE_SCRIPTS.filter((s) => !s.annex).reduce((a, s) => a + seconds(s), 0)
  const parts = SLIDE_SCRIPTS.map((s) => {
    const who = sp.get(s.speaker)!
    const sec = seconds(s)
    const range = s.annex ? 'réserve' : `${clock(t)} → ${clock(t + sec)}`
    if (!s.annex) t += sec
    const img = resolve(SHOTS, `slide-${String(s.num).padStart(2, '0')}.png`)
    const thumb = withShots && existsSync(img)
      ? `<img src="data:image/png;base64,${readFileSync(img).toString('base64')}" alt="slide ${s.num}"/>` : ''
    return `<section class="slide ${withShots ? 'avec' : ''}" style="--c:${who.color}">
      <header><span class="n">${String(s.num).padStart(2, '0')}</span><span class="titre">${esc(s.title)}</span>
      <span class="who">${who.fullName}</span><span class="t">${range} · ${sec} s · ${wordCount(s.speech)} mots · ${s.clicks} clic(s)</span></header>
      <div class="corps">${thumb}<p>${speech(s.speech)}</p></div></section>`
  }).join('\n')
  const legend = SPEAKERS.map((s) => `<span style="--c:${s.color}" class="leg">${s.fullName} · ${s.part}</span>`).join('')
  return `<!doctype html><html lang="fr"><head><meta charset="utf-8"><style>
  @page { size: A4; margin: 14mm 14mm 16mm; }
  body { font-family: 'IBM Plex Sans', 'Inter', sans-serif; color: #17191C; font-size: 10.5pt; }
  h1 { font-size: 17pt; margin: 0 0 2mm; } .sous { color: #4A4F57; margin-bottom: 4mm; }
  .leg { display: inline-block; border-left: 4px solid var(--c); padding: 0 8px; margin-right: 10px; font-size: 9pt; }
  .slide { border-left: 4px solid var(--c); padding: 2mm 0 2mm 4mm; margin: 4mm 0; break-inside: avoid; }
  header { display: flex; gap: 8px; align-items: baseline; flex-wrap: wrap; }
  .n { font-family: monospace; font-weight: 700; } .titre { font-weight: 700; font-size: 11.5pt; }
  .who { color: var(--c); font-weight: 600; } .t { margin-left: auto; color: #7A808A; font-size: 8.5pt; font-family: monospace; }
  .corps { display: flex; gap: 5mm; align-items: flex-start; margin-top: 2mm; }
  .corps img { width: 62mm; border: 1px solid #E2DED3; flex-shrink: 0; }
  .corps p { margin: 0; line-height: 1.5; text-align: justify; }
  .clic { display: inline-block; background: #FFD911; font-size: 7.5pt; font-weight: 700; padding: 0 4px; border-radius: 2px; }
  </style></head><body>
  <h1>Script oral · Où regarde le conducteur ?</h1>
  <div class="sous">Soutenance AI36 (UTC) · durée estimée ${clock(total)} hors annexe · généré depuis scripts/script-data.ts</div>
  <div>${legend}</div>${parts}</body></html>`
}

async function main() {
  const browser = await chromium.launch({ headless: true, executablePath: existsSync(CHROME_PATH) ? CHROME_PATH : undefined })
  try {
    for (const [withShots, name] of [[true, 'presentation_script.pdf'], [false, 'presentation_script_texte_seul.pdf']] as const) {
      const page = await browser.newPage()
      await page.setContent(html(withShots), { waitUntil: 'load' })
      const out = resolve(process.cwd(), 'exports', name)
      await page.pdf({ path: out, format: 'A4', printBackground: true, displayHeaderFooter: true, headerTemplate: '<span></span>',
        footerTemplate: '<div style="font-size:8px;width:100%;text-align:center;color:#7A808A;"><span class="pageNumber"></span> / <span class="totalPages"></span></div>' })
      console.log(`Script oral : ${out}`)
      await page.close()
    }
  } finally {
    await browser.close()
  }
}

main().catch((e) => { console.error(e); process.exit(1) })
