<script setup lang="ts">
import type { PrimitiveProps } from 'reka-ui'
import { Primitive } from 'reka-ui'

const { as = 'button', asChild = false, variant = 'primary' } = defineProps<PrimitiveProps & {
  variant?: 'primary' | 'quiet'
}>()
</script>

<template>
  <Primitive
    class="button"
    :as="as"
    :as-child="asChild"
    :data-variant="variant"
    :type="as === 'button' && !asChild ? 'button' : undefined"
  >
    <slot />
  </Primitive>
</template>

<style scoped>
.button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--gap-inline);
  min-height: var(--control-height);
  padding: var(--inset-control);
  border-radius: var(--radius-control);
  font-weight: 700;
  text-decoration: none;
  transition: background-color 150ms;
}

.button[data-variant='primary'] {
  background: var(--color-accent);
  color: var(--color-on-accent);
}

.button[data-variant='quiet'] {
  background: var(--color-surface-muted);
  color: var(--color-text);
}

.button:hover {
  background: color-mix(in oklab, var(--color-accent), var(--color-surface) 25%);
  color: var(--color-on-accent);
}

.button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
</style>
