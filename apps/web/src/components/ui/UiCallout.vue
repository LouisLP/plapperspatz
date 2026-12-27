<script setup lang="ts">
import UiIcon from './UiIcon.vue'

const { tone } = defineProps<{ tone: 'tip' | 'warning' }>()

const TONES = {
  tip: { icon: 'lightbulb', label: 'Tip' },
  warning: { icon: 'warning', label: 'Careful' },
} as const
</script>

<template>
  <div class="callout" role="note" :data-tone="tone">
    <p class="label">
      <UiIcon :name="TONES[tone].icon" />
      {{ TONES[tone].label }}
    </p>
    <slot />
  </div>
</template>

<style scoped>
.callout {
  padding: var(--inset-card);
  background: color-mix(in oklab, var(--callout-color) 10%, var(--color-surface));
  border-inline-start: 4px solid var(--callout-color);
  border-radius: var(--radius-card);
}

.callout[data-tone='tip'] {
  --callout-color: var(--color-tip);
}

.callout[data-tone='warning'] {
  --callout-color: var(--color-warning);
}

.label {
  display: flex;
  align-items: center;
  gap: var(--gap-inline);
  color: var(--callout-color);
  font-weight: 700;
}
</style>
