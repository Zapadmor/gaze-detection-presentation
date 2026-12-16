<script setup lang="ts">
// Erreur angulaire moyenne sur le test (IC 95 %) pour les quatre méthodes, depuis resultats.json.
import { R, fr } from './data'

const rows = [
  { k: 'raw', label: 'L2CS seul', color: 'var(--brut)' },
  { k: 'const', label: '+ biais constant', color: 'var(--constant)' },
  { k: 'law', label: '+ loi quadratique', color: 'var(--loi)' },
  { k: 'gp', label: '+ iris + tête, processus gaussien', color: 'var(--modele)' },
].map((r) => ({ ...r, m: R.test[r.k].ang_mean, lo: R.test[r.k].ang_ci95[0], hi: R.test[r.k].ang_ci95[1], med: R.test[r.k].ang_median }))
const max = 18
const W = 560, rowH = 46, left = 210, top = 8
const x = (v: number) => left + (v / max) * (W - left - 30)
const ticks = [0, 4, 8, 12, 16]
</script>

<template>
  <svg :viewBox="`0 0 ${W} ${top + rows.length * rowH + 30}`" class="chart" role="img" aria-label="Erreur moyenne par méthode">
    <g v-for="t in ticks" :key="t">
      <line :x1="x(t)" :x2="x(t)" :y1="top" :y2="top + rows.length * rowH" stroke="var(--filet)" />
      <text :x="x(t)" :y="top + rows.length * rowH + 16" text-anchor="middle" class="tick">{{ t }}°</text>
    </g>
    <line :x1="x(4)" :x2="x(4)" :y1="top" :y2="top + rows.length * rowH" stroke="var(--utc-fonce)" stroke-dasharray="4 3" stroke-width="1.5" />
    <text :x="x(4) + 4" :y="top + rows.length * rowH - 4" class="cible">objectif ≈ 4°</text>
    <g v-for="(r, i) in rows" :key="r.k" v-click="i + 1">
      <text :x="left - 10" :y="top + i * rowH + rowH / 2 + 4" text-anchor="end" class="lab" :class="{ fort: r.k === 'gp' }">{{ r.label }}</text>
      <rect :x="left" :y="top + i * rowH + 12" :width="x(r.m) - left" height="20" rx="3" :fill="r.color" />
      <line :x1="x(r.lo)" :x2="x(r.hi)" :y1="top + i * rowH + 22" :y2="top + i * rowH + 22" stroke="var(--encre)" stroke-width="1.5" />
      <line v-for="v in [r.lo, r.hi]" :key="v" :x1="x(v)" :x2="x(v)" :y1="top + i * rowH + 17" :y2="top + i * rowH + 27" stroke="var(--encre)" stroke-width="1.5" />
      <text :x="x(r.hi) + 6" :y="top + i * rowH + 26" class="val">{{ fr(r.m) }}°</text>
    </g>
  </svg>
</template>

<style scoped>
.chart { width: 100%; height: auto; font-family: var(--font-sans); }
.tick { font-size: 10px; fill: var(--encre-muette); font-family: var(--font-mono); }
.lab { font-size: 12px; fill: var(--encre-2); }
.lab.fort { font-weight: 700; fill: var(--encre); }
.val { font-size: 12px; font-weight: 700; fill: var(--encre); font-family: var(--font-mono); }
.cible { font-size: 10px; fill: var(--utc-fonce); font-weight: 600; }
</style>
