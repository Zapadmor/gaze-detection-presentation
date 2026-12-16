<script setup lang="ts">
// Tirage image par image (fuite) contre validation par blocs de temps avec purge.
const n = 60
const alea = Array.from({ length: n }, (_, i) => ((i * 7919) % 10) < 2)
const blocs = Array.from({ length: n }, (_, i) => Math.floor(i / 10) === 3)
const purge = Array.from({ length: n }, (_, i) => i === 29 || i === 40)
</script>

<template>
  <div class="val">
    <div class="ligne">
      <div class="lab"><b>Tirage 80/20 image par image</b><span>voisines des deux côtés → fuite</span></div>
      <div class="cases"><span v-for="(t, i) in alea" :key="i" class="c" :class="{ test: t }"></span></div>
    </div>
    <div v-click class="ligne">
      <div class="lab"><b>Blocs de 10 s</b><span>1 s retirée autour du bloc évalué</span></div>
      <div class="cases"><span v-for="(t, i) in blocs" :key="i" class="c" :class="{ test: t, purge: purge[i] }"></span></div>
    </div>
    <div class="leg"><span class="c"></span> apprentissage <span class="c test"></span> évaluation <span class="c purge"></span> retirée</div>
  </div>
</template>

<style scoped>
.val { display: flex; flex-direction: column; gap: 22px; }
.ligne { display: grid; grid-template-columns: 200px 1fr; gap: 14px; align-items: center; }
.lab { display: flex; flex-direction: column; font-size: 0.84rem; gap: 2px; }
.lab span { color: var(--encre-muette); font-size: 0.72rem; }
.cases { display: grid; grid-template-columns: repeat(60, 1fr); gap: 2px; }
.c { display: inline-block; height: 30px; background: var(--filet-fort); border-radius: 1px; }
.c.test { background: var(--modele); }
.c.purge { background: transparent; border: 1px dashed var(--encre-muette); }
.leg { font-size: 0.72rem; color: var(--encre-muette); display: flex; align-items: center; gap: 6px; }
.leg .c { width: 12px; height: 12px; }
</style>
