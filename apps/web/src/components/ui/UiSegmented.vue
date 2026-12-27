<script setup lang="ts" generic="T extends string">
import type { IconName } from './icons.ts'
import { RadioGroupItem, RadioGroupRoot } from 'reka-ui'
import UiIcon from './UiIcon.vue'

const { label, options } = defineProps<{
  label: string
  options: ReadonlyArray<{ readonly value: T, readonly label: string, readonly icon?: IconName }>
}>()

const model = defineModel<T>({ required: true })
</script>

<template>
  <RadioGroupRoot v-model="model" class="group" orientation="horizontal" :aria-label="label">
    <RadioGroupItem v-for="option in options" :key="option.value" class="item" :value="option.value">
      <UiIcon v-if="option.icon" :name="option.icon" />
      {{ option.label }}
    </RadioGroupItem>
  </RadioGroupRoot>
</template>

<style scoped>
.group {
  display: flex;
  padding: var(--inset-group);
  background: var(--color-surface-muted);
  border-radius: var(--radius-control);
}

.item {
  display: grid;
  flex: 1;
  place-items: center;
  min-height: var(--control-height);
  padding: var(--inset-control);
  border-radius: var(--radius-control);
  color: var(--color-text-muted);
  font-weight: 700;
}

.item[data-state='checked'] {
  background: var(--color-surface);
  color: var(--color-text);
}
</style>
