<script setup lang="ts">
import english from './flags/english.svg'
import german from './flags/german.svg'

const { language } = defineProps<{ language: 'german' | 'english' }>()

const FLAGS = { german, english }
</script>

<template>
  <img class="flag" :src="FLAGS[language]" alt="">
</template>

<style scoped>
.flag {
  flex: none;
  width: var(--flag-width);
  aspect-ratio: 3 / 2;
  border-radius: var(--radius-flag);
}
</style>
