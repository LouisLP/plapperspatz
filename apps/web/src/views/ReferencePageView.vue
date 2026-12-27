<script setup lang="ts">
import content from 'virtual:content'
import { computed } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import BackLink from '@/components/BackLink.vue'
import EntryTags from '@/components/EntryTags.vue'
import PageStack from '@/components/PageStack.vue'
import ReferenceSection from '@/components/ReferenceSection.vue'
import UiButton from '@/components/ui/UiButton.vue'

const { id } = defineProps<{ id: string }>()

const page = computed(() => content.references.find(reference => reference.id === id))

const route = useRoute()
const lesson = computed(() => content.lessons.find(entry => entry.id === route.query.lesson))
</script>

<template>
  <PageStack v-if="page" :title="page.title" :intro="page.summary">
    <BackLink v-if="lesson" :to="{ name: 'lesson-step', params: { id: lesson.id, step: 'grammar' } }">
      Back to lesson
    </BackLink>
    <EntryTags :entry="page" />
    <ReferenceSection v-for="section in page.sections" :key="section.heading" :section="section" />
  </PageStack>
  <PageStack
    v-else
    title="Page not found"
    intro="There is no reference page at this address. The link may be incomplete or out of date."
  >
    <div>
      <UiButton as-child>
        <RouterLink :to="{ name: 'reference' }">
          See all reference pages
        </RouterLink>
      </UiButton>
    </div>
  </PageStack>
</template>
