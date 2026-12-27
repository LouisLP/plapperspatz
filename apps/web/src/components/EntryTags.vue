<script setup lang="ts">
import type { TaggedEntry } from '@/vocab/anyVocab.ts'
import UiTag from './ui/UiTag.vue'

const { entry } = defineProps<{ entry: TaggedEntry }>()
</script>

<template>
  <div class="tags">
    <UiTag v-if="entry.status === 'own'" title="You added this, and only you can see it">
      Yours
    </UiTag>
    <UiTag v-else>
      {{ entry.level }}
    </UiTag>
    <slot />
  </div>
</template>

<style scoped>
.tags {
  display: flex;
  align-items: center;
  gap: var(--gap-inline);
}
</style>
