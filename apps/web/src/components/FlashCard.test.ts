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
    expect(card.get('.answer').text()).toBe('')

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
