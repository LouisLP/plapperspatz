import type { Content } from '@plapperspatz/content'
import type { VueWrapper } from '@vue/test-utils'
import { plainText } from '@plapperspatz/content'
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
        example: {
          german: [
            'Es regnet seit gestern, ',
            { text: 'bis bald', vocab: 'bis-bald' },
            '!',
          ],
          english: 'It has been raining since yesterday.',
        },
      },
      {
        ...shared,
        id: 'bis-bald',
        german: 'bis bald',
        english: 'see you soon',
        example: {
          german: [
            'Tschüss, bis bald! Es regnet ',
            { text: 'seit gestern', vocab: 'seit-gestern' },
            '.',
          ],
          english: 'Bye, see you soon!',
        },
      },
    ],
    lessons: [
      {
        id: 'saying-goodbye',
        level: 'A2',
        status: 'draft',
        title: { german: 'Bis bald', english: 'See you soon' },
        icon: 'confetti',
        situation: 'You leave a party and say goodbye.',
        dialogue: [
          {
            speaker: 'Du',
            german: ['Bis bald!'],
            english: 'See you soon!',
          },
        ],
        vocab: ['bis-bald'],
        grammar: {
          explanation: [
            { text: 'Bald means soon.', focused: false },
          ],
          blocks: [
            {
              kind: 'callout',
              tone: 'tip',
              text: [
                { text: 'Say it out loud.', focused: false },
              ],
            },
          ],
          reference: 'none',
        },
        exercises: [
          { kind: 'build', english: 'See you soon, Jonas!', german: 'Bis bald, Jonas!' },
          {
            kind: 'gap',
            sentence: 'Es regnet ___ gestern.',
            answer: 'seit',
            hint: 'since',
          },
        ],
      },
    ],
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
    expect(app.text()).toContain(plainText(first!.example.german))
    expect(await storedReviews()).toEqual([])
  })

  it('only previews vocab in an example once its card is done', async () => {
    const marks = () => app.findAll('.answer [role=button]').map(mark => mark.text())

    await openApp('/session')
    await waitForText(first!.german)
    await press(' ')
    expect(app.get('.answer').text()).toContain('bis bald')
    expect(marks()).toEqual([])

    await press('4')
    await waitForText(second!.german)
    expect(marks()).toEqual([])
    await vi.waitFor(() => expect(app.find('.answer').exists()).toBe(false))
    await press(' ')
    expect(marks()).toEqual(['seit gestern'])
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
    await openApp('/')
    await waitForText('Continue session')

    app.unmount()
    await openApp('/session')
    await waitForText(second!.german)
    expect(app.text()).toContain(`${content.vocab.length - 1} to go`)
    expect(app.get('[role=progressbar]').attributes()).toMatchObject({
      'aria-valuenow': '1',
      'aria-valuemax': `${content.vocab.length}`,
    })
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
    expect(app.get('.hero img').attributes('src')).toContain('sparrow-asleep')
    expect(app.get('.next-lesson a').attributes('href')).toContain('/lessons/saying-goodbye')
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

describe('finishing a lesson', () => {
  const [seitGestern, bisBald] = content.vocab

  beforeEach(() => {
    vi.stubGlobal('indexedDB', new IDBFactory())
  })

  afterEach(() => app.unmount())

  const exercise = (index: number) => app.findAll('form')[index]!
  const button = (text: string) => app.findAll('button').find(entry => entry.text() === text)

  async function submit(index: number, answer: string): Promise<void> {
    await exercise(index).get('input').setValue(answer)
    await exercise(index).trigger('submit')
  }

  async function openExercises(): Promise<void> {
    await openApp('/lessons/saying-goodbye/exercises')
    await vi.waitFor(() => expect(app.findAll('form')).toHaveLength(2))
    await flushPromises()
  }

  it('shows what differs and lets an exercise be tried again', async () => {
    await openExercises()
    await submit(0, 'Bis morgen, Jonas')
    expect(exercise(0).text()).toContain('Not quite')
    expect(exercise(0).get('img').attributes()).toMatchObject({
      src: expect.stringContaining('sparrow-wrong'),
      alt: '',
    })
    expect(exercise(0).findAll('del').map(part => part.text())).toEqual(['morgen,'])
    expect(exercise(0).findAll('ins').map(part => part.text())).toEqual(['bald,'])

    await button('Try again')!.trigger('click')
    expect(exercise(0).get('input').element.value).toBe('')
    expect(exercise(0).text()).not.toContain('Not quite')

    await submit(0, 'bis bald, jonas')
    expect(exercise(0).text()).toContain('Correct!')
    expect(exercise(0).get('img').attributes('src')).toContain('sparrow-right')
    expect(exercise(0).text()).toContain('Watch the capitalisation: Bis, Jonas')
    expect(await storedReviews()).toEqual([])
  })

  it('fills the gap once the answer is checked', async () => {
    await openExercises()
    expect(exercise(1).find('[aria-label="gap"]').exists()).toBe(true)
    expect(exercise(1).text()).not.toContain('seit')

    await submit(1, 'vor')
    expect(exercise(1).find('[aria-label="gap"]').exists()).toBe(false)
    expect(exercise(1).text()).toContain('Es regnet seit gestern.')
  })

  it('ignores an empty answer', async () => {
    await openExercises()
    await submit(0, ' ')
    expect(exercise(0).text()).not.toContain('Not quite')
  })

  it('types a German letter where the cursor is', async () => {
    await openExercises()
    const input = exercise(0).get('input')
    await input.setValue('schn')
    input.element.setSelectionRange(3, 3)
    await exercise(0).findAll('button').find(entry => entry.text() === 'ö')!.trigger('click')
    await flushPromises()

    expect(input.element.value).toBe('schön')
    expect(input.element.selectionStart).toBe(4)
    expect(document.activeElement).toBe(input.element)
  })

  it('keeps answers while looking back at an earlier step', async () => {
    await openExercises()
    await submit(0, 'Bis bald, Jonas')
    const { router } = await import('@/router.ts')
    await router.push('/lessons/saying-goodbye/grammar')
    await flushPromises()
    expect(app.findAll('form')).toHaveLength(0)
    await router.push('/lessons/saying-goodbye/exercises')
    await flushPromises()
    expect(exercise(0).text()).toContain('Correct!')
  })

  it('is remembered, brings its vocab to the front and is not offered again', async () => {
    await openExercises()
    await submit(0, 'Bis bald, Jonas')
    expect(button('Finish lesson')).toBeUndefined()
    await submit(1, 'vor')
    await waitForText('Finish lesson')
    await button('Finish lesson')!.trigger('click')
    await waitForText('Lesson finished')

    const { readFinishedLessons } = await import('@/storage.ts')
    expect(await readFinishedLessons()).toMatchObject([
      { lessonId: 'saying-goodbye' },
    ])
    expect(await storedReviews()).toEqual([])

    app.unmount()
    await openExercises()
    await waitForText('Lesson finished')

    app.unmount()
    await openApp('/session')
    for (const vocab of [bisBald, seitGestern]) {
      await waitForText(vocab!.german)
      await answer('4')
    }
    await waitForText('That\'s it for today')
    expect(app.find('.next-lesson').exists()).toBe(false)

    app.unmount()
    await openApp('/lessons')
    await waitForText('Finished')
  })

  it('keeps reviews stored before lessons could be finished', async () => {
    const { openDB } = await import('idb')
    const old = await openDB('plapperspatz', 1, {
      upgrade: db => void db.createObjectStore('reviews', { keyPath: 'id' }),
    })
    await old.add('reviews', { id: 'old' })
    old.close()

    await openExercises()
    expect(await storedReviews()).toEqual([
      { id: 'old' },
    ])
    await submit(0, 'Bis bald, Jonas')
    await submit(1, 'seit')
    await waitForText('Finish lesson')
  })
})
