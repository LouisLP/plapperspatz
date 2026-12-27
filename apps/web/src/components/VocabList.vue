<script setup lang="ts">
import type { AnyVocab } from '@/vocab/anyVocab.ts'
import { RouterLink } from 'vue-router'
import VocabTerm from './VocabTerm.vue'
import WordType from './WordType.vue'

const { vocab } = defineProps<{ vocab: readonly AnyVocab[] }>()
</script>

<template>
  <ul class="list">
    <li v-for="entry in vocab" :key="entry.id" class="entry">
      <RouterLink class="link" :to="{ name: 'vocab-entry', params: { id: entry.id }, query: $route.query }">
        <VocabTerm :vocab="entry" />
      </RouterLink>
      <p class="english">
        {{ entry.english }}
      </p>
      <WordType class="type" compact :kind="entry.kind" />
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
  grid-template-columns: minmax(0, 1fr);
  align-content: center;
  gap: var(--gap-text);
  padding: var(--inset-row);
  padding-inline-start: calc(var(--icon-size-backdrop) * 0.65 + var(--gap-inline));
  overflow: clip;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-card);
  line-height: 1.15;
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
  z-index: 1;
  border-radius: var(--radius-card);
  content: '';
}

.link:focus-visible {
  outline: none;
}

.link:focus-visible::after {
  outline: 3px solid var(--color-focus);
  outline-offset: -3px;
}

.english {
  color: var(--color-text-muted);
}

.type {
  --icon-size: var(--icon-size-backdrop);

  position: absolute;
  inset-block: 0;
  inset-inline-start: calc(var(--icon-size) * -0.35);
  opacity: 0.25;
}
</style>
