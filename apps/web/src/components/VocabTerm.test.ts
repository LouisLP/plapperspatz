import type { Vocab } from '@plapperspatz/content'
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import VocabTerm from './VocabTerm.vue'

const shared = {
  id: 'heizung',
  level: 'A2',
  status: 'draft',
  english: 'heating',
  example: {
    german: ['Die Heizung ist kalt.'],
    english: 'The heating is cold.',
  },
} as const

function textOf(vocab: Vocab): string {
  return mount(VocabTerm, {
    props: { vocab },
  }).text().replace(/\s+/g, ' ')
}

describe('vocabTerm', () => {
  it('always shows a noun with its article', () => {
    expect(textOf({
      ...shared,
      kind: 'noun',
      german: 'Heizung',
      gender: 'die',
      plural: 'Heizungen',
    }))
      .toBe('die Heizung')
  })

  it('shows other words on their own', () => {
    expect(textOf({ ...shared, kind: 'phrase', german: 'seit gestern' })).toBe('seit gestern')
  })
})
