<script setup lang="ts">
import type { Reference } from '@plapperspatz/content'
import FocusedText from './FocusedText.vue'
import GrammarBlocks from './GrammarBlocks.vue'

const { section } = defineProps<{ section: Reference['sections'][number] }>()
</script>

<template>
  <section class="section">
    <h2>{{ section.heading }}</h2>
    <p><FocusedText :segments="section.body" /></p>
    <GrammarBlocks v-if="section.blocks" :label="section.heading" :blocks="section.blocks" />
  </section>
</template>

<style scoped>
.section {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--gap-inline);
  margin-top: var(--gap-section);
}
</style>
