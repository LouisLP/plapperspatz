<script setup lang="ts">
import { RouterLink } from 'vue-router'
import UiIcon from '@/components/ui/UiIcon.vue'

const links = [
  { name: 'today', label: 'Today', icon: 'house' },
  { name: 'lessons', label: 'Lessons', icon: 'graduation-cap' },
  { name: 'vocab', label: 'Vocab', icon: 'cards' },
  { name: 'reference', label: 'Reference', icon: 'book-open' },
] as const
</script>

<template>
  <nav class="nav" aria-label="Main">
    <ul class="list">
      <li v-for="{ name, label, icon } in links" :key="name">
        <RouterLink class="link" :to="{ name }">
          <UiIcon :name="icon" />
          {{ label }}
        </RouterLink>
      </li>
    </ul>
  </nav>
</template>

<style scoped>
.nav {
  position: sticky;
  bottom: 0;
  padding-bottom: env(safe-area-inset-bottom);
  background: var(--color-surface);
  border-top: 1px solid var(--color-border);
}

.list {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: var(--gap-inline);
  max-width: var(--width-content);
  margin-inline: auto;
  padding: var(--gap-inline);
}

.link {
  display: grid;
  place-items: center;
  min-height: var(--control-height);
  padding-block: var(--inset-group);
  border-radius: var(--radius-control);
  color: var(--color-text-muted);
  font-size: var(--text-small);
  font-weight: 700;
  text-decoration: none;
}

.link:hover {
  background: var(--color-surface-muted);
}

.link[aria-current='page'] {
  background: var(--color-accent);
  color: var(--color-on-accent);
}
</style>
