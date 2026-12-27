<script setup lang="ts">
import { onBeforeUnmount, onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import LessonCard from '@/components/LessonCard.vue'
import PageStack from '@/components/PageStack.vue'
import SparrowImage from '@/components/SparrowImage.vue'
import StorageProblem from '@/components/StorageProblem.vue'
import UiButton from '@/components/ui/UiButton.vue'
import UiIcon from '@/components/ui/UiIcon.vue'
import UiProgress from '@/components/ui/UiProgress.vue'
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
  <PageStack title="Hallo!">
    <div class="hero">
      <SparrowImage :pose="state.status === 'ready' && state.queue.length === 0 ? 'asleep' : 'logo'" :size="176" />
      <StorageProblem v-if="state.status === 'failed'" />
      <template v-else-if="state.status === 'ready' && state.queue.length > 0">
        <h2>{{ state.queue.length }} {{ state.queue.length === 1 ? 'card is' : 'cards are' }} waiting</h2>
        <UiProgress
          v-if="state.answered > 0"
          class="progress"
          label="Session progress"
          :value="state.answered"
          :max="state.answered + state.queue.length"
        />
        <UiButton as-child>
          <RouterLink :to="{ name: 'session' }">
            {{ state.answered > 0 ? 'Continue session' : 'Start session' }}
            <UiIcon name="arrow-right" />
          </RouterLink>
        </UiButton>
      </template>
      <h2 v-else-if="state.status === 'ready'">
        That's it for today
      </h2>
      <p v-if="state.status === 'ready' && state.postponed > 0" class="postponed">
        {{ state.postponed }} more {{ state.postponed === 1 ? 'card' : 'cards' }} postponed
      </p>
    </div>
    <section v-if="state.status === 'ready' && state.lesson" class="next-lesson">
      <h2>Next lesson</h2>
      <LessonCard :lesson="state.lesson" />
    </section>
  </PageStack>
</template>

<style scoped>
.hero {
  display: grid;
  justify-items: center;
  gap: var(--gap-stack);
  padding: var(--gap-section);
  background: color-mix(in oklab, var(--color-accent) 14%, var(--color-surface));
  border-radius: var(--radius-dialog);
  text-align: center;
}

.progress {
  width: min(100%, var(--width-column));
}

.postponed {
  color: var(--color-text-muted);
}

.next-lesson {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--gap-inline);
  margin-top: var(--gap-stack);
}
</style>
