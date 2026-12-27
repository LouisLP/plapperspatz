import { ownWordId } from '@plapperspatz/core'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { router } from '@/router.ts'
import { KIND_LABELS, KINDS } from '@/vocab/kinds.ts'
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
  it('keeps its label when only the icon shows', () => {
    const type = mount(WordType, {
      props: { kind: 'noun', compact: true },
    })
    expect(type.text()).toBe('')
    expect(type.get('[role=img]').attributes('aria-label')).toBe('Noun')
  })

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
