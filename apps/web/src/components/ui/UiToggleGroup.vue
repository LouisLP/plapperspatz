<script setup lang="ts" generic="T extends string">
import { ToggleGroupItem, ToggleGroupRoot } from 'reka-ui'

const { label, options } = defineProps<{
  label: string
  options: ReadonlyArray<{ readonly value: T, readonly label: string }>
}>()

const model = defineModel<T[]>({ required: true })
</script>

<template>
  <ToggleGroupRoot v-model="model" class="group" type="multiple" :aria-label="label">
    <ToggleGroupItem v-for="option in options" :key="option.value" class="item" :value="option.value">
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
  border-radius: var(--radius-control);
  color: var(--color-text-muted);
  font-weight: 700;
}

.item[data-state='on'] {
  background: var(--color-accent);
  color: var(--color-on-accent);
}
</style>
