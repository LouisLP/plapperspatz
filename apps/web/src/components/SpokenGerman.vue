<script setup lang="ts">
import { onBeforeUnmount, onDeactivated } from 'vue'
import { useSpeech } from '@/composables/useSpeech.ts'
import UiIcon from './ui/UiIcon.vue'

const { german } = defineProps<{ german: string }>()

const { canSpeak, speak, stop } = useSpeech()

onBeforeUnmount(stop)
onDeactivated(stop)
</script>

<template>
  <div>
    <slot />
    <button v-if="canSpeak" class="listen" type="button" aria-label="Listen" @click="speak(german)">
      <UiIcon name="speaker" />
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
</style>
