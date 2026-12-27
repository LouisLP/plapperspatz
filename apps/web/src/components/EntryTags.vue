<script setup lang="ts">
import type { Status } from '@plapperspatz/content'
import type { Level } from '@plapperspatz/core'
import UiTag from './ui/UiTag.vue'

const { level, status } = defineProps<{ level: Level, status: Status }>()
</script>

<template>
  <div class="tags">
    <UiTag v-if="status === 'draft'" title="Not reviewed yet, so it may contain mistakes">
      Draft
    </UiTag>
    <UiTag>{{ level }}</UiTag>
  </div>
</template>

<style scoped>
.tags {
  display: flex;
  gap: var(--gap-inline);
}
</style>
