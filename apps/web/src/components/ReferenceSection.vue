<script setup lang="ts">
import type { Reference } from '@plapperspatz/content'
import FocusedText from './FocusedText.vue'
import ReferenceExamples from './ReferenceExamples.vue'
import UiCallout from './ui/UiCallout.vue'
import UiTable from './ui/UiTable.vue'
import WordOrder from './WordOrder.vue'

const { section } = defineProps<{ section: Reference['sections'][number] }>()
</script>

<template>
  <section class="section">
    <h2>{{ section.heading }}</h2>
    <p><FocusedText :segments="section.body" /></p>
    <template v-for="(block, index) in section.blocks" :key="index">
      <div v-if="block.kind === 'examples'" class="card">
        <ReferenceExamples :examples="block.examples" />
      </div>
      <WordOrder
        v-else-if="block.kind === 'word-order'"
        :label="section.heading"
        :columns="block.columns"
        :sentences="block.sentences"
      />
      <div v-else-if="block.kind === 'comparison'" class="comparison">
        <div v-for="side in block.sides" :key="side.title" class="card">
          <h3 class="side">
            {{ side.title }}
          </h3>
          <ReferenceExamples :examples="side.examples" />
        </div>
      </div>
      <UiCallout v-else-if="block.kind === 'callout'" :tone="block.tone">
        <p><FocusedText :segments="block.text" /></p>
      </UiCallout>
      <UiTable v-else :label="section.heading" :columns="block.columns" :rows="block.rows">
        <template #cell="{ cell }">
          <FocusedText :segments="cell" />
        </template>
      </UiTable>
    </template>
  </section>
</template>

<style scoped>
.section {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--gap-inline);
  margin-top: var(--gap-section);
}

.comparison {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, var(--width-column)), 1fr));
  gap: var(--gap-stack);
}

.card {
  padding: var(--inset-card);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-card);
}

.side {
  margin-bottom: var(--gap-inline);
}
</style>
