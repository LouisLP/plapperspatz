import { ownWordId } from '@plapperspatz/core'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { router } from '@/router.ts'
import { KIND_LABELS, KINDS } from '@/vocab/kinds.ts'
import GrammarHint from './GrammarHint.vue'
import VocabPreview from './VocabPreview.vue'
import WordType from './WordType.vue'

const global = {
  plugins: [router],
}

enableAutoUnmount(afterEach)

async function cardText(): Promise<string> {
  const card = await vi.waitFor(() => {
    const element = document.querySelector('[role=dialog]')
    expect(element).not.toBeNull()
    return element!
  })
  return card.textContent.replace(/\s+/g, ' ')
}

describe('word type', () => {
  it.each(KINDS)('shows an icon and label for %s', (kind) => {
    const type = mount(WordType, {
      props: { kind },
    })
    expect(type.text()).toBe(KIND_LABELS[kind])
    expect(type.find('svg').exists()).toBe(true)
  })
})

describe('vocab preview', () => {
  it('shows an own noun with its article, plural and meaning', async () => {
    const preview = mount(VocabPreview, {
      attachTo: document.body,
      global,
      props: {
        vocab: {
          id: ownWordId('spatz'),
          status: 'own',
          kind: 'noun',
          german: 'Spatz',
          gender: 'der',
          plural: 'Spatzen',
          english: 'sparrow',
          example: null,
        },
      },
    })
    expect(preview.get('button').text()).toBe('der\u00A0Spatz')
    await preview.get('button').trigger('click')
    const text = await cardText()
    for (const part of [
      'der Spatz',
      'die Spatzen',
      'sparrow',
      'Yours',
    ])
      expect(text).toContain(part)
  })
})

describe('grammar hint', () => {
  it('explains the perfect tense and links to its reference page', async () => {
    const hint = mount(GrammarHint, {
      attachTo: document.body,
      global,
      props: { id: 'perfect-tense' },
    })
    await hint.get('button').trigger('click')
    expect(await cardText()).toContain('haben or sein')
    expect(document.querySelector('[role=dialog] a')?.getAttribute('href')).toMatch(/\/reference\/perfect-tense$/)
  })
})
