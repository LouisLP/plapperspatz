import type { Content } from '@plapperspatz/content'
import type { OwnWordId, Review } from '@plapperspatz/core'
import type { VueWrapper } from '@vue/test-utils'
import { currentOwnVocab, mergeReviews, ownWordId } from '@plapperspatz/core'
import { DOMWrapper, flushPromises, mount } from '@vue/test-utils'
import { IDBFactory } from 'fake-indexeddb'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import 'fake-indexeddb/auto'

vi.mock('virtual:content', () => {
  const content: Content = {
    vocab: ['eins', 'zwei', 'drei'].map(id => ({
      id,
      kind: 'phrase',
      level: 'A2',
      status: 'draft',
      german: id,
      english: `english ${id}`,
      example: { german: id, english: id },
    })),
    lessons: [],
    references: [],
  }
  return { default: content }
})

interface Row {
  readonly id: string
  readonly position: number
}

interface Device {
  readonly indexedDB: IDBFactory
  readonly saved: Map<string, string>
}

const PASSWORD = 'plapper'

const server = {
  mode: 'online' as 'online' | 'offline' | 'refusing' | 'garbled',
  tables: new Map<string, Row[]>(),
}

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json', 'x-supabase-api-version': '2024-01-01' },
  })
}

async function respond(input: string | URL | Request, init?: RequestInit): Promise<Response> {
  if (server.mode === 'offline')
    throw new TypeError('Failed to fetch')

  const request = new Request(input, init)
  const url = new URL(request.url)

  if (url.pathname === '/auth/v1/token') {
    const { password } = await request.json()
    return password === PASSWORD
      ? json({
          access_token: 'access',
          refresh_token: 'refresh',
          token_type: 'bearer',
          expires_in: 3600,
          user: { id: 'owner' },
        })
      : json({ code: 'invalid_credentials', message: 'Invalid login credentials' }, 400)
  }
  if (url.pathname === '/auth/v1/logout')
    return new Response(null, { status: 204 })

  if (server.mode === 'refusing')
    return json({ message: 'no' }, 400)

  const table = url.pathname.replace('/rest/v1/', '')
  const rows = server.tables.get(table) ?? []
  if (request.method === 'POST') {
    const sent: readonly Row[] = await request.json()
    const fresh = sent.filter(({ id }) => !rows.some(row => row.id === id))
    server.tables.set(table, [
      ...rows,
      ...fresh.map((row, index) => ({ ...row, position: rows.length + index + 1 })),
    ])
    return new Response(null, { status: 201 })
  }
  if (server.mode === 'garbled') {
    return json([
      { id: 1 },
    ])
  }
  const after = Number(url.searchParams.get('position')?.replace('gt.', ''))
  return json(rows.filter(({ position }) => position > after).slice(0, Number(url.searchParams.get('limit'))))
}

let app: VueWrapper | undefined
let current: Device | undefined

function newDevice(): Device {
  return {
    indexedDB: new IDBFactory(),
    saved: new Map(),
  }
}

function leaveDevice(): void {
  app?.unmount()
  app = undefined
  if (current) {
    current.saved.clear()
    for (let index = 0; index < localStorage.length; index++) {
      const key = localStorage.key(index)!
      current.saved.set(key, localStorage.getItem(key)!)
    }
  }
  localStorage.clear()
}

async function pickUp(device: Device): Promise<void> {
  leaveDevice()
  current = device
  device.saved.forEach((value, key) => localStorage.setItem(key, value))
  vi.stubGlobal('indexedDB', device.indexedDB)
  vi.resetModules()
  const [{ default: App }, { router }] = await Promise.all([import('@/App.vue'), import('@/router.ts')])
  await router.push('/')
  app = mount(App, {
    attachTo: document.body,
    global: {
      plugins: [router],
    },
  })
  await vi.waitFor(() => expect(app!.text()).toMatch(/waiting|That's it/))
  await app.findAll('button').find(button => button.text() === 'Settings')!.trigger('click')
  await flushPromises()
}

function waitForSettings(text: string): Promise<void> {
  return vi.waitFor(() => expect(document.querySelector('[role=dialog]')?.textContent).toContain(text), 5000)
}

async function logIn(password = PASSWORD): Promise<void> {
  await waitForSettings('Password')
  const dialog = new DOMWrapper(document.querySelector('[role=dialog]')!)
  await dialog.get('input[type=email]').setValue('spatz@example.com')
  await dialog.get('input[type=password]').setValue(password)
  await dialog.get('form').trigger('submit')
}

async function review(vocabId: string, reviewedAt: string): Promise<void> {
  const { addReview } = await import('@/storage.ts')
  await addReview({
    id: crypto.randomUUID(),
    vocabId,
    direction: 'recognise',
    rating: 'easy',
    reviewedAt,
  })
}

async function changeWord(vocabId: OwnWordId, german: string | null): Promise<void> {
  const { useOwnWords } = await import('@/composables/useOwnWords.ts')
  const word = german === null
    ? null
    : {
        kind: 'noun' as const,
        german,
        gender: 'der' as const,
        plural: null,
        english: 'nonsense',
        example: null,
      }
  expect(await useOwnWords().change(vocabId, word)).toBe('saved')
}

async function ownGerman(): Promise<readonly string[]> {
  const { readOwnWordChanges } = await import('@/storage.ts')
  return currentOwnVocab(await readOwnWordChanges()).map(({ german }) => german)
}

async function storedReviews(): Promise<readonly Review[]> {
  const { readReviews } = await import('@/storage.ts')
  return readReviews()
}

function comeOnline(): void {
  server.mode = 'online'
  window.dispatchEvent(new Event('online'))
}

function rowsIn(table: string): number {
  return server.tables.get(table)?.length ?? 0
}

describe('sync', () => {
  beforeEach(() => {
    server.mode = 'online'
    server.tables.clear()
    vi.stubEnv('VITE_SUPABASE_URL', 'https://sync.example.com')
    vi.stubEnv('VITE_SUPABASE_PUBLISHABLE_KEY', 'publishable')
    vi.stubGlobal('fetch', vi.fn(respond))
  })

  afterEach(() => {
    leaveDevice()
    current = undefined
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
  })

  it('offers no login while no project is configured', async () => {
    vi.stubEnv('VITE_SUPABASE_URL', '')
    await pickUp(newDevice())
    expect(document.querySelector('[role=dialog]')?.textContent).not.toContain('Log in')
    expect(fetch).not.toHaveBeenCalled()
  })

  it('keeps and uploads the progress made before the first login', async () => {
    await pickUp(newDevice())
    await review('eins', new Date().toISOString())
    const { addFinishedLesson } = await import('@/storage.ts')
    await addFinishedLesson({
      id: crypto.randomUUID(),
      lessonId: 'heating',
      finishedAt: '2026-01-01T08:00:00.000Z',
    })
    await logIn()
    await waitForSettings('Your progress is synced.')
    expect(await storedReviews()).toHaveLength(1)
    expect([
      rowsIn('reviews'),
      rowsIn('finished_lessons'),
    ]).toEqual([1, 1])

    await pickUp(newDevice())
    await logIn()
    await waitForSettings('Your progress is synced.')
    const { readFinishedLessons } = await import('@/storage.ts')
    expect(await readFinishedLessons()).toMatchObject([
      { lessonId: 'heating' },
    ])
    await vi.waitFor(() => expect(app!.text()).toContain('2 cards are waiting'))
  })

  it('gives two devices that practised offline the same reviews and schedule', async () => {
    const phone = newDevice()
    const laptop = newDevice()
    for (const device of [phone, laptop]) {
      await pickUp(device)
      await logIn()
      await waitForSettings('Your progress is synced.')
    }

    server.mode = 'offline'
    await review('eins', '2026-01-02T08:00:00.000Z')
    await review('zwei', '2026-01-02T08:01:00.000Z')
    await pickUp(phone)
    await waitForSettings('can\'t be reached')
    await review('eins', '2026-01-01T08:00:00.000Z')
    comeOnline()
    await waitForSettings('Your progress is synced.')

    await pickUp(laptop)
    await waitForSettings('Your progress is synced.')
    const onLaptop = await storedReviews()
    await pickUp(phone)
    await vi.waitFor(async () => expect(await storedReviews()).toHaveLength(3), 5000)
    expect(onLaptop).toHaveLength(3)
    expect(mergeReviews(await storedReviews())).toEqual(mergeReviews(onLaptop))
  })

  it('brings own words added, edited and deleted offline to the other device', async () => {
    const quatsch = ownWordId(crypto.randomUUID())
    const unsinn = ownWordId(crypto.randomUUID())
    const phone = newDevice()
    const laptop = newDevice()
    await pickUp(phone)
    await logIn()
    await waitForSettings('Your progress is synced.')
    server.mode = 'offline'
    await changeWord(quatsch, 'Qatsch')
    await changeWord(unsinn, 'Unsinn')
    expect(await ownGerman()).toEqual(['Unsinn', 'Qatsch'])
    expect(rowsIn('own_words')).toBe(0)
    comeOnline()
    await vi.waitFor(() => expect(rowsIn('own_words')).toBe(2), 5000)

    await pickUp(laptop)
    await logIn()
    await waitForSettings('Your progress is synced.')
    expect(await ownGerman()).toEqual(['Unsinn', 'Qatsch'])
    await changeWord(quatsch, 'Quatsch')
    await changeWord(unsinn, null)
    await vi.waitFor(() => expect(rowsIn('own_words')).toBe(4), 5000)

    await pickUp(phone)
    await vi.waitFor(async () => expect(await ownGerman()).toEqual(['Quatsch']), 5000)
  })

  it('tries again by itself after a problem', async () => {
    server.mode = 'refusing'
    await pickUp(newDevice())
    await logIn()
    await waitForSettings('turned this device\'s progress away')
    server.mode = 'online'
    await waitForSettings('Your progress is synced.')
  })

  it('says so when synced progress makes no sense', async () => {
    server.mode = 'garbled'
    await pickUp(newDevice())
    await logIn()
    await waitForSettings('can\'t be read')
  })

  it('says why a login failed', async () => {
    await pickUp(newDevice())
    await logIn('falsch')
    await waitForSettings('That email and password don\'t match.')
    server.mode = 'offline'
    await logIn()
    await waitForSettings('Check your connection')
  })

  it('keeps progress on the device after logging out', async () => {
    await pickUp(newDevice())
    await review('eins', '2026-01-01T08:00:00.000Z')
    await logIn()
    await waitForSettings('Your progress is synced.')
    const button = Array.from(document.querySelectorAll('button')).find(({ textContent }) => textContent?.trim() === 'Log out')
    button!.click()
    await waitForSettings('Password')
    expect(await storedReviews()).toHaveLength(1)
  })
})
