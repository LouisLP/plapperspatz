import { ref, watchEffect } from 'vue'

export const THEMES = ['system', 'light', 'dark'] as const

export type Theme = typeof THEMES[number]

const STORAGE_KEY = 'plapperspatz:theme'

function storedTheme(): Theme {
  const stored = localStorage.getItem(STORAGE_KEY)
  return THEMES.find(theme => theme === stored) ?? 'system'
}

const theme = ref<Theme>(storedTheme())

watchEffect(() => {
  localStorage.setItem(STORAGE_KEY, theme.value)
  document.documentElement.dataset.theme = theme.value
})

export function useTheme() {
  return { theme }
}
