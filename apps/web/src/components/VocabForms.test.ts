import type { Vocab } from '@plapperspatz/content'
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import VocabForms from './VocabForms.vue'

const milk = {
  id: 'milch',
  kind: 'noun',
  level: 'A1',
  status: 'draft',
  german: 'Milch',
  gender: 'die',
  plural: null,
  english: 'milk',
  example: {
    german: ['Die Milch ist leer.'],
    english: 'We are out of milk.',
  },
} as const satisfies Vocab

describe('vocabForms', () => {
  it('shows the plural of a noun with its article', () => {
    const vocab = { ...milk, plural: 'Milche' }
    expect(mount(VocabForms, {
      props: { vocab },
    }).text()).toBe('Plural die Milche')
  })

  it('says when a noun has no plural', () => {
    expect(mount(VocabForms, {
      props: { vocab: milk },
    }).text()).toBe('No plural')
  })
})
