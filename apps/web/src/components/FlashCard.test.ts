import type { Vocab } from '@plapperspatz/content'
import type { OwnVocab } from '@plapperspatz/core'
import { ownWordId } from '@plapperspatz/core'
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import FlashCard from './FlashCard.vue'

const shared = {
  level: 'A2',
  status: 'draft',
  example: {
    german: ['Beispiel'],
    english: 'Example',
  },
} as const

const appointment: Vocab = {
  ...shared,
  id: 'termin',
  kind: 'noun',
  german: 'Termin',
  gender: 'der',
  plural: 'Termine',
  english: 'appointment',
}

const move: Vocab = {
  ...shared,
  id: 'umziehen',
  kind: 'verb',
  german: 'umziehen',
  present: {
    ich: 'ziehe um',
    du: 'ziehst um',
    er: 'zieht um',
    wir: 'ziehen um',
    ihr: 'zieht um',
    sie: 'ziehen um',
  },
  perfect: 'ist umgezogen',
  english: 'to move house',
}

describe('a card before it is flipped', () => {
  it.each([
    { direction: 'recognise', task: 'German to English', hidden: move.english },
    { direction: 'produce', task: 'English to German', hidden: move.german },
  ] as const)('shows the languages of $direction without giving anything away', async ({ direction, task, hidden }) => {
    const card = mount(FlashCard, {
      props: { vocab: move, direction, concealed: [] },
    })
    expect(card.get('[role=img]').attributes('aria-label')).toBe(task)
    expect(card.text()).not.toContain(hidden)
    expect(card.find('[data-kind]').exists()).toBe(false)

    await card.get('button').trigger('click')
    expect(card.get('[data-kind]').text()).toBe('Verb')
  })
})

describe('a flipped card', () => {
  it('can be flipped back and forth and still be rated once', async () => {
    const card = mount(FlashCard, {
      props: { vocab: move, direction: 'produce', concealed: [] },
    })
    await card.get('[aria-label="Show answer"]').trigger('click')
    await card.get('[aria-label="Show question"]').trigger('click')
    expect(card.find('.answer').exists()).toBe(false)
    expect(card.get('[role=group]').text()).toContain('Good')

    await card.get('[aria-label="Show answer"]').trigger('click')
    expect(card.get('.answer').text()).toContain('umziehen')

    await card.trigger('keydown', { key: '2' })
    await card.trigger('keydown', { key: '3' })
    expect(card.emitted('rate')).toEqual([
      ['hard'],
    ])
  })
})

describe('a produce card', () => {
  it.each([
    {
      vocab: appointment,
      answer: ['der\u00A0Termin', 'die Termine'],
    },
    {
      vocab: move,
      answer: ['umziehen', 'ist umgezogen'],
    },
  ])('asks for $vocab.english and answers with the full German', async ({ vocab, answer }) => {
    const card = mount(FlashCard, {
      props: { vocab, direction: 'produce', concealed: [] },
    })
    expect(card.get('.question').text()).toBe(vocab.english)
    expect(card.find('.answer').exists()).toBe(false)

    await card.get('button').trigger('click')
    for (const german of answer)
      expect(card.get('.answer').text()).toContain(german)
  })

  it('can be flagged in a new tab once flipped', async () => {
    const card = mount(FlashCard, {
      props: { vocab: appointment, direction: 'produce', concealed: [] },
    })
    expect(card.find('a').exists()).toBe(false)

    await card.get('button').trigger('click')
    expect(card.get('a').attributes('target')).toBe('_blank')
    expect(card.get('a').attributes('href')).toContain('flagged-id=termin')
  })

  it('never offers to flag an own word in public', async () => {
    const nonsense: OwnVocab = {
      id: ownWordId('quatsch'),
      status: 'own',
      kind: 'noun',
      german: 'Quatsch',
      gender: 'der',
      plural: null,
      english: 'nonsense',
      example: null,
    }
    const card = mount(FlashCard, {
      props: { vocab: nonsense, direction: 'produce', concealed: [] },
    })
    await card.get('button').trigger('click')
    expect(card.get('.answer').text()).toContain('der\u00A0Quatsch')
    expect(card.find('a').exists()).toBe(false)
  })
})
