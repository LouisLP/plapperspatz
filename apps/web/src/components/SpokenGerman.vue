<script setup lang="ts">
import { onBeforeUnmount, onDeactivated } from 'vue'
import { useSpeech } from '@/composables/useSpeech.ts'

const { german } = defineProps<{ german: string }>()

const { canSpeak, speak, stop } = useSpeech()

onBeforeUnmount(stop)
onDeactivated(stop)
</script>

<template>
  <div>
    <slot />
    <button v-if="canSpeak" class="listen" type="button" aria-label="Listen" @click="speak(german)">
      <svg class="icon" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5Z" />
        <path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11" />
      </svg>
    </button>
  </div>
</template>

<style scoped>
:slotted(*) {
  display: inline;
}

.listen {
  display: inline-grid;
  place-items: center;
  width: var(--control-height);
  height: var(--control-height);
  margin-block: calc((1lh - var(--control-height)) / 2);
  margin-inline: calc((var(--icon-size) - var(--control-height)) / 2 + var(--gap-inline))
    calc((var(--icon-size) - var(--control-height)) / 2);
  vertical-align: middle;
  border-radius: var(--radius-control);
  color: var(--color-text-muted);
}

.listen:hover {
  background: var(--color-surface-muted);
  color: var(--color-text);
}

.icon {
  width: var(--icon-size);
  height: var(--icon-size);
  fill: none;
  stroke: currentcolor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}
</style>
