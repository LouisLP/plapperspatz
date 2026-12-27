import type { Content } from '@plapperspatz/content'
import type { VueWrapper } from '@vue/test-utils'
import { flushPromises, mount } from '@vue/test-utils'
import { IDBFactory } from 'fake-indexeddb'
import content from 'virtual:content'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import 'fake-indexeddb/auto'

vi.mock('virtual:content', () => {
  const shared = { kind: 'phrase', level: 'A2', status: 'draft' } as const
  const content: Content = {
    vocab: [
      {
        ...shared,
        id: 'seit-gestern',
        german: 'seit gestern',
        english: 'since yesterday',
        example: { german: 'Es regnet seit gestern.', english: 'It has been raining since yesterday.' },
      },
      {
        ...shared,
        id: 'bis-bald',
        german: 'bis bald',
        english: 'see you soon',
        example: { german: 'Tschüss, bis bald!', english: 'Bye, see you soon!' },
      },
    ],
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

async function storedReviews() {
  const { readReviews } = await import('@/storage.ts')
  return readReviews()
}

async function press(key: string): Promise<void> {
  await app.get('.flashcard').trigger('keydown', { key })
}

async function answer(key: string): Promise<void> {
  const reviewed = (await storedReviews()).length
  await press(' ')
  await press(key)
  await vi.waitFor(async () => expect(await storedReviews()).toHaveLength(reviewed + 1))
  await flushPromises()
}

function waitForText(text: string): Promise<void> {
  return vi.waitFor(() => expect(app.text()).toContain(text))
}

describe('a session', () => {
  const [first, second] = content.vocab

  beforeEach(() => {
    vi.stubGlobal('indexedDB', new IDBFactory())
  })

  afterEach(() => app.unmount())

  it('hides the answer until the card is flipped', async () => {
    await openApp('/session')
    await waitForText(first!.german)
    expect(app.text()).not.toContain(first!.english)

    await press('3')
    expect(app.text()).not.toContain(first!.english)

    await press(' ')
    expect(app.text()).toContain(first!.english)
    expect(app.text()).toContain(first!.example.german)
    expect(await storedReviews()).toEqual([])
  })

  it('stores one review per answer and picks up where it was left', async () => {
    await openApp('/session')
    await waitForText(first!.german)
    await answer('4')
    await waitForText(second!.german)

    expect(await storedReviews()).toMatchObject([
      { vocabId: first!.id, direction: 'recognise', rating: 'easy' },
    ])

    app.unmount()
    await openApp('/session')
    await waitForText(second!.german)
    expect(app.text()).toContain(`${content.vocab.length - 1} to go`)
  })

  it('ends on Today once every card is done', async () => {
    await openApp('/')
    await waitForText(`${content.vocab.length} cards are waiting`)

    app.unmount()
    await openApp('/session')
    for (const { german } of content.vocab) {
      await waitForText(german)
      await answer('4')
    }
    await waitForText('That\'s it for today')
  })

  it('says so when a review cannot be stored', async () => {
    await openApp('/session')
    await waitForText(first!.german)
    vi.spyOn(IDBObjectStore.prototype, 'add').mockImplementationOnce(() => {
      throw new DOMException('Full', 'QuotaExceededError')
    })
    await press(' ')
    await press('3')
    await waitForText('can\'t be read or saved')
  })
})
