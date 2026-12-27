<script setup lang="ts">
import UiIcon from './UiIcon.vue'

const { tone } = defineProps<{ tone: 'tip' | 'warning' }>()

const TONES = {
  tip: {
    icon: 'lightbulb',
    label: 'Tip',
    notch: 'M20.3 1.5A18.5 18.5 0 0 1 17.2 9.6C15.5 12 14 13.2 14 16V17.5A6 6 0 0 1 8 23.5A6.5 6.5 0 0 0 1.5 30V48',
  },
  warning: {
    icon: 'warning',
    label: 'Careful',
    notch: 'M17.3 1.5L22.6 11.1A7 7 0 0 1 16.5 21.5H9.5A8 8 0 0 0 1.5 29.5V48',
  },
} as const
</script>

<template>
  <div class="callout" role="note" :data-tone="tone">
    <svg class="corner" viewBox="0 0 48 48" aria-hidden="true">
      <path class="cutout" :d="`${TONES[tone].notch}H-2V-2H18Z`" />
      <path class="outline" :d="TONES[tone].notch" />
    </svg>
    <UiIcon class="symbol" :name="TONES[tone].icon" />
    <p class="label">
      {{ TONES[tone].label }}
    </p>
    <slot />
  </div>
</template>

<style scoped>
.callout {
  --line-width: 0.1875rem;

  position: relative;
  margin-block-start: var(--gap-stack);
  padding: var(--inset-callout);
  background: color-mix(in oklab, var(--callout-color) 10%, var(--color-surface));
  border-start-end-radius: var(--radius-card);
  border-end-end-radius: var(--radius-card);
}

.callout::before {
  content: '';
  position: absolute;
  inset: 2.5rem auto 0 0;
  width: var(--line-width);
  background: var(--callout-color);
  border-end-start-radius: var(--line-width);
  border-end-end-radius: var(--line-width);
}

.callout[data-tone='tip'] {
  --callout-color: var(--color-tip);
}

.callout[data-tone='warning'] {
  --callout-color: var(--color-warning);
}

.corner {
  position: absolute;
  inset: 0 auto auto 0;
  width: 3rem;
  height: 3rem;
  overflow: visible;
  pointer-events: none;
}

.cutout {
  fill: var(--color-page);
}

.outline {
  fill: none;
  stroke: var(--callout-color);
  stroke-width: 3;
  stroke-linecap: round;
}

.symbol {
  --icon-size: var(--icon-size-large);

  position: absolute;
  inset: -0.875rem auto auto -0.875rem;
  color: var(--callout-color);
}

.label {
  font-weight: 700;
}
</style>
