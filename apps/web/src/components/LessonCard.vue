<script setup lang="ts">
import type { Lesson } from '@plapperspatz/content'
import OverviewCard from './OverviewCard.vue'
import UiIcon from './ui/UiIcon.vue'

const { lesson, finished = false } = defineProps<{ lesson: Lesson, finished?: boolean }>()
</script>

<template>
  <OverviewCard class="lesson" :to="{ name: 'lesson', params: { id: lesson.id } }">
    <template #title>
      <span lang="de">{{ lesson.title.german }}</span>
    </template>
    <p class="english">
      {{ lesson.title.english }}
    </p>
    <p v-if="finished" class="finished">
      <UiIcon name="check-circle" />
      Finished
    </p>
    <UiIcon class="picture" :name="lesson.icon" />
  </OverviewCard>
</template>

<style scoped>
.lesson {
  align-content: center;
  min-height: var(--icon-size-backdrop);
  padding-inline-start: calc(var(--icon-size-backdrop) * 0.75 + var(--gap-stack));
}

.english {
  color: var(--color-text-muted);
}

.finished {
  display: flex;
  align-items: center;
  gap: var(--gap-text);
  color: var(--color-right);
  font-size: var(--text-small);
  font-weight: 700;
}

.picture {
  --icon-size: var(--icon-size-backdrop);

  position: absolute;
  inset-block: 0;
  inset-inline-start: calc(var(--icon-size) * -0.25);
  margin-block: auto;
  color: var(--color-accent-text);
  opacity: 0.35;
}
</style>
