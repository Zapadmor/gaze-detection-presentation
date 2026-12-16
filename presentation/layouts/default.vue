<script setup lang="ts">
import SlideFooter from '../components/SlideFooter.vue'

defineProps<{
  heading?: string
  subtitle?: string
  section?: string
}>()
</script>

<template>
  <div class="slidev-layout ed-slide">
    <header v-if="heading" class="ed-header">
      <h1 class="ed-title">{{ heading }}</h1>
      <p v-if="subtitle" class="ed-subtitle">{{ subtitle }}</p>
    </header>
    <main class="ed-main">
      <slot />
    </main>
    <SlideFooter :section="section" :page="$page" :total="$slidev.nav.total" />
  </div>
</template>
