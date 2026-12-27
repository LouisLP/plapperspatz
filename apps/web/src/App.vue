<script setup lang="ts">
import { onBeforeUnmount, onMounted } from 'vue'
import { RouterView, useRoute } from 'vue-router'
import AppHeader from './layout/AppHeader.vue'
import AppNav from './layout/AppNav.vue'
import { useSync } from './sync/useSync.ts'

const route = useRoute()
const { requestSync } = useSync()

function syncWhenVisible(): void {
  if (document.visibilityState === 'visible')
    requestSync()
}

onMounted(() => {
  requestSync()
  window.addEventListener('online', requestSync)
  document.addEventListener('visibilitychange', syncWhenVisible)
})

onBeforeUnmount(() => {
  window.removeEventListener('online', requestSync)
  document.removeEventListener('visibilitychange', syncWhenVisible)
})
</script>

<template>
  <div class="app">
    <AppHeader />
    <main class="main">
      <RouterView />
    </main>
    <AppNav v-if="route.name !== 'session'" />
  </div>
</template>

<style scoped>
.app {
  display: grid;
  grid-template-rows: auto 1fr auto;
  min-height: 100dvh;
}

.main {
  isolation: isolate;
  width: 100%;
  max-width: var(--width-content);
  margin-inline: auto;
  padding: var(--inset-page);
}
</style>
