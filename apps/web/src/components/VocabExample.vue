<script setup lang="ts">
import type { AnyVocab } from '@/vocab/anyVocab.ts'
import { computed } from 'vue'
import SpokenGerman from './SpokenGerman.vue'

const { vocab } = defineProps<{ vocab: AnyVocab }>()

const german = computed(() => vocab.status === 'own'
  ? vocab.example
  : vocab.example.german)
</script>

<template>
  <div v-if="german">
    <SpokenGerman :german="german">
      <p lang="de">
        {{ german }}
      </p>
    </SpokenGerman>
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
