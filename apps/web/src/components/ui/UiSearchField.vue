<script setup lang="ts">
import UiIcon from './UiIcon.vue'

const { label } = defineProps<{ label: string }>()

const model = defineModel<string>({ required: true })
</script>

<template>
  <div class="search">
    <UiIcon class="glass" name="magnifying-glass" />
    <input v-model="model" class="field" type="search" :aria-label="label" :placeholder="label">
  </div>
</template>

<style scoped>
.search {
  position: relative;
}

.glass {
  position: absolute;
  inset-block: 0;
  inset-inline-start: calc((var(--control-height) - var(--icon-size)) / 2);
  margin-block: auto;
  color: var(--color-text-muted);
  pointer-events: none;
}

.field {
  width: 100%;
  min-height: var(--control-height);
  padding: var(--inset-control);
  padding-inline-start: var(--control-height);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-control);
}

.field::placeholder {
  color: var(--color-text-muted);
  opacity: 1;
}
</style>
