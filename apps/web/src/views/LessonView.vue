<script setup lang="ts">
import type { LessonStep } from '@/lesson/steps.ts'
import content from 'virtual:content'
import { computed, useTemplateRef, watch } from 'vue'
import { RouterLink } from 'vue-router'
import BackLink from '@/components/BackLink.vue'
import DraftNote from '@/components/DraftNote.vue'
import EntryTags from '@/components/EntryTags.vue'
import FlagLink from '@/components/FlagLink.vue'
import LessonDialogue from '@/components/LessonDialogue.vue'
import LessonExercises from '@/components/LessonExercises.vue'
import LessonGrammar from '@/components/LessonGrammar.vue'
import LessonSituation from '@/components/LessonSituation.vue'
import LessonSteps from '@/components/LessonSteps.vue'
import LessonVocab from '@/components/LessonVocab.vue'
import PageStack from '@/components/PageStack.vue'
import UiButton from '@/components/ui/UiButton.vue'
import UiIcon from '@/components/ui/UiIcon.vue'
import { flagLessonUrl } from '@/flag/flagUrl.ts'
import { LESSON_STEPS, STEP_LABELS } from '@/lesson/steps.ts'

const { id, step } = defineProps<{ id: string, step: LessonStep }>()

const lesson = computed(() => content.lessons.find(entry => entry.id === id))

const position = computed(() => LESSON_STEPS.indexOf(step))
const previous = computed(() => LESSON_STEPS[position.value - 1])
const next = computed(() => LESSON_STEPS[position.value + 1])

const heading = useTemplateRef('heading')

watch(() => step, () => heading.value?.focus({ preventScroll: true }), { flush: 'post' })
</script>

<template>
  <article v-if="lesson" class="lesson">
    <BackLink :to="{ name: 'lessons' }">
      All lessons
    </BackLink>
    <header>
      <h1 lang="de">
        {{ lesson.title.german }}
      </h1>
      <p class="muted">
        {{ lesson.title.english }}
      </p>
    </header>
    <EntryTags :entry="lesson">
      <DraftNote :status="lesson.status" />
    </EntryTags>
    <LessonSteps :id="id" :step="step" />
    <section class="step">
      <h2 ref="heading" tabindex="-1">
        {{ STEP_LABELS[step] }}
      </h2>
      <LessonSituation v-if="step === 'situation'" :lesson="lesson" />
      <LessonDialogue v-else-if="step === 'dialogue'" :key="lesson.id" :lines="lesson.dialogue" />
      <LessonVocab v-else-if="step === 'vocab'" :ids="lesson.vocab" />
      <LessonGrammar v-else-if="step === 'grammar'" :lesson="lesson" />
      <KeepAlive>
        <LessonExercises v-if="step === 'exercises'" :key="lesson.id" :lesson="lesson" />
      </KeepAlive>
    </section>
    <FlagLink v-if="step !== 'vocab'" :href="flagLessonUrl(lesson, step)" />
    <nav class="actions" aria-label="Previous and next step">
      <UiButton v-if="previous" as-child variant="quiet">
        <RouterLink :to="{ name: 'lesson-step', params: { id, step: previous } }">
          <UiIcon name="arrow-left" />
          Back
        </RouterLink>
      </UiButton>
      <UiButton v-if="next" as-child class="next">
        <RouterLink :to="{ name: 'lesson-step', params: { id, step: next } }">
          Next: {{ STEP_LABELS[next] }}
          <UiIcon name="arrow-right" />
        </RouterLink>
      </UiButton>
    </nav>
  </article>
  <PageStack v-else title="Lesson not found">
    <div>
      <UiButton as-child>
        <RouterLink :to="{ name: 'lessons' }">
          See all lessons
        </RouterLink>
      </UiButton>
    </div>
  </PageStack>
</template>

<style scoped>
.lesson,
.step {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--gap-stack);
}

.muted {
  color: var(--color-text-muted);
}

.actions {
  display: flex;
  gap: var(--gap-inline);
}

.next {
  margin-inline-start: auto;
}
</style>
