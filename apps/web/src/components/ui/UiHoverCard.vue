<script setup lang="ts">
import { PopoverContent, PopoverPortal, PopoverRoot, PopoverTrigger } from 'reka-ui'
import { onBeforeUnmount, ref, useTemplateRef } from 'vue'

const { inline = false } = defineProps<{ inline?: boolean }>()

const HOVER_DELAY = 300

const open = ref(false)
const openedBy = ref<'hover' | 'press'>('press')
const card = useTemplateRef('card')

let timer: ReturnType<typeof setTimeout> | undefined
let justEntered = false

function cancelTimer(): void {
  clearTimeout(timer)
}

function setOpen(value: boolean): void {
  cancelTimer()
  openedBy.value = 'press'
  open.value = value
}

function onPointerEnter(): void {
  cancelTimer()
  justEntered = true
}

function onPointerMove(event: PointerEvent): void {
  if (event.pointerType === 'touch' || !justEntered)
    return
  justEntered = false
  if (open.value)
    return
  timer = setTimeout(() => {
    openedBy.value = 'hover'
    open.value = true
  }, HOVER_DELAY)
}

function onPointerLeave(event: PointerEvent): void {
  if (event.pointerType === 'touch')
    return
  cancelTimer()
  if (!open.value || openedBy.value === 'press')
    return
  timer = setTimeout(() => {
    open.value = false
  }, HOVER_DELAY)
}

function keepOpen(): void {
  cancelTimer()
  openedBy.value = 'press'
}

function onTriggerClick(event: MouseEvent): void {
  if (!open.value || openedBy.value === 'press')
    return
  event.stopPropagation()
  keepOpen()
  card.value?.focus()
}

function onTriggerKeydown(event: KeyboardEvent): void {
  if (!inline || !['Enter', ' '].includes(event.key))
    return
  event.preventDefault()
  if (!event.repeat && event.currentTarget instanceof HTMLElement)
    event.currentTarget.click()
}

function onOpenAutoFocus(event: Event): void {
  event.preventDefault()
  if (openedBy.value === 'press')
    card.value?.focus()
}

function onCloseAutoFocus(event: Event): void {
  if (openedBy.value === 'hover')
    event.preventDefault()
}

onBeforeUnmount(cancelTimer)
</script>

<template>
  <PopoverRoot :open="open" @update:open="setOpen">
    <PopoverTrigger as-child :as="inline ? 'span' : 'button'">
      <component
        :is="inline ? 'span' : 'button'"
        class="trigger"
        :class="{ inline }"
        :role="inline ? 'button' : undefined"
        :tabindex="inline ? 0 : undefined"
        @keydown="onTriggerKeydown"
        @click.capture="onTriggerClick"
        @pointerenter="onPointerEnter"
        @pointermove="onPointerMove"
        @pointerleave="onPointerLeave"
      >
        <slot name="trigger" />
      </component>
    </PopoverTrigger>
    <PopoverPortal>
      <PopoverContent
        align="start"
        :collision-padding="16"
        @open-auto-focus="onOpenAutoFocus"
        @close-auto-focus="onCloseAutoFocus"
      >
        <div
          ref="card"
          class="card"
          tabindex="-1"
          @pointerenter="cancelTimer"
          @pointerleave="onPointerLeave"
          @pointerdown="keepOpen"
        >
          <div class="body">
            <slot />
          </div>
          <div v-if="$slots.footer" class="footer">
            <slot name="footer" />
          </div>
        </div>
      </PopoverContent>
    </PopoverPortal>
  </PopoverRoot>
</template>

<style scoped>
.trigger {
  display: inline-flex;
  align-items: center;
  gap: var(--gap-inline);
  max-width: 100%;
  min-height: var(--control-height);
  text-align: start;
  text-decoration: underline dotted;
  text-underline-offset: 0.25em;
}

.trigger.inline {
  display: inline;
  cursor: pointer;
}

.trigger:hover,
.trigger[data-state='open'] {
  text-decoration-style: solid;
}

.card {
  width: max-content;
  max-width: min(var(--width-hover-card), var(--reka-popover-content-available-width));
  max-height: var(--reka-popover-content-available-height);
  overflow: auto;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-card);
  box-shadow: var(--shadow-floating);
}

.body {
  display: grid;
  justify-items: start;
  gap: var(--gap-inline);
  padding: var(--inset-card);
}

.footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--gap-stack);
  padding: var(--inset-control);
  background: var(--color-surface-muted);
  border-top: 1px solid var(--color-border);
}
</style>
