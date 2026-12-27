<script setup lang="ts">
import content from 'virtual:content'
import EntryCard from '@/components/EntryCard.vue'
import PageStack from '@/components/PageStack.vue'
</script>

<template>
  <PageStack title="Reference" intro="Grammar to look up when you need it.">
    <EntryCard v-for="page in content.references" :key="page.id" :level="page.level" :status="page.status">
      <h2>{{ page.title }}</h2>
      <p>{{ page.summary }}</p>
    </EntryCard>
  </PageStack>
</template>
