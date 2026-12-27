<script setup lang="ts">
import type { AnyVocab } from '@/vocab/anyVocab.ts'
import { RouterLink } from 'vue-router'
import { spokenVocab } from '@/vocab/spokenVocab.ts'
import EntryTags from './EntryTags.vue'
import LanguageFlag from './LanguageFlag.vue'
import SpokenGerman from './SpokenGerman.vue'
import UiHoverCard from './ui/UiHoverCard.vue'
import UiIcon from './ui/UiIcon.vue'
import VerbForms from './VerbForms.vue'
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
    <div class="meaning">
      <LanguageFlag class="flag" language="german" />
      <div>
        <SpokenGerman class="german" :german="spokenVocab(vocab)">
          <VocabTerm :vocab="vocab" />
        </SpokenGerman>
        <VocabForms :vocab="vocab" />
      </div>
      <LanguageFlag class="flag" language="english" />
      <p>{{ vocab.english }}</p>
    </div>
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
.meaning {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  gap: var(--gap-inline);
}

.flag {
  margin-top: calc((1lh - var(--flag-width) / 1.5) / 2);
}

.german {
  font-size: var(--text-heading);
  line-height: 1.2;
}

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
