<script setup lang="ts">
const { label, name, type, autocomplete } = defineProps<{
  label: string
  name: string
  type: 'email' | 'password' | 'text'
  autocomplete: string
}>()

const model = defineModel<string>({ required: true })
</script>

<template>
  <label>
    {{ label }}
    <input
      v-model="model"
      class="field"
      :name="name"
      :type="type"
      :autocomplete="autocomplete"
      spellcheck="false"
      required
    >
  </label>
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
</style>
