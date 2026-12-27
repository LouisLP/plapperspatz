<script setup lang="ts">
import type { AnyVocab } from '@/vocab/anyVocab.ts'
import { flagVocabUrl } from '@/flag/flagUrl.ts'
import EntryTags from './EntryTags.vue'
import FlagLink from './FlagLink.vue'
import WordType from './WordType.vue'

const { vocab } = defineProps<{ vocab: AnyVocab }>()
</script>

<template>
  <div class="footer">
    <WordType :kind="vocab.kind" />
    <EntryTags :entry="vocab">
      <slot />
    </EntryTags>
    <FlagLink v-if="vocab.status !== 'own'" class="flag" compact :href="flagVocabUrl(vocab)" />
  </div>
</template>

<style scoped>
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
