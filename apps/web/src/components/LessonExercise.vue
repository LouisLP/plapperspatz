<script setup lang="ts">
import type { Exercise } from '@plapperspatz/content'
import type { AnswerCheck } from '@plapperspatz/core'
import { checkAnswer } from '@plapperspatz/core'
import { computed, shallowRef, useId, useTemplateRef, watch } from 'vue'
import GermanField from './GermanField.vue'
import SparrowImage from './SparrowImage.vue'
import SpokenGerman from './SpokenGerman.vue'
import UiButton from './ui/UiButton.vue'
import UiIcon from './ui/UiIcon.vue'

const { exercise } = defineProps<{ exercise: Exercise }>()
const emit = defineEmits<{ checked: [] }>()

const id = useId()
const typed = shallowRef('')
const result = shallowRef<AnswerCheck>()
const field = useTemplateRef('field')

const expected = computed(() => exercise.kind === 'build'
  ? exercise.german
  : exercise.answer)

const solution = computed(() => exercise.kind === 'build'
  ? exercise.german
  : exercise.sentence.replace('___', () => exercise.answer))

watch(typed, () => result.value = undefined, { flush: 'sync' })

function check(): void {
  if (typed.value.trim() === '')
    return field.value?.focus()

  result.value = checkAnswer(expected.value, typed.value)
  emit('checked')
}

function retry(): void {
  typed.value = ''
  field.value?.focus()
}
</script>

<template>
  <form class="exercise" @submit.prevent="check">
    <label :for="id">
      <template v-if="exercise.kind === 'build'">
        <span class="task">Say it in German</span>
        <span class="prompt">{{ exercise.english }}</span>
      </template>
      <template v-else>
        <span class="task">Fill the gap ({{ exercise.hint }})</span>
        <span class="prompt" lang="de">{{ exercise.sentence }}</span>
      </template>
    </label>
    <GermanField :id="id" ref="field" v-model="typed" :sentence="exercise.kind === 'build'" />
    <div role="status">
      <div v-if="result" class="result">
        <SparrowImage :pose="result.correct ? 'right' : 'wrong'" :size="80" />
        <div>
          <template v-if="result.correct">
            <SpokenGerman :german="solution">
              <p><UiIcon name="check-circle" /> <strong>Correct!</strong> <span lang="de">{{ expected }}</span></p>
            </SpokenGerman>
            <p v-if="result.miscapitalised.length > 0">
              Watch the capitalisation: <span lang="de">{{ result.miscapitalised.join(', ') }}</span>
            </p>
          </template>
          <template v-else>
            <SpokenGerman :german="solution">
              <p><UiIcon name="x-circle" /> <strong>Not quite.</strong> Expected: <span lang="de">{{ expected }}</span></p>
            </SpokenGerman>
            <p>
              Your answer, corrected:
              <span lang="de">
                <template v-for="({ kind, text }, index) in result.parts" :key="index">
                  <del v-if="kind === 'extra'">{{ text }}</del>
                  <ins v-else-if="kind === 'missing'">{{ text }}</ins>
                  <template v-else>{{ text }}</template>
                  {{ ' ' }}
                </template>
              </span>
            </p>
          </template>
        </div>
      </div>
    </div>
    <div class="actions">
      <UiButton type="submit">
        Check
      </UiButton>
      <UiButton v-if="result" variant="quiet" @click="retry">
        Try again
      </UiButton>
    </div>
  </form>
</template>

<style scoped>
.exercise {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--gap-stack);
  padding: var(--inset-card);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-card);
  overflow-wrap: anywhere;
}

.task,
.prompt {
  display: block;
}

.task {
  color: var(--color-text-muted);
  font-size: var(--text-small);
}

.prompt,
ins {
  font-weight: 700;
}

del {
  color: var(--color-text-muted);
}

.result {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  align-items: center;
  gap: var(--gap-stack);
}

.actions {
  display: flex;
  gap: var(--gap-inline);
}
</style>
