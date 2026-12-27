<script setup lang="ts">
import { LEVELS } from '@plapperspatz/core'
import content from 'virtual:content'
import { RouterLink } from 'vue-router'
import EntryCard from '@/components/EntryCard.vue'
import LevelHeading from '@/components/LevelHeading.vue'
import PageStack from '@/components/PageStack.vue'

const groups = LEVELS
  .map(level => ({
    level,
    lessons: content.lessons.filter(lesson => lesson.level === level),
  }))
  .filter(({ lessons }) => lessons.length > 0)
</script>

<template>
  <PageStack title="Lessons">
    <section v-for="{ level, lessons } in groups" :key="level" class="group">
      <LevelHeading :level="level" />
      <EntryCard v-for="lesson in lessons" :key="lesson.id" :entry="lesson" hide-level>
        <h3 lang="de">
          <RouterLink class="link" :to="{ name: 'lesson', params: { id: lesson.id } }">
            {{ lesson.title.german }}
          </RouterLink>
        </h3>
        <p>{{ lesson.situation }}</p>
      </EntryCard>
    </section>
  </PageStack>
</template>

<style scoped>
.group {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--gap-stack);
}

.group:not(:last-child) {
  margin-bottom: var(--gap-stack);
}

.link::after {
  position: absolute;
  inset: 0;
  content: '';
}
</style>
