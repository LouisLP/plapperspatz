<script setup lang="ts">
import { SliderRange, SliderRoot, SliderThumb, SliderTrack } from 'reka-ui'
import { useId } from 'vue'

const { label, min, max, step } = defineProps<{
  label: string
  min: number
  max: number
  step: number
}>()

const model = defineModel<number>({ required: true })

const labelId = useId()

function update([value]: number[] = []): void {
  if (value !== undefined)
    model.value = value
}
</script>

<template>
  <div>
    <div class="caption">
      <span :id="labelId">{{ label }}</span>
      <span class="value" aria-hidden="true">{{ model }}</span>
    </div>
    <SliderRoot
      class="slider"
      :model-value="[model]"
      :min="min"
      :max="max"
      :step="step"
      @update:model-value="update"
    >
      <SliderTrack class="track">
        <SliderRange class="range" />
      </SliderTrack>
      <SliderThumb class="thumb" :aria-labelledby="labelId" />
    </SliderRoot>
  </div>
</template>

<style scoped>
.caption {
  display: flex;
  justify-content: space-between;
  gap: var(--gap-inline);
}

.value {
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

.slider {
  position: relative;
  display: flex;
  align-items: center;
  height: var(--control-height);
  touch-action: none;
  user-select: none;
}

.track {
  position: relative;
  flex: 1;
  height: var(--slider-track);
  overflow: hidden;
  background: var(--color-surface-muted);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-control);
}

.range {
  position: absolute;
  height: 100%;
  background: var(--color-accent);
}

.thumb {
  width: var(--slider-thumb);
  height: var(--slider-thumb);
  background: var(--color-accent-text);
  border-radius: var(--radius-control);
}
</style>
