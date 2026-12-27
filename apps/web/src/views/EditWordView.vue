<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import OwnWordForm from '@/components/OwnWordForm.vue'
import PageStack from '@/components/PageStack.vue'
import StorageProblem from '@/components/StorageProblem.vue'
import { useOwnWords } from '@/composables/useOwnWords.ts'

const { id } = defineProps<{ id: string }>()

const router = useRouter()
const { state, load } = useOwnWords()

const vocab = computed(() => state.value.status === 'ready'
  ? state.value.vocab.find(entry => entry.id === id)
  : undefined)

void load()
</script>

<template>
  <PageStack title="Edit word" intro="Your reviews of it are kept.">
    <StorageProblem v-if="state.status === 'failed'" />
    <OwnWordForm
      v-else-if="vocab"
      :id="vocab.id"
      :key="vocab.id"
      :word="vocab"
      @saved="router.replace({ name: 'vocab-entry', params: { id }, query: $route.query })"
    />
    <p v-else-if="state.status === 'ready'">
      This isn't one of your words.
    </p>
    <RouterLink :to="{ name: 'vocab-entry', params: { id }, query: $route.query }">
      Cancel
    </RouterLink>
  </PageStack>
</template>
