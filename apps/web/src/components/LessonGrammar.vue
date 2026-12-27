<script setup lang="ts">
import type { Lesson } from '@plapperspatz/content'
import content from 'virtual:content'
import { computed } from 'vue'
import FocusedText from './FocusedText.vue'
import GrammarBlocks from './GrammarBlocks.vue'
import LinkCard from './LinkCard.vue'

const { lesson } = defineProps<{ lesson: Lesson }>()

const reference = computed(() => content.references.find(page => page.id === lesson.grammar.reference))
</script>

<template>
  <p><FocusedText :segments="lesson.grammar.explanation" /></p>
  <GrammarBlocks label="Examples" :blocks="lesson.grammar.blocks" />
  <LinkCard
    v-if="reference"
    icon="book-open"
    :to="{ name: 'reference-page', params: { id: reference.id }, query: { lesson: lesson.id } }"
    :summary="reference.summary"
  >
    {{ reference.title }}
  </LinkCard>
</template>
