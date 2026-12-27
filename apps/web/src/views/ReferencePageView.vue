<script setup lang="ts">
import content from 'virtual:content'
import { computed } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import EntryTags from '@/components/EntryTags.vue'
import PageStack from '@/components/PageStack.vue'
import UiButton from '@/components/ui/UiButton.vue'
import UiTable from '@/components/ui/UiTable.vue'

const { id } = defineProps<{ id: string }>()

const page = computed(() => content.references.find(reference => reference.id === id))

const route = useRoute()
const lesson = computed(() => content.lessons.find(entry => entry.id === route.query.lesson))
</script>

<template>
  <PageStack v-if="page" :title="page.title" :intro="page.summary">
    <p v-if="lesson">
      <RouterLink :to="{ name: 'lesson-step', params: { id: lesson.id, step: 'grammar' } }">
        Back to lesson
      </RouterLink>
    </p>
    <EntryTags :level="page.level" :status="page.status" />
    <section v-for="{ heading, body, table } in page.sections" :key="heading" class="section">
      <h2>{{ heading }}</h2>
      <p>{{ body }}</p>
      <UiTable v-if="table" :label="heading" :columns="table.columns" :rows="table.rows" />
    </section>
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

<style scoped>
.section {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--gap-inline);
  margin-top: var(--gap-stack);
}
</style>
