<script setup lang="ts">
import type { AnyVocab } from '@/vocab/anyVocab.ts'
import { computed } from 'vue'
import GermanSentence from './GermanSentence.vue'
import TranslatedSentence from './TranslatedSentence.vue'

const { vocab, concealed = [] } = defineProps<{ vocab: AnyVocab, concealed?: readonly string[] }>()

const german = computed(() => vocab.status === 'own'
  ? vocab.example && [vocab.example]
  : vocab.example.german)
</script>

<template>
  <TranslatedSentence v-if="german" :english="vocab.status === 'own' ? undefined : vocab.example.english">
    <GermanSentence :german="german" :concealed="concealed" />
  </TranslatedSentence>
</template>
