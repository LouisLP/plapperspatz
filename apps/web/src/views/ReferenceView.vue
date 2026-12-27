<script setup lang="ts">
import content from 'virtual:content'
import { RouterLink } from 'vue-router'
import EntryCard from '@/components/EntryCard.vue'
import PageStack from '@/components/PageStack.vue'
</script>

<template>
  <PageStack title="Reference" intro="Grammar to look up when you need it.">
    <EntryCard v-for="page in content.references" :key="page.id" :level="page.level" :status="page.status">
      <h2>
        <RouterLink class="link" :to="{ name: 'reference-page', params: { id: page.id } }">
          {{ page.title }}
        </RouterLink>
      </h2>
      <p>{{ page.summary }}</p>
    </EntryCard>
  </PageStack>
</template>

<style scoped>
.link::after {
  position: absolute;
  inset: 0;
  content: '';
}
</style>
