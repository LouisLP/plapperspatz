<script setup lang="ts">
import { watch } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import FlashCard from '@/components/FlashCard.vue'
import StorageProblem from '@/components/StorageProblem.vue'
import UiProgress from '@/components/ui/UiProgress.vue'
import { useSession } from '@/composables/useSession.ts'

const { state, load, rate } = useSession()
const router = useRouter()

void load()

watch(state, (current) => {
  if (current.status === 'ready' && current.queue.length === 0)
    void router.replace({ name: 'today' })
})
</script>

<template>
  <section class="session">
    <h1 class="heading">
      Session
    </h1>
    <StorageProblem v-if="state.status === 'failed'" />
    <template v-else-if="state.status === 'ready' && state.queue[0]">
      <div class="bar">
        <UiProgress
          class="progress"
          label="Session progress"
          :value="state.answered"
          :max="state.answered + state.queue.length"
        />
        <span>{{ state.queue.length }} to go</span>
        <RouterLink :to="{ name: 'today' }">
          Stop for now
        </RouterLink>
      </div>
      <FlashCard
        :key="`${state.log.length}:${state.queue[0].direction}:${state.queue[0].vocab.id}`"
        :vocab="state.queue[0].vocab"
        :direction="state.queue[0].direction"
        :concealed="state.queue.map(({ vocab }) => vocab.id)"
        @rate="rate(state.queue[0], $event)"
      />
    </template>
  </section>
</template>

<style scoped>
.session {
  display: grid;
  grid-template: auto 1fr / minmax(0, 1fr);
  gap: var(--gap-stack);
  min-height: 100%;
}

.heading {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
}

.bar {
  display: flex;
  align-items: center;
  gap: var(--gap-stack);
  color: var(--color-text-muted);
}

.progress {
  flex: 1;
}
</style>
