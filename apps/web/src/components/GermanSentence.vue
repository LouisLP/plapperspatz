<script setup lang="ts">
import type { German } from '@plapperspatz/content'
import { plainText } from '@plapperspatz/content'
import content from 'virtual:content'
import { computed } from 'vue'
import SpokenGerman from './SpokenGerman.vue'
import VocabPreview from './VocabPreview.vue'

const { german, concealed = [] } = defineProps<{ german: German, concealed?: readonly string[] }>()

const parts = computed(() => german.map(part => typeof part === 'string'
  ? { text: part, vocab: undefined }
  : {
      text: part.text,
      vocab: concealed.includes(part.vocab)
        ? undefined
        : content.vocab.find(({ id }) => id === part.vocab),
    }))
</script>

<template>
  <SpokenGerman :german="plainText(german)">
    <p lang="de">
      <template v-for="({ text, vocab }, index) in parts" :key="index">
        <VocabPreview v-if="vocab" :vocab="vocab">
          {{ text }}
        </VocabPreview>
        <template v-else>
          {{ text }}
        </template>
      </template>
    </p>
  </SpokenGerman>
</template>
