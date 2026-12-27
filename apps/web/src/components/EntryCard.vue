<script setup lang="ts">
import type { TaggedEntry } from '@/vocab/anyVocab.ts'
import EntryTags from './EntryTags.vue'

const { entry } = defineProps<{ entry?: TaggedEntry }>()
</script>

<template>
  <article class="card">
    <div class="body">
      <slot />
    </div>
    <EntryTags v-if="entry" :entry="entry" />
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
