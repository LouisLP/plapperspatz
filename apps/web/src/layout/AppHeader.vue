<script setup lang="ts">
import { RouterLink } from 'vue-router'
import SettingsDialog from './SettingsDialog.vue'

const logo = `${import.meta.env.BASE_URL}sparrow.webp`
</script>

<template>
  <header class="header">
    <RouterLink class="brand" :to="{ name: 'today' }">
      <img :src="logo" alt="" width="40" height="40">
      Plapperspatz
    </RouterLink>
    <SettingsDialog />
  </header>
</template>

<style scoped>
.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  max-width: var(--width-content);
  margin-inline: auto;
  padding: var(--inset-page);
}

.brand {
  display: flex;
  align-items: center;
  gap: var(--gap-inline);
  color: var(--color-text);
  font-family: var(--font-heading);
  font-size: var(--text-heading);
  font-weight: 700;
  text-decoration: none;
}
</style>
