<script setup lang="ts">
import content from 'virtual:content'
import { RouterLink } from 'vue-router'
import PageStack from '@/components/PageStack.vue'
import UiButton from '@/components/ui/UiButton.vue'

const sparrow = `${import.meta.env.BASE_URL}sparrow.svg`
</script>

<template>
  <PageStack title="Hallo!" intro="Daily sessions are on their way. Until then, have a look around.">
    <div class="hero">
      <img :src="sparrow" alt="A small brown sparrow, chattering" width="176" height="176">
      <p>
        {{ content.vocab.length }} words, {{ content.lessons.length }} lesson and
        {{ content.references.length }} reference page so far.
      </p>
      <UiButton as-child>
        <RouterLink :to="{ name: 'vocab' }">
          Browse vocab
        </RouterLink>
      </UiButton>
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
