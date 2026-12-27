<script setup lang="ts">
import type { AnyVocab } from '@/vocab/anyVocab.ts'

const { vocab } = defineProps<{ vocab: AnyVocab }>()
</script>

<template>
  <p v-if="vocab.kind === 'noun' && !vocab.plural" class="forms">
    No plural
  </p>
  <p v-else-if="vocab.kind === 'noun'" class="forms">
    Plural <span class="form" lang="de">die {{ vocab.plural }}</span>
  </p>
  <p v-else-if="vocab.kind === 'verb'" class="forms">
    Perfect <span class="form" lang="de">{{ vocab.perfect }}</span>
  </p>
</template>

<style scoped>
.forms {
  color: var(--color-text-muted);
}

.form {
  color: var(--color-text);
}
</style>
