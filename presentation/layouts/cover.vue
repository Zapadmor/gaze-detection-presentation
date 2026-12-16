<template>
  <div class="slidev-layout full-canvas">
    <slot />
  </div>
</template>

<style scoped>
.full-canvas {
  width: 100%;
  height: 100%;
  padding: 0;
  margin: 0;
  overflow: hidden;
  background: var(--fond);
  position: relative;
}
</style>
