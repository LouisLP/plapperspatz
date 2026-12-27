<script setup lang="ts">
import UiIcon from './ui/UiIcon.vue'

const { href, compact = false } = defineProps<{ href: string, compact?: boolean }>()
</script>

<template>
  <a
    class="flag"
    :class="{ compact }"
    :href="href"
    target="_blank"
    rel="noopener noreferrer"
    :aria-label="compact ? 'Flag a mistake on GitHub' : undefined"
    :title="compact ? 'Flag a mistake on GitHub (opens in a new tab)' : 'Opens in a new tab'"
  >
    <UiIcon name="flag" />
    <template v-if="!compact">
      Flag a mistake on GitHub
    </template>
  </a>
</template>

<style scoped>
.flag {
  display: inline-flex;
  align-items: center;
  justify-self: start;
  gap: var(--gap-inline);
  min-height: var(--control-height);
  color: var(--color-text-muted);
  font-size: var(--text-small);
}

.compact {
  justify-content: center;
  min-width: var(--control-height);
}

.flag:hover {
  color: var(--color-text);
}
</style>
