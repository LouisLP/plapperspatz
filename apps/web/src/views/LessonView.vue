<script setup lang="ts">
import type { LessonStep } from '@/lesson/steps.ts'
import content from 'virtual:content'
import { computed, useTemplateRef, watch } from 'vue'
import { RouterLink } from 'vue-router'
import BackLink from '@/components/BackLink.vue'
import EntryCard from '@/components/EntryCard.vue'
import EntryTags from '@/components/EntryTags.vue'
import FlagLink from '@/components/FlagLink.vue'
import LessonDialogue from '@/components/LessonDialogue.vue'
import LessonExercises from '@/components/LessonExercises.vue'
import PageStack from '@/components/PageStack.vue'
import SpokenGerman from '@/components/SpokenGerman.vue'
import UiButton from '@/components/ui/UiButton.vue'
import UiIcon from '@/components/ui/UiIcon.vue'
import VocabForms from '@/components/VocabForms.vue'
import VocabTerm from '@/components/VocabTerm.vue'
import { flagLessonUrl, flagVocabUrl } from '@/flag/flagUrl.ts'
import { LESSON_STEPS, STEP_LABELS } from '@/lesson/steps.ts'
import { spokenVocab } from '@/vocab/spokenVocab.ts'

const { id, step } = defineProps<{ id: string, step: LessonStep }>()

const lesson = computed(() => content.lessons.find(entry => entry.id === id))
const vocab = computed(() => lesson.value?.vocab.flatMap(vocabId => content.vocab.filter(entry => entry.id === vocabId)))
const reference = computed(() => content.references.find(page => page.id === lesson.value?.grammar.reference))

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
    <EntryTags :entry="lesson" />
    <label class="progress">
      Step {{ position + 1 }} of {{ LESSON_STEPS.length }}
      <progress class="bar" :value="position + 1" :max="LESSON_STEPS.length" />
    </label>
    <section class="step">
      <h2 ref="heading" tabindex="-1">
        {{ STEP_LABELS[step] }}
      </h2>
      <p v-if="step === 'situation'">
        {{ lesson.situation }}
      </p>
      <LessonDialogue v-else-if="step === 'dialogue'" :key="lesson.id" :lines="lesson.dialogue" />
      <template v-else-if="step === 'vocab'">
        <EntryCard v-for="entry in vocab" :key="entry.id" :entry="entry">
          <SpokenGerman :german="spokenVocab(entry)">
            <h3><VocabTerm :vocab="entry" /></h3>
          </SpokenGerman>
          <VocabForms :vocab="entry" />
          <p>{{ entry.english }}</p>
          <SpokenGerman class="example" :german="entry.example.german">
            <p lang="de">
              {{ entry.example.german }}
            </p>
          </SpokenGerman>
          <p class="muted">
            {{ entry.example.english }}
          </p>
          <FlagLink :href="flagVocabUrl(entry)" />
        </EntryCard>
      </template>
      <template v-else-if="step === 'grammar'">
        <p>{{ lesson.grammar.explanation }}</p>
        <p v-if="reference">
          Look it up:
          <RouterLink :to="{ name: 'reference-page', params: { id: reference.id }, query: { lesson: lesson.id } }">
            {{ reference.title }}
          </RouterLink>
        </p>
      </template>
      <KeepAlive>
        <LessonExercises v-if="step === 'exercises'" :key="lesson.id" :lesson="lesson" />
      </KeepAlive>
    </section>
    <FlagLink v-if="step !== 'vocab'" :href="flagLessonUrl(lesson, step)" />
    <nav class="actions" aria-label="Lesson steps">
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
  <PageStack
    v-else
    title="Lesson not found"
    intro="There is no lesson at this address. The link may be incomplete or out of date."
  >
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

.muted,
.progress {
  color: var(--color-text-muted);
}

.progress {
  font-size: var(--text-small);
  font-weight: 700;
}

.bar {
  display: block;
  width: 100%;
  accent-color: var(--color-accent);
}

.example {
  margin-top: var(--gap-inline);
}

.actions {
  display: flex;
  gap: var(--gap-inline);
}

.next {
  margin-inline-start: auto;
}
</style>
