<script setup lang="ts">
const { title, intro } = defineProps<{ title: string, intro: string }>()
</script>

<template>
  <section class="page">
    <header>
      <h1>{{ title }}</h1>
      <p class="intro">
        {{ intro }}
      </p>
    </header>
    <slot />
  </section>
</template>

<style scoped>
.page {
  display: grid;
  gap: var(--gap-stack);
}

.intro {
  color: var(--color-text-muted);
}
</style>
