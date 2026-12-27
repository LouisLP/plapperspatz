<script setup lang="ts">
import type { Status } from '@plapperspatz/content'
import type { Level } from '@plapperspatz/core'
import EntryTags from './EntryTags.vue'

const { level, status } = defineProps<{ level: Level, status: Status }>()
</script>

<template>
  <article class="card">
    <div class="body">
      <slot />
    </div>
    <EntryTags :level="level" :status="status" />
  </article>
</template>

<style scoped>
.card {
  position: relative;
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
</style>
