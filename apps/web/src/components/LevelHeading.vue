<script setup lang="ts">
import type { Level } from '@plapperspatz/core'
import { LEVELS } from '@plapperspatz/core'
import UiIcon from './ui/UiIcon.vue'

const { level } = defineProps<{ level: Level | 'own' }>()
</script>

<template>
  <h2 class="heading">
    <UiIcon v-if="level === 'own'" class="own" name="pencil" />
    <span v-else class="bars" aria-hidden="true">
      <span
        v-for="(step, index) in LEVELS"
        :key="step"
        class="bar"
        :class="{ filled: index <= LEVELS.indexOf(level) }"
      />
    </span>
    {{ level === 'own' ? 'Your words' : level }}
  </h2>
</template>

<style scoped>
.heading {
  display: flex;
  align-items: center;
  gap: var(--gap-inline);
}

.heading::after {
  flex: 1;
  border-top: 2px solid var(--color-border);
  border-radius: var(--radius-control);
  content: '';
}

.own {
  color: var(--color-accent-text);
}

.bars {
  display: flex;
  align-items: flex-end;
  gap: 2px;
  height: var(--icon-size);
}

.bar {
  width: 0.25rem;
  height: 100%;
  background: var(--color-border);
  border-radius: var(--radius-control);
}

.bar:nth-child(1) {
  height: 40%;
}

.bar:nth-child(2) {
  height: 55%;
}

.bar:nth-child(3) {
  height: 70%;
}

.bar:nth-child(4) {
  height: 85%;
}

.filled {
  background: var(--color-accent-text);
}
</style>
