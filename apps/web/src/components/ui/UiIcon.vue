<script setup lang="ts">
import type { IconName } from './icons.ts'
import { ICONS } from './icons.ts'

const { name } = defineProps<{ name: IconName }>()
</script>

<template>
  <span class="icon" aria-hidden="true" v-html="ICONS[name]" />
</template>

<style scoped>
.icon {
  display: inline-block;
  flex: none;
  width: var(--icon-size);
  height: var(--icon-size);
  vertical-align: middle;
}
</style>
