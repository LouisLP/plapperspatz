import type { Content } from '@plapperspatz/content'
import type { VueWrapper } from '@vue/test-utils'
import { DOMWrapper, flushPromises, mount } from '@vue/test-utils'
import { IDBFactory } from 'fake-indexeddb'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import 'fake-indexeddb/auto'

vi.mock('virtual:content', () => {
  const content: Content = {
    vocab: [
      {
        id: 'bis-bald',
        kind: 'phrase',
        level: 'A2',
        status: 'draft',
        german: 'bis bald',
        english: 'see you soon',
        example: {
          german: ['Tschüss, bis bald!'],
          english: 'Bye, see you soon!',
        },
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
  await flushPromises()
}

function page(): string {
  return app.get('main').text().replace(/\s+/g, ' ')
}

function waitForPage(text: string): Promise<void> {
  return vi.waitFor(() => expect(page()).toContain(text))
}

async function press(label: string): Promise<void> {
  const button = await vi.waitFor(() => {
    const match = new DOMWrapper(document.body)
      .findAll('main button, main a, [role=alertdialog] button')
      .find(element => element.text().replace(/\s+/g, ' ') === label)
    expect(match, label).toBeDefined()
    return match!
  })
  await button.trigger('click')
  await flushPromises()
}

async function type(label: string, text: string): Promise<void> {
  const field = app.findAll('label').find(element => element.text().startsWith(label))!
  const id = field.attributes('for')
  await (id
    ? app.get(`[id="${id}"]`)
    : field.get('input')).setValue(text)
}

async function save(): Promise<void> {
  await app.get('form').trigger('submit')
  await flushPromises()
}

async function addNoun(): Promise<void> {
  await openApp('/add-word')
  await type('German', ' der Quatsch ')
  await type('English', 'nonsense')
  await press('der')
  await press('No plural')
  await save()
  await waitForPage('2 of 2 shown')
}

describe('own words', () => {
  beforeEach(() => {
    vi.stubGlobal('indexedDB', new IDBFactory())
  })

  afterEach(() => {
    app.unmount()
    vi.unstubAllGlobals()
  })

  it('asks for what is missing, one thing at a time', async () => {
    await openApp('/add-word')
    await save()
    expect(page()).toContain('Add the German word')
    await type('German', 'Spatz')
    await save()
    expect(page()).toContain('Add what it means')
    await type('English', 'sparrow')
    await save()
    expect(page()).toContain('Choose der, die or das')
    await press('der')
    await save()
    expect(page()).toContain('Add the plural')
    await type('Plural', 'die Spatzen')
    await save()
    await waitForPage('der Spatz')
  })

  it('adds a phrase without an article', async () => {
    await openApp('/add-word')
    await type('German', 'na ja')
    await type('English', 'oh well')
    await type('Example', 'Na ja, es geht so.')
    await press('Not a noun')
    await save()
    await waitForPage('na ja')
    await press('na ja')
    await waitForPage('Na ja, es geht so.')
  })

  it('marks a word as yours and finds it by search and type', async () => {
    await addNoun()
    expect(page()).toContain('der Quatsch')
    expect(page()).not.toContain('der der')
    expect(page()).toContain('Your words')
    await press('Noun')
    expect(page()).toContain('1 of 2 shown')
    await app.get('input[type=search]').setValue('nonsense')
    await flushPromises()
    expect(page()).toContain('der Quatsch')
  })

  it('edits a word', async () => {
    await addNoun()
    await press('der Quatsch')
    await press('Edit')
    await waitForPage('Edit word')
    await type('English', 'rubbish')
    await save()
    await waitForPage('rubbish')
    expect(page()).toContain('No plural')
  })

  it('deletes a word only after confirming', async () => {
    await addNoun()
    await press('der Quatsch')
    await press('Delete')
    await press('Cancel')
    expect(page()).toContain('der Quatsch')
    await press('Delete')
    await press('Delete word')
    await waitForPage('1 of 1 shown')
    expect(page()).not.toContain('Quatsch')
  })

  it('comes before other new cards, then unlocks its produce card', async () => {
    await addNoun()
    app.unmount()
    await openApp('/session')
    await waitForPage('2 to go')
    expect(page()).toContain('der Quatsch')

    const { addReview, readOwnWordChanges } = await import('@/storage.ts')
    const [added] = await readOwnWordChanges()
    await addReview({
      id: crypto.randomUUID(),
      vocabId: added!.vocabId,
      direction: 'recognise',
      rating: 'easy',
      reviewedAt: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(),
    })
    app.unmount()
    await openApp('/session')
    await waitForPage('2 to go')
    expect(page()).toContain('nonsense')
    expect(page()).not.toContain('Quatsch')
  })
})
