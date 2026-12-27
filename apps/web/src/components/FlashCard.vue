<script setup lang="ts">
import type { Direction, Rating } from '@plapperspatz/core'
import type { IconName } from './ui/icons.ts'
import type { AnyVocab } from '@/vocab/anyVocab.ts'
import { computed, nextTick, onMounted, ref, useTemplateRef } from 'vue'
import { spokenVocab } from '@/vocab/spokenVocab.ts'
import LanguageFlag from './LanguageFlag.vue'
import SpokenGerman from './SpokenGerman.vue'
import UiButton from './ui/UiButton.vue'
import UiIcon from './ui/UiIcon.vue'
import VocabExample from './VocabExample.vue'
import VocabFooter from './VocabFooter.vue'
import VocabForms from './VocabForms.vue'
import VocabTerm from './VocabTerm.vue'

const { vocab, direction } = defineProps<{
  vocab: AnyVocab
  direction: Direction
  concealed: readonly string[]
}>()

const emit = defineEmits<{ rate: [rating: Rating] }>()

const ratings = [
  {
    rating: 'again',
    label: 'Again',
    icon: 'arrows-clockwise',
    key: '1',
  },
  {
    rating: 'hard',
    label: 'Hard',
    icon: 'smiley-meh',
    key: '2',
  },
  {
    rating: 'good',
    label: 'Good',
    icon: 'smiley',
    key: '3',
  },
  {
    rating: 'easy',
    label: 'Easy',
    icon: 'smiley-wink',
    key: '4',
  },
] as const satisfies ReadonlyArray<{ rating: Rating, label: string, icon: IconName, key: string }>

const languages = computed(() => direction === 'recognise'
  ? { asked: 'german', wanted: 'english', label: 'German to English' } as const
  : { asked: 'english', wanted: 'german', label: 'English to German' } as const)

const side = ref<'question' | 'answer'>('question')
const progress = ref<'guessing' | 'rating' | 'rated'>('guessing')
const root = useTemplateRef('root')

function focus(selector: string): void {
  root.value?.querySelector<HTMLElement>(selector)?.focus()
}

async function flip(): Promise<void> {
  side.value = side.value === 'question'
    ? 'answer'
    : 'question'
  if (progress.value === 'guessing')
    progress.value = 'rating'
  await nextTick()
  focus('.good')
}

function rate(rating: Rating): void {
  if (progress.value !== 'rating')
    return
  progress.value = 'rated'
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
    if (progress.value === 'guessing')
      void flip()
    else
      focus('.good')
  }
}

onMounted(() => focus('.flip'))
</script>

<template>
  <div ref="root" class="flashcard" tabindex="-1" @keydown="onKeydown">
    <div class="stage" aria-live="polite">
      <Transition name="flip" mode="out-in">
        <article v-if="side === 'question'" class="card front">
          <button class="flip" type="button" aria-label="Show answer" @click="flip" />
          <div class="direction" role="img" :aria-label="languages.label">
            <LanguageFlag :language="languages.asked" />
            <UiIcon name="arrow-right" />
            <LanguageFlag :language="languages.wanted" />
          </div>
          <div class="question">
            <template v-if="direction === 'recognise'">
              <SpokenGerman class="prompt" :german="spokenVocab(vocab)">
                <VocabTerm :vocab="vocab" />
              </SpokenGerman>
              <VocabForms :vocab="vocab" />
            </template>
            <p v-else class="prompt">
              {{ vocab.english }}
            </p>
          </div>
          <UiIcon class="hint" name="tap" />
        </article>
        <article v-else class="card">
          <button class="flip" type="button" aria-label="Show question" @click="flip" />
          <div class="answer">
            <LanguageFlag language="german" />
            <div>
              <SpokenGerman class="word" :german="spokenVocab(vocab)">
                <VocabTerm :vocab="vocab" />
              </SpokenGerman>
              <VocabForms :vocab="vocab" />
            </div>
            <LanguageFlag language="english" />
            <p class="word">
              {{ vocab.english }}
            </p>
            <VocabExample class="example" :vocab="vocab" :concealed="concealed" />
          </div>
          <VocabFooter class="footer" :vocab="vocab" />
        </article>
      </Transition>
    </div>
    <div class="actions">
      <div v-if="progress !== 'guessing'" class="ratings" role="group" aria-label="How well did you know it?">
        <UiButton
          v-for="{ rating, label, icon, key } in ratings"
          :key="rating"
          class="rating"
          :class="rating"
          variant="quiet"
          :aria-keyshortcuts="key"
          @click="rate(rating)"
        >
          <UiIcon :name="icon" />
          <span>{{ label }} <kbd class="key" aria-hidden="true">{{ key }}</kbd></span>
        </UiButton>
      </div>
    </div>
  </div>
</template>

<style scoped>
.flashcard {
  display: grid;
  grid-template: 1fr auto / minmax(0, 1fr);
}

.flashcard:focus {
  outline: none;
}

.stage {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  align-items: center;
}

.card {
  position: relative;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-card);
  box-shadow: var(--shadow-card);
}

.front {
  display: grid;
  justify-items: center;
  gap: var(--gap-stack);
  padding: var(--gap-section) var(--inset-card) var(--inset-card);
  text-align: center;
}

.flip {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  cursor: pointer;
}

.direction,
.question,
.answer,
.footer {
  position: relative;
  pointer-events: none;
}

.card :deep(:is(a, button, [role='button'], [title])) {
  pointer-events: auto;
}

.direction {
  display: flex;
  align-items: center;
  gap: var(--gap-inline);
  color: var(--color-text-muted);
}

.prompt {
  font-size: var(--text-title);
  font-weight: 700;
  line-height: 1.2;
}

.hint {
  color: var(--color-text-muted);
}

.flip:hover ~ .hint {
  color: var(--color-accent-text);
}

.answer {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  align-items: baseline;
  gap: var(--gap-stack) var(--gap-inline);
  padding: var(--inset-card);
}

.word {
  font-size: var(--text-heading);
  font-weight: 700;
  line-height: 1.2;
}

.example {
  grid-column: 1 / -1;
  padding-top: var(--gap-stack);
  border-top: 1px solid var(--color-border);
}

.flip-enter-active {
  transition: transform 160ms ease-out;
}

.flip-leave-active {
  transition: transform 120ms ease-in;
}

.flip-enter-from {
  transform: perspective(60rem) rotateY(-90deg);
}

.flip-leave-to {
  transform: perspective(60rem) rotateY(90deg);
}

.actions {
  position: sticky;
  bottom: 0;
  min-height: calc(var(--height-rating) + 2 * var(--gap-stack) + env(safe-area-inset-bottom));
  padding-block: var(--gap-stack) calc(var(--gap-stack) + env(safe-area-inset-bottom));
  background: var(--color-page);
}

.ratings {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: var(--gap-inline);
}

.rating {
  flex-direction: column;
  min-height: var(--height-rating);
  gap: 0;
  padding: var(--inset-tile);
  border-radius: var(--radius-card);
}

.key {
  display: none;
  font-family: inherit;
  font-size: var(--text-small);
  font-weight: 400;
}

@media (min-width: 48rem) {
  .flashcard {
    grid-template-rows: minmax(auto, var(--height-flashcard)) auto;
  }
}

@media (hover: hover) {
  .key {
    display: inline;
  }
}

@media (prefers-reduced-motion: reduce) {
  .flip-enter-active,
  .flip-leave-active {
    transition: none;
  }
}
</style>
