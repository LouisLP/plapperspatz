<script setup lang="ts">
import type { AnyVocab } from '@/vocab/anyVocab.ts'
import { computed } from 'vue'
import GermanSentence from './GermanSentence.vue'

const { vocab, concealed = [] } = defineProps<{ vocab: AnyVocab, concealed?: readonly string[] }>()

const german = computed(() => vocab.status === 'own'
  ? vocab.example && [vocab.example]
  : vocab.example.german)
</script>

<template>
  <div v-if="german">
    <GermanSentence :german="german" :concealed="concealed" />
    <p v-if="vocab.status !== 'own'" class="translation">
      {{ vocab.example.english }}
    </p>
  </div>
</template>

<style scoped>
.translation {
  color: var(--color-text-muted);
}
</style>
