<script setup lang="ts">
import type { AnyVocab } from '@/vocab/anyVocab.ts'
import { RouterLink } from 'vue-router'
import EntryTags from './EntryTags.vue'
import VocabTerm from './VocabTerm.vue'
import WordType from './WordType.vue'

const { vocab } = defineProps<{ vocab: readonly AnyVocab[] }>()
</script>

<template>
  <ul class="list">
    <li v-for="entry in vocab" :key="entry.id" class="entry">
      <WordType compact :kind="entry.kind" />
      <div>
        <RouterLink class="link" :to="{ name: 'vocab-entry', params: { id: entry.id }, query: $route.query }">
          <VocabTerm :vocab="entry" />
        </RouterLink>
        <p class="english">
          {{ entry.english }}
        </p>
      </div>
      <EntryTags v-if="entry.status !== 'own'" hide-level :entry="entry" />
    </li>
  </ul>
</template>

<style scoped>
.list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, var(--width-column)), 1fr));
  gap: var(--gap-inline);
}

.entry {
  position: relative;
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: center;
  gap: var(--gap-inline);
  padding: var(--inset-row);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-card);
}

.entry:hover {
  background: var(--color-surface-muted);
}

.link {
  color: var(--color-text);
  text-decoration: none;
}

.link::after {
  position: absolute;
  inset: 0;
  border-radius: var(--radius-card);
  content: '';
}

.link:focus-visible {
  outline: none;
}

.link:focus-visible::after {
  outline: 3px solid var(--color-focus);
  outline-offset: 2px;
}

.english {
  color: var(--color-text-muted);
  line-height: 1.25;
}
</style>
