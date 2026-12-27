<script setup lang="ts">
import type { Lesson } from '@plapperspatz/content'
import { ref } from 'vue'
import GermanSentence from './GermanSentence.vue'
import TranslatedSentence from './TranslatedSentence.vue'
import UiButton from './ui/UiButton.vue'
import UiIcon from './ui/UiIcon.vue'

const { lines } = defineProps<{ lines: Lesson['dialogue'] }>()

const LEARNER = 'Du'

const translated = ref(false)
</script>

<template>
  <div class="dialogue">
    <div>
      <UiButton variant="quiet" @click="translated = !translated">
        <UiIcon :name="translated ? 'eye-slash' : 'eye'" />
        {{ translated ? 'Hide translations' : 'Show translations' }}
      </UiButton>
    </div>
    <ol class="lines">
      <li v-for="({ speaker, german, english }, index) in lines" :key="index" class="line" :class="{ learner: speaker === LEARNER }">
        <p class="speaker" lang="de">
          {{ speaker }}
        </p>
        <TranslatedSentence class="bubble" :english="translated ? english : undefined">
          <GermanSentence :german="german" />
        </TranslatedSentence>
      </li>
    </ol>
  </div>
</template>

<style scoped>
.dialogue,
.lines {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--gap-stack);
}

.line {
  justify-self: start;
  max-width: 85%;
}

.learner {
  justify-self: end;
}

.bubble {
  padding: var(--inset-card);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-card);
  border-start-start-radius: var(--radius-flag);
  overflow-wrap: anywhere;
}

.learner .bubble {
  background: color-mix(in oklab, var(--color-accent) 14%, var(--color-surface));
  border-color: transparent;
  border-start-start-radius: var(--radius-card);
  border-start-end-radius: var(--radius-flag);
}

.learner .speaker {
  text-align: end;
}

.speaker {
  font-size: var(--text-small);
  font-weight: 700;
  color: var(--color-text-muted);
}
</style>
