<script setup lang="ts">
defineProps<{ section?: string; page?: number | string; total?: number | string }>()
</script>

<template>
  <footer class="ed-footer">
    <div class="ef-left">
      <span class="ef-led" aria-hidden="true"></span>
      <span class="ef-title">Regard conducteur</span>
      <span v-if="section" class="ef-sep">/</span>
      <span v-if="section" class="ef-sec">{{ section }}</span>
    </div>
    <div class="ef-right">
      <span class="ef-meta">AI36 · UTC · Renault Zoé</span>
      <span v-if="page" class="ef-num tabular">{{ String(page).padStart(2, '0') }}<span v-if="total" class="ef-tot"> / {{ String(total).padStart(2, '0') }}</span></span>
    </div>
  </footer>
</template>

<style scoped>
.ed-footer {
  position: absolute; left: var(--margin-x); right: var(--margin-x); bottom: 13px; height: 20px;
  border-top: 1px solid var(--filet); padding-top: 5px;
  display: flex; align-items: center; justify-content: space-between;
  font-family: var(--font-mono); font-size: 0.6rem; color: var(--encre-muette); pointer-events: none;
}
.ef-left, .ef-right { display: flex; align-items: center; gap: 8px; }
.ef-led { width: 7px; height: 7px; border-radius: 50%; background: var(--utc); }
.ef-title { font-weight: 600; color: var(--encre); }
.ef-sep { opacity: 0.45; }
.ef-num { font-weight: 600; color: var(--encre); margin-left: 6px; }
.ef-tot { font-weight: 400; opacity: 0.6; }
</style>
