<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router'
import { RouterLink } from 'vue-router'
import UiIcon from './ui/UiIcon.vue'

const { to } = defineProps<{ to: RouteLocationRaw }>()
</script>

<template>
  <RouterLink class="back" :to="to">
    <UiIcon name="arrow-left" />
    <slot />
  </RouterLink>
</template>

<style scoped>
.back {
  display: inline-flex;
  align-items: center;
  justify-self: start;
  gap: var(--gap-inline);
}
</style>
