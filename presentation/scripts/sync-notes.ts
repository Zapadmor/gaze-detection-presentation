// Réécrit les notes de présentation de slides.md depuis scripts/script-data.ts (source unique de la narration).
// Chaque diapositive doit se terminer par un bloc de notes <!-- ... --> ; il est remplacé entièrement.
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { SLIDE_SCRIPTS, SPEAKERS, clock, seconds, wordCount } from './script-data.ts'

const PATH = resolve(process.cwd(), 'slides.md')
const md = readFileSync(PATH, 'utf-8')

// Le dernier commentaire HTML avant chaque séparateur de diapositive est le bloc de notes.
const parts = md.split(/\n---\n(?=layout:|$)/)
if (parts.length !== SLIDE_SCRIPTS.length) {
  throw new Error(`${parts.length} diapositives dans slides.md, ${SLIDE_SCRIPTS.length} dans script-data.ts`)
}
const names = new Map(SPEAKERS.map((s) => [s.id, s.fullName]))
let t = 0
const out = parts.map((chunk, i) => {
  const sc = SLIDE_SCRIPTS[i]
  const sec = seconds(sc)
  const header = `[${sc.num} · ${names.get(sc.speaker)} | ${clock(t)}-${clock(t + sec)} (${sec} s, ${wordCount(sc.speech)} mots, ${sc.clicks} clic${sc.clicks > 1 ? 's' : ''})]`
  if (!sc.annex) t += sec
  const notes = `<!--\n${header}\n\n${sc.speech}\n-->`
  const idx = chunk.lastIndexOf('<!--')
  if (idx < 0 || !chunk.trimEnd().endsWith('-->')) throw new Error(`Diapositive ${i + 1} : bloc de notes final manquant`)
  return chunk.slice(0, idx) + notes + '\n'
})
writeFileSync(PATH, out.join('\n---\n').replace(/\n+$/, '\n'))
console.log(`Notes synchronisées : ${parts.length} diapositives, durée hors annexe ${clock(t)}`)
