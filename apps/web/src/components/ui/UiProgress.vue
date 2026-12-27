<script setup lang="ts">
import { ProgressIndicator, ProgressRoot } from 'reka-ui'

const { label, value, max } = defineProps<{ label: string, value: number, max: number }>()
</script>

<template>
  <ProgressRoot class="track" :aria-label="label" :model-value="value" :max="max">
    <ProgressIndicator class="range" :style="{ width: `${value / max * 100}%` }" />
  </ProgressRoot>
</template>

<style scoped>
.track {
  height: var(--slider-track);
  overflow: hidden;
  background: var(--color-surface-muted);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-control);
}

.range {
  height: 100%;
  background: var(--color-accent);
  border-radius: var(--radius-control);
  transition: width 300ms;
}

@media (prefers-reduced-motion: reduce) {
  .range {
    transition: none;
  }
}
</style>
