<script setup lang="ts" generic="T extends string">
import { RadioGroupItem, RadioGroupRoot } from 'reka-ui'

const { label, options } = defineProps<{
  label: string
  options: ReadonlyArray<{ readonly value: T, readonly label: string }>
}>()

const model = defineModel<T>({ required: true })
</script>

<template>
  <RadioGroupRoot v-model="model" class="group" orientation="horizontal" :aria-label="label">
    <RadioGroupItem v-for="option in options" :key="option.value" class="item" :value="option.value">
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
  flex: 1;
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
