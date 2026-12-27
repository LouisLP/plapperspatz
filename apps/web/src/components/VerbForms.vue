<script setup lang="ts">
import type { Vocab } from '@plapperspatz/content'

type Present = Extract<Vocab, { kind: 'verb' }>['present']

const { present } = defineProps<{ present: Present }>()

const PERSONS = [
  { person: 'ich', label: 'ich' },
  { person: 'du', label: 'du' },
  { person: 'er', label: 'er / sie / es' },
  { person: 'wir', label: 'wir' },
  { person: 'ihr', label: 'ihr' },
  { person: 'sie', label: 'sie / Sie' },
] as const satisfies ReadonlyArray<{ person: keyof Present, label: string }>
</script>

<template>
  <table class="forms" lang="de">
    <tbody>
      <tr v-for="{ person, label } in PERSONS" :key="person">
        <th scope="row">
          {{ label }}
        </th>
        <td>{{ present[person] }}</td>
      </tr>
    </tbody>
  </table>
</template>

<style scoped>
.forms {
  border-spacing: 0;
}

th {
  padding-inline-end: var(--gap-stack);
  color: var(--color-text-muted);
  font-weight: 400;
  text-align: start;
  white-space: nowrap;
}

td {
  width: 100%;
  font-weight: 700;
}
</style>
