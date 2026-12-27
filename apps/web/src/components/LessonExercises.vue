<script setup lang="ts">
import type { Lesson } from '@plapperspatz/content'
import { ref } from 'vue'
import { RouterLink } from 'vue-router'
import { addFinishedLesson, readFinishedLessons } from '@/storage.ts'
import { useSync } from '@/sync/useSync.ts'
import LessonExercise from './LessonExercise.vue'
import StorageProblem from './StorageProblem.vue'
import UiButton from './ui/UiButton.vue'

const { lesson } = defineProps<{ lesson: Lesson }>()

const { requestSync } = useSync()

const status = ref<'loading' | 'open' | 'saving' | 'finished' | 'failed'>('loading')
const tried = ref(new Set<number>())

async function load(): Promise<void> {
  try {
    const finished = await readFinishedLessons()
    status.value = finished.some(({ lessonId }) => lessonId === lesson.id)
      ? 'finished'
      : 'open'
  }
  catch {
    status.value = 'failed'
  }
}

async function finish(): Promise<void> {
  if (status.value !== 'open')
    return

  status.value = 'saving'
  try {
    await addFinishedLesson({
      id: crypto.randomUUID(),
      lessonId: lesson.id,
      finishedAt: new Date().toISOString(),
    })
    status.value = 'finished'
    requestSync()
  }
  catch {
    status.value = 'failed'
  }
}

void load()
</script>

<template>
  <ol class="exercises">
    <li v-for="(exercise, index) in lesson.exercises" :key="index">
      <LessonExercise :exercise="exercise" @checked="tried.add(index)" />
    </li>
  </ol>
  <StorageProblem v-if="status === 'failed'" />
  <div role="status">
    <p v-if="status === 'finished'">
      <strong>Lesson finished.</strong> Its vocab comes first among your new cards.
    </p>
    <p v-else-if="status === 'open' && tried.size < lesson.exercises.length">
      Try every exercise to finish the lesson. Mistakes are fine.
    </p>
  </div>
  <div>
    <UiButton v-if="status === 'finished'" as-child>
      <RouterLink :to="{ name: 'today' }">
        Go to Today
      </RouterLink>
    </UiButton>
    <UiButton v-else-if="status === 'open' && tried.size === lesson.exercises.length" @click="finish">
      Finish lesson
    </UiButton>
  </div>
</template>

<style scoped>
.exercises {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--gap-stack);
}
</style>
