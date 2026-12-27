<script setup lang="ts">
import type { Lesson } from '@plapperspatz/content'
import content from 'virtual:content'
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import FocusedText from './FocusedText.vue'
import GrammarBlocks from './GrammarBlocks.vue'
import UiIcon from './ui/UiIcon.vue'

const { lesson } = defineProps<{ lesson: Lesson }>()

const reference = computed(() => content.references.find(page => page.id === lesson.grammar.reference))
</script>

<template>
  <p><FocusedText :segments="lesson.grammar.explanation" /></p>
  <GrammarBlocks label="Examples" :blocks="lesson.grammar.blocks" />
  <div v-if="reference" class="reference">
    <UiIcon class="icon" name="book-open" />
    <div>
      <RouterLink class="link" :to="{ name: 'reference-page', params: { id: reference.id }, query: { lesson: lesson.id } }">
        {{ reference.title }}
      </RouterLink>
      <p class="summary">
        {{ reference.summary }}
      </p>
    </div>
    <UiIcon class="icon" name="arrow-right" />
  </div>
</template>

<style scoped>
.reference {
  position: relative;
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: center;
  gap: var(--gap-stack);
  padding: var(--inset-card);
  background: var(--color-surface-muted);
  border-radius: var(--radius-card);
}

.icon {
  color: var(--color-accent-text);
}

.link {
  font-weight: 700;
}

.link::after {
  position: absolute;
  inset: 0;
  content: '';
}

.summary {
  color: var(--color-text-muted);
}
</style>
