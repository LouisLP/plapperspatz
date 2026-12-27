<script setup lang="ts">
const { english } = defineProps<{ english: string | undefined }>()
</script>

<template>
  <div class="pair">
    <slot />
    <p v-if="english" class="english">
      {{ english }}
    </p>
  </div>
</template>

<style scoped>
.pair {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--gap-inline);
  line-height: 1.25;
}

.english {
  color: var(--color-text-muted);
}
</style>
