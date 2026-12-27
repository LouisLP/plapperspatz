<script setup lang="ts">
import { onBeforeUnmount, onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import PageStack from '@/components/PageStack.vue'
import SparrowImage from '@/components/SparrowImage.vue'
import StorageProblem from '@/components/StorageProblem.vue'
import UiButton from '@/components/ui/UiButton.vue'
import { useSession } from '@/composables/useSession.ts'

const { state, load } = useSession()

function loadWhenVisible(): void {
  if (document.visibilityState === 'visible')
    void load()
}

onMounted(() => {
  void load()
  document.addEventListener('visibilitychange', loadWhenVisible)
})

onBeforeUnmount(() => document.removeEventListener('visibilitychange', loadWhenVisible))
</script>

<template>
  <PageStack title="Hallo!" intro="A few cards a day keep your German chattering.">
    <div class="hero">
      <SparrowImage :pose="state.status === 'ready' && state.queue.length === 0 ? 'asleep' : 'logo'" :size="176" />
      <StorageProblem v-if="state.status === 'failed'" />
      <template v-else-if="state.status === 'ready' && state.queue.length > 0">
        <h2>{{ state.queue.length }} {{ state.queue.length === 1 ? 'card is' : 'cards are' }} waiting</h2>
        <UiButton as-child>
          <RouterLink :to="{ name: 'session' }">
            Start session
          </RouterLink>
        </UiButton>
      </template>
      <template v-else-if="state.status === 'ready'">
        <h2>That's it for today</h2>
        <p>Your cards will be back when it's time to see them again. Bis bald!</p>
      </template>
      <p v-if="state.status === 'ready' && state.postponed > 0">
        {{ state.postponed }} more {{ state.postponed === 1 ? 'card is' : 'cards are' }} postponed and spread over your
        next sessions, so there's nothing to catch up on. New cards join in again after that.
      </p>
      <template v-if="state.status === 'ready' && state.queue.length === 0 && state.lesson">
        <p>
          Got five more minutes? Here's a lesson you haven't finished yet:
          <strong lang="de">{{ state.lesson.title.german }}</strong>
        </p>
        <UiButton as-child>
          <RouterLink :to="{ name: 'lesson', params: { id: state.lesson.id } }">
            Open lesson
          </RouterLink>
        </UiButton>
      </template>
    </div>
  </PageStack>
</template>

<style scoped>
.hero {
  display: grid;
  justify-items: center;
  gap: var(--gap-stack);
  padding: var(--gap-section);
  background: var(--color-surface);
  border-radius: var(--radius-dialog);
  text-align: center;
}
</style>
