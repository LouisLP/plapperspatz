<script setup lang="ts">
import type { Vocab } from '@plapperspatz/content'
import type { Direction, Rating } from '@plapperspatz/core'
import { nextTick, onMounted, ref, useTemplateRef } from 'vue'
import { flagVocabUrl } from '@/flag/flagUrl.ts'
import { spokenVocab } from '@/vocab/spokenVocab.ts'
import EntryTags from './EntryTags.vue'
import FlagLink from './FlagLink.vue'
import SpokenGerman from './SpokenGerman.vue'
import UiButton from './ui/UiButton.vue'
import VocabForms from './VocabForms.vue'
import VocabTerm from './VocabTerm.vue'

const { vocab, direction } = defineProps<{ vocab: Vocab, direction: Direction }>()

const emit = defineEmits<{ rate: [rating: Rating] }>()

const ratings = [
  { rating: 'again', label: 'Again', key: '1' },
  { rating: 'hard', label: 'Hard', key: '2' },
  { rating: 'good', label: 'Good', key: '3' },
  { rating: 'easy', label: 'Easy', key: '4' },
] as const satisfies ReadonlyArray<{ rating: Rating, label: string, key: string }>

const step = ref<'question' | 'answer' | 'rated'>('question')
const root = useTemplateRef('root')

function focusMainAction(): void {
  root.value?.querySelector<HTMLElement>('[data-main-action]')?.focus()
}

async function flip(): Promise<void> {
  step.value = 'answer'
  await nextTick()
  focusMainAction()
}

function rate(rating: Rating): void {
  if (step.value !== 'answer')
    return
  step.value = 'rated'
  emit('rate', rating)
}

function onKeydown(event: KeyboardEvent): void {
  if (event.repeat) {
    event.preventDefault()
    return
  }
  if (event.ctrlKey || event.metaKey || event.altKey)
    return

  const chosen = ratings.find(({ key }) => key === event.key)
  if (chosen) {
    rate(chosen.rating)
  }
  else if (event.target === root.value && [' ', 'Enter'].includes(event.key)) {
    event.preventDefault()
    focusMainAction()
    if (step.value === 'question')
      void flip()
  }
}

onMounted(focusMainAction)
</script>

<template>
  <div ref="root" class="flashcard" tabindex="-1" @keydown="onKeydown">
    <article class="card">
      <EntryTags :level="vocab.level" :status="vocab.status" />
      <div class="question">
        <template v-if="direction === 'recognise'">
          <SpokenGerman :german="spokenVocab(vocab)">
            <p class="prompt">
              <VocabTerm :vocab="vocab" />
            </p>
          </SpokenGerman>
          <VocabForms :vocab="vocab" />
        </template>
        <p v-else class="prompt">
          {{ vocab.english }}
        </p>
      </div>
      <div class="answer" aria-live="polite">
        <template v-if="step !== 'question'">
          <div class="solution">
            <p v-if="direction === 'recognise'" class="meaning">
              {{ vocab.english }}
            </p>
            <template v-else>
              <SpokenGerman :german="spokenVocab(vocab)">
                <p class="meaning">
                  <VocabTerm :vocab="vocab" />
                </p>
              </SpokenGerman>
              <VocabForms :vocab="vocab" />
            </template>
          </div>
          <SpokenGerman :german="vocab.example.german">
            <p lang="de">
              {{ vocab.example.german }}
            </p>
          </SpokenGerman>
          <p class="translation">
            {{ vocab.example.english }}
          </p>
        </template>
      </div>
      <FlagLink v-if="step !== 'question'" :href="flagVocabUrl(vocab)" />
    </article>
    <div class="actions">
      <UiButton v-if="step === 'question'" class="flip" data-main-action @click="flip">
        Show answer
      </UiButton>
      <div v-else class="ratings" role="group" aria-label="How well did you know it?">
        <UiButton
          v-for="{ rating, label, key } in ratings"
          :key="rating"
          :variant="rating === 'good' ? 'primary' : 'quiet'"
          :data-main-action="rating === 'good' ? '' : undefined"
          :aria-keyshortcuts="key"
          @click="rate(rating)"
        >
          {{ label }}
          <kbd class="key" aria-hidden="true">{{ key }}</kbd>
        </UiButton>
      </div>
    </div>
  </div>
</template>

<style scoped>
.flashcard {
  display: grid;
  grid-template: 1fr auto / minmax(0, 1fr);
  gap: var(--gap-stack);
}

.flashcard:focus {
  outline: none;
}

.card {
  display: grid;
  align-content: start;
  gap: var(--gap-stack);
  padding: var(--inset-card);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-card);
}

.prompt {
  font-size: var(--text-title);
  font-weight: 800;
  line-height: 1.2;
}

.answer {
  margin-top: var(--gap-stack);
}

.solution {
  margin-bottom: var(--gap-stack);
}

.meaning {
  font-size: var(--text-heading);
  font-weight: 700;
}

.translation {
  color: var(--color-text-muted);
}

.actions {
  position: sticky;
  bottom: 0;
  padding-block: var(--gap-stack) calc(var(--gap-stack) + env(safe-area-inset-bottom));
  background: var(--color-page);
}

.flip {
  width: 100%;
}

.ratings {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: var(--gap-inline);
}

.key {
  display: none;
  font-family: inherit;
  font-size: var(--text-small);
  font-weight: 400;
}

@media (min-width: 30rem) {
  .ratings {
    grid-template-columns: repeat(4, 1fr);
  }
}

@media (hover: hover) {
  .key {
    display: inline;
  }
}
</style>
