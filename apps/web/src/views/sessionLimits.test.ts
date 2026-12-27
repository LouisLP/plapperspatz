import type { Content } from '@plapperspatz/content'
import type { Direction } from '@plapperspatz/core'
import type { VueWrapper } from '@vue/test-utils'
import { DOMWrapper, flushPromises, mount } from '@vue/test-utils'
import { IDBFactory } from 'fake-indexeddb'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import 'fake-indexeddb/auto'

vi.mock('virtual:content', () => {
  const content: Content = {
    vocab: Array.from({ length: 12 }, (_, index) => ({
      id: `wort-${index}`,
      kind: 'phrase',
      level: 'A2',
      status: 'draft',
      german: `Wort ${index}.`,
      english: `Word ${index}.`,
      example: { german: `Beispiel ${index}.`, english: `Example ${index}.` },
    })),
    lessons: [],
    references: [],
  }
  return { default: content }
})

let app: VueWrapper

async function openApp(path: string): Promise<void> {
  vi.resetModules()
  const [{ default: App }, { router }] = await Promise.all([import('@/App.vue'), import('@/router.ts')])
  await router.push(path)
  app = mount(App, {
    attachTo: document.body,
    global: {
      plugins: [router],
    },
  })
}

function waitForText(text: string): Promise<void> {
  return vi.waitFor(() => expect(app.text()).toContain(text))
}

async function learn(index: number, daysAgo: number, direction: Direction): Promise<void> {
  const { addReview } = await import('@/storage.ts')
  const reviewedAt = new Date()
  reviewedAt.setDate(reviewedAt.getDate() - daysAgo)
  await addReview({
    id: crypto.randomUUID(),
    vocabId: `wort-${index}`,
    direction,
    rating: 'easy',
    reviewedAt: reviewedAt.toISOString(),
  })
}

async function learnElevenVocabLongAgo(): Promise<void> {
  for (let index = 0; index < 11; index++)
    await learn(index, 100 - index, 'recognise')
  await learn(10, 50, 'produce')
}

async function openSettings(): Promise<void> {
  await app.findAll('button').find(button => button.text() === 'Settings')!.trigger('click')
  await flushPromises()
}

async function pressOnSlider(label: string, key: string): Promise<void> {
  const slider = Array.from(document.querySelectorAll('[role=slider]')).find((thumb) => {
    const labelId = thumb.getAttribute('aria-labelledby')
    return labelId && document.getElementById(labelId)?.textContent === label
  })
  await new DOMWrapper(slider).trigger('keydown', { key })
  await flushPromises()
}

describe('session limits', () => {
  beforeEach(() => {
    vi.resetModules()
    vi.stubGlobal('indexedDB', new IDBFactory())
    localStorage.clear()
  })

  afterEach(() => app.unmount())

  it('holds as many new cards as Settings says and remembers it', async () => {
    await openApp('/')
    await waitForText('10 cards are waiting')
    await openSettings()
    await pressOnSlider('New cards per session', 'Home')
    await waitForText('That\'s it for today')
    await pressOnSlider('New cards per session', 'ArrowRight')
    await waitForText('1 card is waiting')

    app.unmount()
    await openApp('/')
    await waitForText('1 card is waiting')
  })

  it('falls back to the default when the stored limit makes no sense', async () => {
    localStorage.setItem('plapperspatz:new-card-limit', 'viele')
    await openApp('/')
    await waitForText('10 cards are waiting')
  })

  it('explains postponed cards and introduces new ones only once they fit', async () => {
    localStorage.setItem('plapperspatz:review-limit', '10')
    await learnElevenVocabLongAgo()
    await openApp('/')
    await waitForText('10 cards are waiting')
    expect(app.text()).toContain('1 more card is postponed')

    await openSettings()
    await pressOnSlider('Reviews per session', 'ArrowRight')
    await waitForText('12 cards are waiting')
    expect(app.text()).not.toContain('postponed')
  })

  it('never reveals the answer of a card that a new limit moves to the front', async () => {
    localStorage.setItem('plapperspatz:review-limit', '10')
    await learnElevenVocabLongAgo()
    await openApp('/session')
    await waitForText('Word 10.')
    await app.get('.flashcard').trigger('keydown', { key: ' ' })
    expect(app.text()).toContain('Wort 10.')

    await openSettings()
    await pressOnSlider('Reviews per session', 'ArrowRight')
    await waitForText('Wort 0.')
    expect(app.text()).not.toContain('Word 0.')
  })
})
