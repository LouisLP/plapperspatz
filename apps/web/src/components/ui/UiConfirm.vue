<script setup lang="ts">
import {
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogOverlay,
  AlertDialogPortal,
  AlertDialogRoot,
  AlertDialogTitle,
  AlertDialogTrigger,
} from 'reka-ui'
import UiButton from './UiButton.vue'

const { title, description, action } = defineProps<{
  title: string
  description: string
  action: string
}>()

const emit = defineEmits<{ confirm: [] }>()
</script>

<template>
  <AlertDialogRoot>
    <AlertDialogTrigger as-child>
      <slot />
    </AlertDialogTrigger>
    <AlertDialogPortal>
      <AlertDialogOverlay class="overlay" />
      <AlertDialogContent class="content">
        <AlertDialogTitle>{{ title }}</AlertDialogTitle>
        <AlertDialogDescription>{{ description }}</AlertDialogDescription>
        <div class="actions">
          <AlertDialogCancel as-child>
            <UiButton variant="quiet">
              Cancel
            </UiButton>
          </AlertDialogCancel>
          <AlertDialogAction as-child>
            <UiButton @click="emit('confirm')">
              {{ action }}
            </UiButton>
          </AlertDialogAction>
        </div>
      </AlertDialogContent>
    </AlertDialogPortal>
  </AlertDialogRoot>
</template>

<style scoped>
.overlay {
  position: fixed;
  inset: 0;
  background: var(--color-overlay);
}

.content {
  position: fixed;
  inset: 0;
  display: grid;
  gap: var(--gap-stack);
  width: min(24rem, 100% - 2 * var(--inset-page));
  height: fit-content;
  max-height: calc(100dvh - 2 * var(--inset-page));
  margin: auto;
  padding: var(--gap-section);
  overflow: auto;
  background: var(--color-surface);
  border-radius: var(--radius-dialog);
}

.actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--gap-inline);
}
</style>
