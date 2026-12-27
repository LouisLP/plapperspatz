<script setup lang="ts">
import type { LessonStep } from '@/lesson/steps.ts'
import { RouterLink } from 'vue-router'
import { LESSON_STEPS, STEP_ICONS, STEP_LABELS } from '@/lesson/steps.ts'
import UiIcon from './ui/UiIcon.vue'

const { id, step } = defineProps<{ id: string, step: LessonStep }>()
</script>

<template>
  <nav aria-label="Lesson steps">
    <ol class="steps">
      <li v-for="entry in LESSON_STEPS" :key="entry" class="step">
        <RouterLink
          class="link"
          :to="{ name: 'lesson-step', params: { id, step: entry } }"
          :aria-current="entry === step ? 'step' : undefined"
        >
          <span class="dot"><UiIcon :name="STEP_ICONS[entry]" /></span>
          {{ STEP_LABELS[entry] }}
        </RouterLink>
      </li>
    </ol>
  </nav>
</template>

<style scoped>
.steps {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
}

.step {
  position: relative;
}

.step:not(:first-child)::before {
  position: absolute;
  top: calc(var(--control-height) / 2);
  inset-inline: calc(-50% + var(--control-height) / 2) calc(50% + var(--control-height) / 2);
  border-top: 2px solid var(--color-border);
  content: '';
}

.link {
  display: grid;
  justify-items: center;
  color: var(--color-text-muted);
  font-size: var(--text-small);
  text-decoration: none;
}

.dot {
  display: grid;
  place-items: center;
  width: var(--control-height);
  height: var(--control-height);
  background: var(--color-surface);
  border: 2px solid var(--color-border);
  border-radius: var(--radius-control);
}

.link:hover {
  color: var(--color-text);
}

.link[aria-current] {
  color: var(--color-text);
  font-weight: 700;
}

.link[aria-current] .dot {
  background: var(--color-accent);
  border-color: var(--color-accent);
  color: var(--color-on-accent);
}
</style>
