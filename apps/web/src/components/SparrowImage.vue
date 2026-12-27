<script setup lang="ts">
import { computed } from 'vue'

const { pose, size } = defineProps<{
  pose: 'logo' | 'right' | 'wrong' | 'lost' | 'asleep'
  size: number
}>()

const file = computed(() => pose === 'logo'
  ? 'sparrow.webp'
  : `sparrow-${pose}.webp`)
const base = import.meta.env.BASE_URL
</script>

<template>
  <img :src="`${base}${file}`" alt="" :width="size" :height="size">
</template>
