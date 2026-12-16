<script setup lang="ts">
// Chaîne de traitement, une étape par clic.
const steps = [
  { t: 'Caméra RGB', s: '800×600 · 30 Hz', c: 'var(--filet-fort)' },
  { t: 'MediaPipe', s: 'visage · 478 points · pose de tête', c: 'var(--filet-fort)' },
  { t: 'L2CS-Net', s: 'regard (θ, φ) ramené dans base', c: 'var(--brut)' },
  { t: 'Iris dans l’œil', s: 'h, v, ouverture', c: 'var(--filet-fort)' },
  { t: 'Correction du biais', s: 'processus gaussien', c: 'var(--modele)' },
  { t: 'Regard corrigé', s: '+ confiance par image', c: 'var(--utc)' },
]
</script>

<template>
  <div class="pipe">
    <template v-for="(st, i) in steps" :key="st.t">
      <div v-click="i" class="etape" :style="{ borderTopColor: st.c }">
        <div class="num mono">{{ String(i + 1).padStart(2, '0') }}</div>
        <div class="t">{{ st.t }}</div>
        <div class="s">{{ st.s }}</div>
      </div>
      <div v-if="i < steps.length - 1" v-click="i + 1" class="fleche" aria-hidden="true">→</div>
    </template>
  </div>
  <div v-click="steps.length" class="ref">
    <span class="pt"></span> Smart Eye (60 Hz) : vérité terrain, utilisée <b>seulement</b> pour apprendre la correction et l’évaluer.
  </div>
</template>

<style scoped>
.pipe { display: flex; align-items: stretch; gap: 6px; }
.etape { flex: 1; border-top: 3px solid; background: var(--surface); padding: 14px 12px 18px; min-width: 0; }
.num { font-size: 0.58rem; color: var(--encre-muette); }
.t { font-size: 1rem; font-weight: 700; margin-top: 4px; }
.s { font-size: 0.76rem; color: var(--encre-2); margin-top: 4px; line-height: 1.35; }
.fleche { align-self: center; color: var(--encre-muette); font-size: 1rem; }
.ref { margin-top: 22px; font-size: 0.86rem; color: var(--encre-2); border: 1px dashed var(--filet-fort); padding: 8px 12px; }
.pt { display: inline-block; width: 8px; height: 8px; border-radius: 50%; background: var(--smarteye); margin-right: 6px; }
</style>
