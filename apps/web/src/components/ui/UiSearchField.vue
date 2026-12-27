<script setup lang="ts">
const { label } = defineProps<{ label: string }>()

const model = defineModel<string>({ required: true })
</script>

<template>
  <input v-model="model" class="field" type="search" :aria-label="label" :placeholder="label">
</template>

<style scoped>
.field {
  width: 100%;
  min-height: var(--control-height);
  padding: var(--inset-control);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-control);
}

.field::placeholder {
  color: var(--color-text-muted);
  opacity: 1;
}
</style>
