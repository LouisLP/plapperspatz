import antfu from '@antfu/eslint-config'
import noComments from './tools/eslint/no-comments.js'

export default antfu(
  {
    vue: true,
    typescript: {
      overrides: { 'ts/no-redeclare': 'off' },
    },
    formatters: { css: true },
    ignores: ['**/CHANGELOG.md'],
  },
  {
    files: ['**/*.{js,ts,vue,css}'],
    plugins: {
      local: {
        rules: { 'no-comments': noComments },
      },
    },
    rules: { 'local/no-comments': 'error' },
  },
)
