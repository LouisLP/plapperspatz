<script setup lang="ts" generic="E extends { readonly id: string, readonly level: Level }">
import type { Level } from '@plapperspatz/core'
import { LEVELS } from '@plapperspatz/core'
import { computed } from 'vue'
import LevelHeading from './LevelHeading.vue'

const { entries } = defineProps<{ entries: readonly E[] }>()

const groups = computed(() => LEVELS
  .map(level => ({
    level,
    entries: entries.filter(entry => entry.level === level),
  }))
  .filter(group => group.entries.length > 0))
</script>

<template>
  <section v-for="group in groups" :key="group.level" class="group">
    <LevelHeading :level="group.level" />
    <ul class="list">
      <li v-for="entry in group.entries" :key="entry.id" class="entry">
        <slot :entry="entry" />
      </li>
    </ul>
  </section>
</template>

<style scoped>
.group {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--gap-stack);
}

.group:not(:last-child) {
  margin-bottom: var(--gap-stack);
}

.list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, var(--width-column)), 1fr));
  gap: var(--gap-stack);
}

.entry {
  display: grid;
}
</style>
