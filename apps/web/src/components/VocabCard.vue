<script setup lang="ts">
import type { AnyVocab } from '@/vocab/anyVocab.ts'
import VocabExample from './VocabExample.vue'
import VocabFooter from './VocabFooter.vue'
import VocabMeaning from './VocabMeaning.vue'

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
    <VocabFooter :vocab="vocab">
      <slot name="note" />
    </VocabFooter>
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
</style>
