<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router'
import { RouterLink } from 'vue-router'

const { to } = defineProps<{ to: RouteLocationRaw }>()
</script>

<template>
  <article class="card">
    <h3>
      <RouterLink class="link" :to="to">
        <slot name="title" />
      </RouterLink>
    </h3>
    <slot />
  </article>
</template>

<style scoped>
.card {
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  align-content: start;
  gap: var(--gap-inline);
  padding: var(--inset-card);
  overflow: clip;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-card);
  line-height: 1.25;
}

.card:hover {
  background: var(--color-surface-muted);
}

.link {
  color: var(--color-text);
  text-decoration: none;
}

.link::after {
  position: absolute;
  inset: 0;
  z-index: 1;
  border-radius: var(--radius-card);
  content: '';
}

.link:focus-visible {
  outline: none;
}

.link:focus-visible::after {
  outline: 3px solid var(--color-focus);
  outline-offset: -3px;
}
</style>
