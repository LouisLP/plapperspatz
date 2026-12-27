<script setup lang="ts">
import content from 'virtual:content'
import { RouterLink } from 'vue-router'
import EntryCard from '@/components/EntryCard.vue'
import PageStack from '@/components/PageStack.vue'
</script>

<template>
  <PageStack title="Lessons" intro="One everyday situation at a time.">
    <EntryCard v-for="lesson in content.lessons" :key="lesson.id" :level="lesson.level" :status="lesson.status">
      <h2 lang="de">
        <RouterLink class="link" :to="{ name: 'lesson', params: { id: lesson.id } }">
          {{ lesson.title.german }}
        </RouterLink>
      </h2>
      <p>{{ lesson.situation }}</p>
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
