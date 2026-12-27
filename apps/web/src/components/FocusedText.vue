<script setup lang="ts">
import type { Segment } from '@plapperspatz/content'

const { segments } = defineProps<{ segments: readonly Segment[] }>()
</script>

<template>
  <template v-for="({ text, focused }, index) in segments" :key="index">
    <strong v-if="focused" class="focus">{{ text }}</strong>
    <template v-else>
      {{ text }}
    </template>
  </template>
</template>

<style scoped>
.focus {
  color: var(--color-accent-text);
  font-weight: 700;
}
</style>
