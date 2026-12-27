<script setup lang="ts">
import type { Lesson } from '@plapperspatz/content'
import { ref } from 'vue'
import SpokenGerman from './SpokenGerman.vue'
import UiButton from './ui/UiButton.vue'
import UiIcon from './ui/UiIcon.vue'

const { lines } = defineProps<{ lines: Lesson['dialogue'] }>()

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
      <li v-for="({ speaker, german, english }, index) in lines" :key="index" class="line">
        <p class="speaker" lang="de">
          {{ speaker }}
        </p>
        <SpokenGerman :german="german">
          <p lang="de">
            {{ german }}
          </p>
        </SpokenGerman>
        <p v-if="translated" class="translation">
          {{ english }}
        </p>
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
  padding: var(--inset-card);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-card);
  overflow-wrap: anywhere;
}

.speaker {
  font-size: var(--text-small);
  font-weight: 700;
}

.speaker,
.translation {
  color: var(--color-text-muted);
}
</style>
