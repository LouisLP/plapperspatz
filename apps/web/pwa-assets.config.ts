import { defineConfig, minimal2023Preset } from '@vite-pwa/assets-generator/config'

const background = '#fbf6ee'

export default defineConfig({
  images: ['public/sparrow.svg'],
  preset: {
    ...minimal2023Preset,
    maskable: {
      ...minimal2023Preset.maskable,
      resizeOptions: { background },
    },
    apple: {
      ...minimal2023Preset.apple,
      resizeOptions: { background },
    },
  },
})
