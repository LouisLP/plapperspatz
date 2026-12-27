<script setup lang="ts">
import type { ReferenceBlock } from '@plapperspatz/content'
import { plainText } from '@plapperspatz/content'
import GermanText from './GermanText.vue'
import SpokenGerman from './SpokenGerman.vue'

const { label, columns, sentences } = defineProps<{
  label: string
  columns: Extract<ReferenceBlock, { kind: 'word-order' }>['columns']
  sentences: Extract<ReferenceBlock, { kind: 'word-order' }>['sentences']
}>()
</script>

<template>
  <div class="scroller" role="region" tabindex="0" :aria-label="label">
    <table class="table">
      <thead>
        <tr>
          <th v-for="column in columns" :key="column.label" scope="col">
            {{ column.label }}
          </th>
        </tr>
      </thead>
      <tbody v-for="({ german, english }, index) in sentences" :key="index">
        <tr lang="de">
          <td v-for="(part, position) in german" :key="position">
            <strong v-if="columns[position]?.verb" class="verb"><GermanText :german="part" /></strong>
            <GermanText v-else :german="part" />
          </td>
        </tr>
        <tr>
          <td class="english" :colspan="columns.length">
            <SpokenGerman :german="german.map(plainText).join(' ')">
              <p>{{ english }}</p>
            </SpokenGerman>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
.scroller {
  overflow-x: auto;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-card);
}

.table {
  width: 100%;
  border-spacing: 0;
}

th,
td {
  padding: var(--inset-cell);
  text-align: start;
}

th {
  background: var(--color-surface-muted);
  color: var(--color-text-muted);
  font-size: var(--text-small);
  font-weight: 700;
}

.verb {
  display: inline-block;
  padding-inline: var(--gap-inline);
  background: color-mix(in oklab, var(--color-verb) 14%, var(--color-surface));
  border-radius: var(--radius-control);
  color: var(--color-verb);
  font-weight: 700;
}

.english {
  padding-top: 0;
  color: var(--color-text-muted);
}

tbody:not(:last-child) .english {
  border-bottom: 1px solid var(--color-border);
}
</style>
