<script setup lang="ts">
import UiIcon from './ui/UiIcon.vue'

const { href } = defineProps<{ href: string }>()
</script>

<template>
  <a class="flag" :href="href" target="_blank" rel="noopener noreferrer" title="Opens in a new tab">
    <UiIcon name="flag" />
    Flag a mistake on GitHub
  </a>
</template>

<style scoped>
.flag {
  display: inline-flex;
  align-items: center;
  justify-self: start;
  gap: var(--gap-inline);
  min-height: var(--control-height);
  color: var(--color-text-muted);
  font-size: var(--text-small);
}

.flag:hover {
  color: var(--color-text);
}
</style>
