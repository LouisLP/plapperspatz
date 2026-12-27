<script setup lang="ts">
import { TooltipContent, TooltipPortal, TooltipProvider, TooltipRoot, TooltipTrigger } from 'reka-ui'
import { ref } from 'vue'

const { text } = defineProps<{ text: string }>()

const open = ref(false)
</script>

<template>
  <TooltipProvider :delay-duration="300">
    <TooltipRoot v-model:open="open" disable-closing-trigger>
      <TooltipTrigger class="trigger" :aria-label="text" @click="open = true">
        <slot />
      </TooltipTrigger>
      <TooltipPortal>
        <TooltipContent :collision-padding="16">
          <div class="tooltip">
            {{ text }}
          </div>
        </TooltipContent>
      </TooltipPortal>
    </TooltipRoot>
  </TooltipProvider>
</template>

<style scoped>
.trigger {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: var(--control-height);
  min-height: var(--control-height);
  color: var(--color-text-muted);
}

.trigger:hover,
.trigger:focus-visible {
  color: var(--color-text);
}

.tooltip {
  max-width: min(var(--width-hover-card), var(--reka-tooltip-content-available-width));
  padding: var(--inset-control);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-control);
  box-shadow: var(--shadow-floating);
  font-size: var(--text-small);
}
</style>
