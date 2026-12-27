<script setup lang="ts">
import type { Status } from '@plapperspatz/content'
import type { Level } from '@plapperspatz/core'
import UiTag from './ui/UiTag.vue'

const { level, status } = defineProps<{ level: Level, status: Status }>()
</script>

<template>
  <article class="card">
    <div class="body">
      <slot />
    </div>
    <div class="tags">
      <UiTag v-if="status === 'draft'" title="Not reviewed yet, so it may contain mistakes">
        Draft
      </UiTag>
      <UiTag>{{ level }}</UiTag>
    </div>
  </article>
</template>

<style scoped>
.card {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--gap-stack);
  padding: var(--inset-card);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-card);
}

.body {
  min-width: 0;
}

.tags {
  display: flex;
  gap: var(--gap-inline);
}
</style>
