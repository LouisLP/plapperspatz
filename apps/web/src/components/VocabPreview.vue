<script setup lang="ts">
import type { AnyVocab } from '@/vocab/anyVocab.ts'
import { RouterLink } from 'vue-router'
import { spokenVocab } from '@/vocab/spokenVocab.ts'
import EntryTags from './EntryTags.vue'
import SpokenGerman from './SpokenGerman.vue'
import UiHoverCard from './ui/UiHoverCard.vue'
import VocabForms from './VocabForms.vue'
import VocabTerm from './VocabTerm.vue'
import WordType from './WordType.vue'

const { vocab } = defineProps<{ vocab: AnyVocab }>()
</script>

<template>
  <UiHoverCard :inline="Boolean($slots.default)">
    <template #trigger>
      <slot>
        <VocabTerm :vocab="vocab" />
      </slot>
    </template>
    <div class="labels">
      <WordType :kind="vocab.kind" />
      <EntryTags :entry="vocab" />
    </div>
    <div>
      <SpokenGerman :german="spokenVocab(vocab)">
        <VocabTerm :vocab="vocab" />
      </SpokenGerman>
      <VocabForms :vocab="vocab" />
    </div>
    <p>{{ vocab.english }}</p>
    <RouterLink :to="{ name: 'vocab-entry', params: { id: vocab.id } }">
      See full entry
    </RouterLink>
  </UiHoverCard>
</template>

<style scoped>
.labels {
  display: flex;
  flex-wrap: wrap;
  gap: var(--gap-inline);
}
</style>
