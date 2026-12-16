import { readFileSync, readdirSync, existsSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { execFileSync } from 'node:child_process'
import { PDFDocument } from 'pdf-lib'

const SHOTS_DIR = resolve(process.cwd(), 'exports/screenshots')
const CONTACT_PATH = resolve(process.cwd(), 'exports/contact-sheet.png')
const PDF_PATH = resolve(process.cwd(), 'exports/presentation.pdf')
const REPORT_PATH = resolve(process.cwd(), 'exports/qa-metrics.json')

async function buildPdf(pngFiles: string[]) {
  const pdf = await PDFDocument.create()
  const W = 1280
  const H = 720
  for (const f of pngFiles) {
    const bytes = readFileSync(resolve(SHOTS_DIR, f))
    const img = await pdf.embedPng(bytes)
    const page = pdf.addPage([W, H])
    page.drawImage(img, { x: 0, y: 0, width: W, height: H })
  }
  pdf.setTitle('Où regarde le conducteur ? Caméra RGB recalibrée sur un Smart Eye (AI36 UTC)')
  pdf.setAuthor('Loudiern Tharon, Maksen Ghrous, Yanis Remmache')
  pdf.setCreator('Slidev + Playwright + pdf-lib')
  const out = await pdf.save()
  writeFileSync(PDF_PATH, out)
  console.log(`PDF exported: ${PDF_PATH} (${pngFiles.length} pages, ${(out.length / 1024 / 1024).toFixed(2)} MB)`)
}

function buildContactSheet(pngFiles: string[]) {
  // Use Python Pillow to compose a crisp labeled contact sheet without native sharp rebuild issues
  const py = `
from PIL import Image, ImageDraw
import os, sys

shots_dir = sys.argv[1]
out_path = sys.argv[2]
files = sorted([f for f in os.listdir(shots_dir) if f.endswith('.png')])
n = len(files)
cols = 3 if n <= 6 else 4
rows = (n + cols - 1) // cols

thumb_w, thumb_h = 480, 270
pad, gap, label_h = 28, 18, 22
W = pad * 2 + cols * thumb_w + (cols - 1) * gap
H = pad * 2 + 44 + rows * (thumb_h + label_h) + (rows - 1) * gap

canvas = Image.new('RGB', (W, H), (243, 241, 234))
draw = ImageDraw.Draw(canvas)
draw.text((pad, 20), f'PLANCHE-CONTACT - REGARD DU CONDUCTEUR (AI36 UTC) - {n} SLIDES', fill=(23, 25, 28))

for idx, fname in enumerate(files):
    r, c = divmod(idx, cols)
    x = pad + c * (thumb_w + gap)
    y = pad + 44 + r * (thumb_h + label_h + gap)
    im = Image.open(os.path.join(shots_dir, fname)).convert('RGB').resize((thumb_w, thumb_h), Image.Resampling.LANCZOS)
    canvas.paste(im, (x, y))
    draw.rectangle([x, y, x + thumb_w, y + thumb_h], outline=(201, 196, 182), width=1)
    draw.text((x + 4, y + thumb_h + 5), fname.replace('.png', '').upper(), fill=(74, 79, 87))

canvas.save(out_path)
print(f'Contact sheet saved: {out_path} ({W}x{H})')
`
  execFileSync('python3', ['-c', py, SHOTS_DIR, CONTACT_PATH], { stdio: 'inherit' })
}

async function main() {
  if (!existsSync(SHOTS_DIR)) {
    console.error('No screenshots directory found. Run pnpm screenshot first.')
    process.exit(1)
  }

  const pngFiles = readdirSync(SHOTS_DIR)
    .filter((f) => /^slide-\d+\.png$/.test(f))
    .sort()

  if (pngFiles.length === 0) {
    console.error('No slide PNGs found.')
    process.exit(1)
  }

  buildContactSheet(pngFiles)
  await buildPdf(pngFiles)

  if (existsSync(REPORT_PATH)) {
    const data = JSON.parse(readFileSync(REPORT_PATH, 'utf-8'))
    const issues = data.audits.filter(
      (a: any) => a.overflowX > 2 || a.overflowY > 2 || (a.consoleErrors && a.consoleErrors.length > 0)
    )
    console.log(`\nQA Summary: ${data.audits.length} slides checked, ${issues.length} warning(s).`)
    for (const iss of issues) {
      console.log(`  - Slide ${iss.slide}: overflow=${iss.overflowX}x${iss.overflowY}, errors=${iss.consoleErrors.length}`)
    }
  }
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
