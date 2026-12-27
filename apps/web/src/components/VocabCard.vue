<script setup lang="ts">
import type { AnyVocab } from '@/vocab/anyVocab.ts'
import { flagVocabUrl } from '@/flag/flagUrl.ts'
import EntryTags from './EntryTags.vue'
import FlagLink from './FlagLink.vue'
import VocabExample from './VocabExample.vue'
import VocabMeaning from './VocabMeaning.vue'
import WordType from './WordType.vue'

const { vocab } = defineProps<{ vocab: AnyVocab }>()
</script>

<template>
  <article class="card">
    <div class="body">
      <VocabMeaning :vocab="vocab">
        <slot />
      </VocabMeaning>
      <VocabExample v-if="vocab.example" class="example" :vocab="vocab" />
    </div>
    <div class="footer">
      <WordType :kind="vocab.kind" />
      <EntryTags :entry="vocab" />
      <FlagLink v-if="vocab.status !== 'own'" class="flag" compact :href="flagVocabUrl(vocab)" />
    </div>
  </article>
</template>

<style scoped>
.card {
  display: grid;
  grid-template-rows: 1fr auto;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-card);
}

.body {
  display: grid;
  align-content: start;
  gap: var(--gap-stack);
  padding: var(--inset-card);
}

.example {
  padding-top: var(--gap-stack);
  border-top: 1px solid var(--color-border);
  overflow-wrap: anywhere;
}

.footer {
  display: flex;
  align-items: center;
  gap: var(--gap-inline);
  min-height: var(--control-height);
  padding-inline-start: var(--inset-card);
}

.flag {
  margin-inline-start: auto;
}
</style>
