import type { Content } from '@plapperspatz/content'
import { flushPromises, mount } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import App from '@/App.vue'
import { router } from '@/router.ts'

vi.mock('virtual:content', () => {
  const shared = {
    status: 'draft',
    example: {
      german: ['Ein Beispiel.'],
      english: 'An example.',
    },
  } as const
  const content: Content = {
    vocab: [
      {
        ...shared,
        id: 'tuer',
        kind: 'noun',
        level: 'A1',
        german: 'Tür',
        gender: 'die',
        plural: 'Türen',
        english: 'door',
      },
      {
        ...shared,
        id: 'obst',
        kind: 'noun',
        level: 'A2',
        german: 'Obst',
        gender: 'das',
        plural: null,
        english: 'fruit',
      },
      {
        ...shared,
        id: 'gehen',
        kind: 'verb',
        level: 'A1',
        german: 'gehen',
        present: {
          ich: 'gehe',
          du: 'gehst',
          er: 'geht',
          wir: 'gehen',
          ihr: 'geht',
          sie: 'gehen',
        },
        perfect: 'ist gegangen',
        english: 'to go',
      },
      {
        ...shared,
        id: 'aerger',
        kind: 'noun',
        level: 'A1',
        german: 'Ärger',
        gender: 'der',
        plural: null,
        english: 'trouble',
      },
    ],
    lessons: [
      {
        id: 'at-the-door',
        level: 'A1',
        status: 'draft',
        title: { german: 'An der Tür', english: 'At the door' },
        icon: 'confetti',
        situation: 'Someone rings.',
        dialogue: [
          {
            speaker: 'Du',
            german: ['Hallo!'],
            english: 'Hello!',
          },
        ],
        vocab: ['tuer'],
        grammar: {
          explanation: [
            { text: 'None.', focused: false },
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
          { kind: 'build', english: 'Hello!', german: 'Hallo!' },
        ],
      },
    ],
    references: [],
  }
  return { default: content }
})

async function open(path: string) {
  await router.push(path)
  const app = mount(App, {
    global: {
      plugins: [router],
    },
  })
  await flushPromises()
  return {
    app,
    main: () => app.get('main').text().replace(/\s+/g, ' '),
    terms: () => app.findAll('main li a').map(link => link.text().replace(/\s+/g, ' ')),
    async press(label: string) {
      await app.findAll('main button').find(button => button.text() === label)!.trigger('click')
      await flushPromises()
    },
  }
}

describe('finding vocab', () => {
  beforeEach(() => router.push('/'))

  it('keeps the search in the URL', async () => {
    const { app, terms } = await open('/vocab')
    expect(terms()).toEqual([
      'der Ärger',
      'die Tür',
      'gehen',
      'das Obst',
    ])
    await app.get('input').setValue('tuer')
    await flushPromises()
    expect(terms()).toEqual(['die Tür'])
    expect(router.currentRoute.value.query).toEqual({ search: 'tuer' })
  })

  it('groups vocab by level', async () => {
    const { app } = await open('/vocab')
    expect(app.findAll('main h2').map(heading => heading.text())).toEqual(['A1', 'A2'])
  })

  it('sorts a level by type, then alphabetically', async () => {
    const { terms } = await open('/vocab?level=A1')
    expect(terms()).toEqual(['der Ärger', 'die Tür', 'gehen'])
  })

  it('combines levels and types', async () => {
    const { press, terms } = await open('/vocab')
    await press('A1')
    expect(terms()).toEqual(['der Ärger', 'die Tür', 'gehen'])
    await press('Noun')
    expect(terms()).toEqual(['der Ärger', 'die Tür'])
    await press('A2')
    expect(terms()).toEqual(['der Ärger', 'die Tür', 'das Obst'])
    expect(router.currentRoute.value.fullPath).toBe('/vocab?level=A1&level=A2&type=noun')
  })

  it('restores filters from the URL and ignores unknown ones', async () => {
    const { terms } = await open('/vocab?level=A1&level=Z9&type=verb')
    expect(terms()).toEqual(['gehen'])
  })

  it('offers to clear the filters when nothing matches', async () => {
    const { main, press, terms } = await open('/vocab?search=door&type=verb')
    expect(main()).toContain('No vocab matches')
    await press('Clear search and filters')
    expect(terms()).toHaveLength(4)
    expect(router.currentRoute.value.fullPath).toBe('/vocab')
  })
})

describe('a vocab entry', () => {
  it('shows its details and leads back to the same filters', async () => {
    const { app, main } = await open('/vocab/tuer?type=noun')
    expect(main()).toContain('die Tür')
    expect(main()).toContain('die Türen')
    expect(main()).toContain('Ein Beispiel.')
    expect(main()).toContain('An der Tür')
    expect(app.get('main a').attributes('href')).toMatch(/\/vocab\?type=noun$/)
  })

  it('shows the perfect form of a verb', async () => {
    const { main } = await open('/vocab/gehen')
    expect(main()).toContain('ist gegangen')
    expect(main()).not.toContain('In lessons')
    expect(main()).toContain('The perfect uses sein')
  })

  it('says that a draft was checked by AI and offers to flag it', async () => {
    const { app } = await open('/vocab/tuer')
    expect(app.find('[aria-label^="Checked by AI"]').exists()).toBe(true)
    expect(app.get('main article a[target=_blank]').attributes('href')).toContain('flagged-id=tuer')
  })

  it('says when a noun has no plural', async () => {
    expect((await open('/vocab/obst')).main()).toContain('No plural')
  })

  it('says when the vocab does not exist', async () => {
    expect((await open('/vocab/nope')).main()).toContain('does not exist')
  })
})
