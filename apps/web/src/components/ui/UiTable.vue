<script setup lang="ts" generic="Cell">
const { label, columns, rows } = defineProps<{
  label: string
  columns: readonly string[]
  rows: ReadonlyArray<readonly Cell[]>
}>()

defineSlots<{ cell: (props: { cell: Cell }) => unknown }>()
</script>

<template>
  <div class="scroller" role="region" tabindex="0" :aria-label="label">
    <table class="table">
      <thead>
        <tr>
          <th v-for="(column, index) in columns" :key="index" scope="col">
            {{ column }}
          </th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="([heading, ...cells], rowIndex) in rows" :key="rowIndex">
          <th scope="row">
            <slot v-if="heading !== undefined" name="cell" :cell="heading" />
          </th>
          <td v-for="(cell, index) in cells" :key="index">
            <slot name="cell" :cell="cell" />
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
  vertical-align: top;
}

th {
  background: var(--color-surface);
  font-weight: 700;
}

thead th {
  background: var(--color-surface-muted);
  color: var(--color-text-muted);
}

th:first-child {
  position: sticky;
  inset-inline-start: 0;
}

tbody tr:not(:last-child) > * {
  border-bottom: 1px solid var(--color-border);
}
</style>
