<script setup lang="ts">
import type { Lesson } from '@plapperspatz/content'
import SparrowImage from './SparrowImage.vue'

const { lesson } = defineProps<{ lesson: Lesson }>()
</script>

<template>
  <div class="scene">
    <SparrowImage pose="logo" :size="96" />
    <p class="situation">
      {{ lesson.situation }}
    </p>
  </div>
</template>

<style scoped>
.scene {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  align-items: center;
  gap: var(--gap-stack);
  padding: var(--inset-card);
  background: color-mix(in oklab, var(--color-accent) 14%, var(--color-surface));
  border-radius: var(--radius-card);
}

.situation {
  font-size: var(--text-heading);
  line-height: 1.35;
}
</style>
