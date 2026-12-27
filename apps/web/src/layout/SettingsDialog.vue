<script setup lang="ts">
import UiButton from '@/components/ui/UiButton.vue'
import UiDialog from '@/components/ui/UiDialog.vue'
import UiSegmented from '@/components/ui/UiSegmented.vue'
import UiSlider from '@/components/ui/UiSlider.vue'
import { LIMIT_RANGES, useLimits } from '@/composables/useLimits.ts'
import { useTheme } from '@/composables/useTheme.ts'
import AccountSettings from './AccountSettings.vue'

const { theme } = useTheme()
const { limits } = useLimits()

const themes = [
  { value: 'system', label: 'System' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
] as const
</script>

<template>
  <UiDialog title="Settings">
    <template #trigger>
      <UiButton variant="quiet">
        Settings
      </UiButton>
    </template>
    <UiSegmented v-model="theme" label="Theme" :options="themes" />
    <UiSlider
      :model-value="limits.reviews"
      label="Reviews per session"
      v-bind="LIMIT_RANGES.reviews"
      @update:model-value="limits = { ...limits, reviews: $event }"
    />
    <UiSlider
      :model-value="limits.newCards"
      label="New cards per session"
      v-bind="LIMIT_RANGES.newCards"
      @update:model-value="limits = { ...limits, newCards: $event }"
    />
    <AccountSettings />
  </UiDialog>
</template>
