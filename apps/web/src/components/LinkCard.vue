<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router'
import type { IconName } from './ui/icons.ts'
import { RouterLink } from 'vue-router'
import UiIcon from './ui/UiIcon.vue'

const { icon, to, summary } = defineProps<{ icon: IconName, to: RouteLocationRaw, summary: string }>()
</script>

<template>
  <div class="card">
    <UiIcon class="icon" :name="icon" />
    <div>
      <RouterLink class="link" :to="to">
        <slot />
      </RouterLink>
      <p class="summary">
        {{ summary }}
      </p>
    </div>
    <UiIcon class="icon" name="arrow-right" />
  </div>
</template>

<style scoped>
.card {
  position: relative;
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: center;
  gap: var(--gap-stack);
  padding: var(--inset-card);
  background: var(--color-surface-muted);
  border-radius: var(--radius-card);
}

.icon {
  color: var(--color-accent-text);
}

.link {
  font-weight: 700;
}

.link::after {
  position: absolute;
  inset: 0;
  content: '';
}

.summary {
  color: var(--color-text-muted);
}
</style>
