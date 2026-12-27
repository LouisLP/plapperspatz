<script setup lang="ts">
const { title, intro } = defineProps<{ title: string, intro?: string }>()
</script>

<template>
  <section class="page">
    <header>
      <h1>{{ title }}</h1>
      <p v-if="intro" class="intro">
        {{ intro }}
      </p>
    </header>
    <slot />
  </section>
</template>

<style scoped>
.page {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--gap-stack);
}

.intro {
  color: var(--color-text-muted);
}
</style>
