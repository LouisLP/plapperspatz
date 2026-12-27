<script setup lang="ts">
import type { AnyVocab } from '@/vocab/anyVocab.ts'
import { RouterLink } from 'vue-router'
import EntryTags from './EntryTags.vue'
import UiHoverCard from './ui/UiHoverCard.vue'
import UiIcon from './ui/UiIcon.vue'
import VerbForms from './VerbForms.vue'
import VocabMeaning from './VocabMeaning.vue'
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
    <VocabMeaning :vocab="vocab" />
    <VerbForms v-if="vocab.kind === 'verb'" class="present" :present="vocab.present" />
    <template #footer>
      <div class="labels">
        <WordType :kind="vocab.kind" />
        <EntryTags :entry="vocab" />
      </div>
      <RouterLink class="more" :to="{ name: 'vocab-entry', params: { id: vocab.id } }">
        Full entry
        <UiIcon name="arrow-right" />
      </RouterLink>
    </template>
  </UiHoverCard>
</template>

<style scoped>
.present {
  width: 100%;
  padding-top: var(--gap-inline);
  border-top: 1px solid var(--color-border);
  font-size: var(--text-small);
}

.labels {
  display: flex;
  flex-wrap: wrap;
  gap: var(--gap-inline);
}

.more {
  display: inline-flex;
  align-items: center;
  gap: var(--gap-inline);
  font-size: var(--text-small);
  white-space: nowrap;
}
</style>
