<script setup lang="ts">
import type { AnyVocab } from '@/vocab/anyVocab.ts'

const { vocab } = defineProps<{ vocab: AnyVocab }>()
</script>

<template>
  <p v-if="vocab.kind === 'noun' && !vocab.plural" class="forms">
    no plural
  </p>
  <p v-else-if="vocab.kind === 'noun'" class="forms" lang="de">
    die {{ vocab.plural }}
  </p>
  <p v-else-if="vocab.kind === 'verb'" class="forms" lang="de">
    {{ vocab.perfect }}
  </p>
</template>

<style scoped>
.forms {
  color: var(--color-text-muted);
}
</style>
