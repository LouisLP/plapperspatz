<script setup lang="ts" generic="T extends string">
import type { IconName } from './icons.ts'
import { ToggleGroupItem, ToggleGroupRoot } from 'reka-ui'
import UiIcon from './UiIcon.vue'

const { label, options } = defineProps<{
  label: string
  options: ReadonlyArray<{ readonly value: T, readonly label: string, readonly icon?: IconName }>
}>()

const model = defineModel<T[]>({ required: true })
</script>

<template>
  <ToggleGroupRoot v-model="model" class="group" type="multiple" :aria-label="label">
    <ToggleGroupItem v-for="option in options" :key="option.value" class="item" :class="{ tile: option.icon }" :value="option.value">
      <UiIcon v-if="option.icon" :name="option.icon" />
      {{ option.label }}
    </ToggleGroupItem>
  </ToggleGroupRoot>
</template>

<style scoped>
.group {
  display: flex;
  flex-wrap: wrap;
  gap: var(--gap-inline);
}

.item {
  min-height: var(--control-height);
  padding: var(--inset-control);
  background: var(--color-surface-muted);
  border: 2px solid transparent;
  border-radius: var(--radius-control);
  color: var(--color-text-muted);
  font-weight: 700;
}

.item[data-state='on'] {
  background: var(--color-accent);
  border-color: var(--color-text);
  color: var(--color-on-accent);
}

.tile {
  display: grid;
  flex: 1 0 var(--width-tile);
  justify-items: center;
  max-width: calc(var(--width-tile) * 1.5);
  padding: var(--inset-tile);
  border-radius: var(--radius-card);
  font-size: var(--text-small);
}
</style>
