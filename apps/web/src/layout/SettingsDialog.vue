<script setup lang="ts">
import UiButton from '@/components/ui/UiButton.vue'
import UiDialog from '@/components/ui/UiDialog.vue'
import UiSegmented from '@/components/ui/UiSegmented.vue'
import { useTheme } from '@/composables/useTheme.ts'

const { theme } = useTheme()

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
  </UiDialog>
</template>
