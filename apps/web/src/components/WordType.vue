<script setup lang="ts">
import type { AnyVocab } from '@/vocab/anyVocab.ts'
import { KIND_ICONS, KIND_LABELS } from '@/vocab/kinds.ts'
import UiIcon from './ui/UiIcon.vue'

const { kind, compact = false } = defineProps<{ kind: AnyVocab['kind'], compact?: boolean }>()
</script>

<template>
  <span
    class="type"
    :class="{ compact }"
    :data-kind="kind"
    :role="compact ? 'img' : undefined"
    :aria-label="compact ? KIND_LABELS[kind] : undefined"
    :title="compact ? KIND_LABELS[kind] : undefined"
  >
    <UiIcon :name="KIND_ICONS[kind]" />
    <template v-if="!compact">
      {{ KIND_LABELS[kind] }}
    </template>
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

.compact {
  padding: var(--gap-inline);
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
