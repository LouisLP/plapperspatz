<script setup lang="ts">
import {
  DialogClose,
  DialogContent,
  DialogOverlay,
  DialogPortal,
  DialogRoot,
  DialogTitle,
  DialogTrigger,
} from 'reka-ui'
import UiButton from './UiButton.vue'

const { title } = defineProps<{ title: string }>()

const open = defineModel<boolean>('open', { default: false })
</script>

<template>
  <DialogRoot v-model:open="open">
    <DialogTrigger as-child>
      <slot name="trigger" />
    </DialogTrigger>
    <DialogPortal>
      <DialogOverlay class="overlay" />
      <DialogContent class="content" :aria-describedby="undefined">
        <DialogTitle>{{ title }}</DialogTitle>
        <slot />
        <DialogClose as-child>
          <UiButton>Done</UiButton>
        </DialogClose>
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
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
</style>
