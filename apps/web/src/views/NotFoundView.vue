<script setup lang="ts">
import { RouterLink } from 'vue-router'
import PageStack from '@/components/PageStack.vue'
import SparrowImage from '@/components/SparrowImage.vue'
import UiButton from '@/components/ui/UiButton.vue'
</script>

<template>
  <PageStack
    title="Page not found"
    intro="There is nothing at this address. The link may be incomplete or out of date."
  >
    <div class="lost">
      <SparrowImage pose="lost" :size="176" />
      <UiButton as-child>
        <RouterLink :to="{ name: 'today' }">
          Go to Today
        </RouterLink>
      </UiButton>
    </div>
  </PageStack>
</template>

<style scoped>
.lost {
  display: grid;
  justify-items: center;
  gap: var(--gap-stack);
}
</style>
