<script setup lang="ts">
import { RouterView } from 'vue-router'
import AppHeader from './layout/AppHeader.vue'
import AppNav from './layout/AppNav.vue'
</script>

<template>
  <div class="app">
    <AppHeader />
    <main class="main">
      <RouterView />
    </main>
    <AppNav />
  </div>
</template>

<style scoped>
.app {
  display: grid;
  grid-template-rows: auto 1fr auto;
  min-height: 100dvh;
}

.main {
  width: 100%;
  max-width: var(--width-content);
  margin-inline: auto;
  padding: var(--inset-page);
}
</style>
