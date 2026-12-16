<script setup lang="ts">
// Affiche une valeur de data/resultats.json : <V k="test.gp.ang_mean" /> -> « 4,9° »
import { computed } from 'vue'
import { get, fr } from './data'

const props = withDefaults(defineProps<{ k: string; d?: number; u?: string; abs?: boolean }>(), { d: 1, u: '°', abs: false })
const txt = computed(() => {
  const v = get(props.k)
  if (typeof v !== 'number') return `?${props.k}`
  return fr(props.abs ? Math.abs(v) : v, props.d) + props.u
})
</script>

<template><span class="tabular">{{ txt }}</span></template>
