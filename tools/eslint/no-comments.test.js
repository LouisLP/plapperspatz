import { Linter } from 'eslint'
import { describe, expect, it } from 'vitest'
import * as vueParser from 'vue-eslint-parser'
import noComments from './no-comments.js'

const linter = new Linter()

function countProblems(code, filename) {
  return linter.verify(code, [
    {
      files: ['**/*.js', '**/*.vue'],
      languageOptions: filename.endsWith('.vue')
        ? { parser: vueParser }
        : {},
      plugins: {
        local: {
          rules: { 'no-comments': noComments },
        },
      },
      rules: { 'local/no-comments': 'error' },
    },
  ], filename).length
}

describe('no-comments', () => {
  it('rejects a plain comment', () => {
    expect(countProblems('// adds one\nlet a = 1', 'a.js')).toBe(1)
  })

  it('allows a comment that links to its source', () => {
    expect(countProblems('// Safari bug: https://bugs.webkit.org/1\nlet a = 1', 'a.js')).toBe(0)
  })

  it('covers the script, template and style of a Vue file', () => {
    const code = `<script>
// one
let a = 1
</script>
<template><!-- two --><p /></template>
<style>/* three */</style>`
    expect(countProblems(code, 'a.vue')).toBe(3)
  })
})
