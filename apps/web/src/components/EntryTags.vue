<script setup lang="ts">
import type { TaggedEntry } from '@/vocab/anyVocab.ts'
import UiTag from './ui/UiTag.vue'

const { entry, hideLevel = false } = defineProps<{ entry: TaggedEntry, hideLevel?: boolean }>()
</script>

<template>
  <div class="tags">
    <UiTag v-if="entry.status === 'own'" title="You added this, and only you can see it">
      Yours
    </UiTag>
    <template v-else>
      <UiTag v-if="entry.status === 'draft'" title="Not reviewed yet, so it may contain mistakes">
        Draft
      </UiTag>
      <UiTag v-if="!hideLevel">
        {{ entry.level }}
      </UiTag>
    </template>
  </div>
</template>

<style scoped>
.tags {
  display: flex;
  gap: var(--gap-inline);
}
</style>
