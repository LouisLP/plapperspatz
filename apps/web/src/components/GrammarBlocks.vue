<script setup lang="ts">
import type { GrammarBlock } from '@plapperspatz/content'
import FocusedText from './FocusedText.vue'
import ReferenceExamples from './ReferenceExamples.vue'
import UiCallout from './ui/UiCallout.vue'
import UiTable from './ui/UiTable.vue'
import WordOrder from './WordOrder.vue'

const { label, blocks } = defineProps<{ label: string, blocks: readonly GrammarBlock[] }>()
</script>

<template>
  <template v-for="(block, index) in blocks" :key="index">
    <div v-if="block.kind === 'examples'" class="card">
      <ReferenceExamples :examples="block.examples" />
    </div>
    <WordOrder
      v-else-if="block.kind === 'word-order'"
      :label="label"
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
    <UiTable v-else :label="label" :columns="block.columns" :rows="block.rows">
      <template #cell="{ cell }">
        <FocusedText :segments="cell" />
      </template>
    </UiTable>
  </template>
</template>

<style scoped>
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
