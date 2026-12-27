<script setup lang="ts">
import content from 'virtual:content'
import { computed } from 'vue'
import LessonCard from '@/components/LessonCard.vue'
import LevelGroups from '@/components/LevelGroups.vue'
import PageStack from '@/components/PageStack.vue'
import StorageProblem from '@/components/StorageProblem.vue'
import { useSession } from '@/composables/useSession.ts'

const { state, load } = useSession()

void load()

const finished = computed(() => new Set(state.value.status === 'ready'
  ? state.value.finished.map(({ lessonId }) => lessonId)
  : []))
</script>

<template>
  <PageStack title="Lessons">
    <StorageProblem v-if="state.status === 'failed'" />
    <LevelGroups v-slot="{ entry }" :entries="content.lessons">
      <LessonCard :lesson="entry" :finished="finished.has(entry.id)" />
    </LevelGroups>
  </PageStack>
</template>
