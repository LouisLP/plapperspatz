<script setup lang="ts">
import type { Lesson } from '@plapperspatz/content'
import content from 'virtual:content'
import { computed } from 'vue'
import { flagVocabUrl } from '@/flag/flagUrl.ts'
import EntryTags from './EntryTags.vue'
import FlagLink from './FlagLink.vue'
import VocabExample from './VocabExample.vue'
import VocabMeaning from './VocabMeaning.vue'
import VocabTerm from './VocabTerm.vue'
import WordType from './WordType.vue'

const { ids } = defineProps<{ ids: Lesson['vocab'] }>()

const vocab = computed(() => ids.flatMap(id => content.vocab.filter(entry => entry.id === id)))
</script>

<template>
  <ul class="words">
    <li v-for="entry in vocab" :key="entry.id" class="card">
      <div class="body">
        <VocabMeaning :vocab="entry">
          <h3 class="term">
            <VocabTerm :vocab="entry" />
          </h3>
        </VocabMeaning>
        <VocabExample class="example" :vocab="entry" />
      </div>
      <div class="footer">
        <WordType :kind="entry.kind" />
        <EntryTags :entry="entry" />
        <FlagLink class="flag" compact :href="flagVocabUrl(entry)" />
      </div>
    </li>
  </ul>
</template>

<style scoped>
.words {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, var(--width-column)), 1fr));
  gap: var(--gap-stack);
}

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

.term {
  font-size: inherit;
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
  padding-inline-start: var(--inset-card);
}

.flag {
  margin-inline-start: auto;
}
</style>
