<script setup lang="ts">
import type { AnyVocab } from '@/vocab/anyVocab.ts'
import UiIcon from './ui/UiIcon.vue'
import UiTooltip from './ui/UiTooltip.vue'

const { status } = defineProps<{ status: AnyVocab['status'] }>()
</script>

<template>
  <span v-if="status === 'draft'" class="note">
    <UiTooltip text="Checked by AI, not by a person">
      <UiIcon name="robot" />
    </UiTooltip>
  </span>
</template>

<style scoped>
.note {
  display: inline-flex;
  margin: calc((var(--icon-size) - var(--control-height)) / 2);
  opacity: 0.25;
}

.note:hover,
.note:focus-within {
  opacity: 1;
}
</style>
