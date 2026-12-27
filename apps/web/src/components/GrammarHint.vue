<script setup lang="ts">
import content from 'virtual:content'
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import UiHoverCard from './ui/UiHoverCard.vue'
import UiIcon from './ui/UiIcon.vue'

const { id } = defineProps<{ id: string }>()

const page = computed(() => content.references.find(reference => reference.id === id))
</script>

<template>
  <UiHoverCard v-if="page">
    <template #trigger>
      <UiIcon name="graduation-cap" />
      {{ page.title }}
    </template>
    <p>{{ page.summary }}</p>
    <RouterLink :to="{ name: 'reference-page', params: { id } }">
      See reference page
    </RouterLink>
  </UiHoverCard>
</template>
