<script setup lang="ts">
import type { Vocab } from '@plapperspatz/content'

const { vocab } = defineProps<{ vocab: Vocab }>()
</script>

<template>
  <span lang="de" class="term">
    <span v-if="vocab.kind === 'noun'" class="article" :data-gender="vocab.gender">{{ vocab.gender }}&nbsp;</span>{{ vocab.german }}
  </span>
</template>

<style scoped>
.term {
  font-weight: 800;
  hyphens: auto;
  overflow-wrap: anywhere;
}

.article[data-gender='der'] {
  color: var(--color-der);
}

.article[data-gender='die'] {
  color: var(--color-die);
}

.article[data-gender='das'] {
  color: var(--color-das);
}
</style>
