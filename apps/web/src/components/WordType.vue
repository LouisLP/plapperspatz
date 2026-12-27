<script setup lang="ts">
import type { AnyVocab } from '@/vocab/anyVocab.ts'
import { KIND_ICONS, KIND_LABELS } from '@/vocab/kinds.ts'
import UiIcon from './ui/UiIcon.vue'

const { kind } = defineProps<{ kind: AnyVocab['kind'] }>()
</script>

<template>
  <span class="type" :data-kind="kind">
    <UiIcon :name="KIND_ICONS[kind]" />
    {{ KIND_LABELS[kind] }}
  </span>
</template>

<style scoped>
.type {
  display: inline-flex;
  align-items: center;
  gap: var(--gap-inline);
  padding-inline: var(--gap-inline);
  background: color-mix(in oklab, currentcolor 12%, var(--color-surface));
  border-radius: var(--radius-control);
  font-size: var(--text-small);
  font-weight: 700;
}

.type[data-kind='noun'] {
  color: var(--color-noun);
}

.type[data-kind='verb'] {
  color: var(--color-verb);
}

.type[data-kind='adjective'] {
  color: var(--color-adjective);
}

.type[data-kind='adverb'] {
  color: var(--color-adverb);
}

.type[data-kind='connector'] {
  color: var(--color-connector);
}

.type[data-kind='phrase'] {
  color: var(--color-phrase);
}

.type[data-kind='other'] {
  color: var(--color-other);
}
</style>
