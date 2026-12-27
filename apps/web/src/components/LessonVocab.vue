<script setup lang="ts">
import type { Lesson } from '@plapperspatz/content'
import content from 'virtual:content'
import { computed } from 'vue'
import VocabCard from './VocabCard.vue'
import VocabTerm from './VocabTerm.vue'

const { ids } = defineProps<{ ids: Lesson['vocab'] }>()

const vocab = computed(() => ids.flatMap(id => content.vocab.filter(entry => entry.id === id)))
</script>

<template>
  <ul class="words">
    <li v-for="entry in vocab" :key="entry.id" class="word">
      <VocabCard :vocab="entry">
        <h3 class="term">
          <VocabTerm :vocab="entry" />
        </h3>
      </VocabCard>
    </li>
  </ul>
</template>

<style scoped>
.words {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, var(--width-column)), 1fr));
  gap: var(--gap-stack);
}

.word {
  display: grid;
}

.term {
  font-size: inherit;
}
</style>
