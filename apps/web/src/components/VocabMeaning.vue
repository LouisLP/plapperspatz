<script setup lang="ts">
import type { AnyVocab } from '@/vocab/anyVocab.ts'
import { spokenVocab } from '@/vocab/spokenVocab.ts'
import LanguageFlag from './LanguageFlag.vue'
import SpokenGerman from './SpokenGerman.vue'
import VocabForms from './VocabForms.vue'
import VocabTerm from './VocabTerm.vue'

const { vocab } = defineProps<{ vocab: AnyVocab }>()
</script>

<template>
  <div class="meaning">
    <LanguageFlag class="flag" language="german" />
    <div>
      <SpokenGerman class="german" :german="spokenVocab(vocab)">
        <slot>
          <VocabTerm :vocab="vocab" />
        </slot>
      </SpokenGerman>
      <VocabForms :vocab="vocab" />
    </div>
    <LanguageFlag class="flag" language="english" />
    <p>{{ vocab.english }}</p>
  </div>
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
</style>
