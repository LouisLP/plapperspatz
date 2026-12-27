import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    projects: [
      {
        test: { name: 'core', root: 'packages/core' },
      },
      {
        test: { name: 'content', root: 'packages/content' },
      },
      'apps/web',
      {
        test: { name: 'tools', root: 'tools' },
      },
    ],
  },
})
