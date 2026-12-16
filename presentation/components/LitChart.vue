<script setup lang="ts">
// Notre erreur moyenne (test et validation croisée) face aux références de la littérature.
import { R, fr } from './data'

const items = [
  ...R.litterature.filter((l: any) => l.erreur < 10).map((l: any) => ({ label: l.ref, v: l.erreur, note: l.conditions.split(' (')[0], nous: false })),
  { label: 'Nous, test', v: R.test.gp.ang_mean, note: 'Zoé, caméra RGB recalibrée', nous: true },
  { label: 'Nous, validation croisée', v: R.cv.angulaire.moyenne, note: 'blocs de 10 s', nous: true },
].sort((a, b) => a.v - b.v)
const W = 600, rowH = 36, left = 230, max = 8
const x = (v: number) => left + (v / max) * (W - left - 60)
</script>

<template>
  <svg :viewBox="`0 0 ${W} ${items.length * rowH + 24}`" class="chart" role="img" aria-label="Comparaison à la littérature">
    <g v-for="t in [0, 2, 4, 6, 8]" :key="t">
      <line :x1="x(t)" :x2="x(t)" y1="0" :y2="items.length * rowH" stroke="var(--filet)" />
      <text :x="x(t)" :y="items.length * rowH + 15" text-anchor="middle" class="tick">{{ t }}°</text>
    </g>
    <g v-for="(it, i) in items" :key="it.label">
      <text :x="left - 10" :y="i * rowH + 16" text-anchor="end" class="lab" :class="{ fort: it.nous }">{{ it.label }}</text>
      <text :x="left - 10" :y="i * rowH + 28" text-anchor="end" class="note">{{ it.note }}</text>
      <rect :x="left" :y="i * rowH + 8" :width="x(it.v) - left" height="16" rx="3" :fill="it.nous ? 'var(--modele)' : 'var(--filet-fort)'" />
      <text :x="x(it.v) + 6" :y="i * rowH + 20" class="val">{{ fr(it.v, 2) }}°</text>
    </g>
  </svg>
</template>

<style scoped>
.chart { width: 100%; height: auto; font-family: var(--font-sans); }
.tick { font-size: 10px; fill: var(--encre-muette); font-family: var(--font-mono); }
.lab { font-size: 11.5px; fill: var(--encre-2); }
.lab.fort { font-weight: 700; fill: var(--encre); }
.note { font-size: 9.5px; fill: var(--encre-muette); }
.val { font-size: 11px; font-weight: 700; fill: var(--encre); font-family: var(--font-mono); }
</style>
