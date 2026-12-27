import type { OwnWord, OwnWordChange } from './ownWord.ts'
import { describe, expect, it } from 'vitest'
import { changeOwnWord, currentOwnVocab, ownWordId } from './ownWord.ts'

const dayBefore = new Date('2025-12-31T12:00:00Z')
const noon = new Date('2026-01-01T12:00:00Z')
const evening = new Date('2026-01-01T18:00:00Z')
const nextDay = new Date('2026-01-02T12:00:00Z')

function word(german: string): OwnWord {
  return {
    kind: 'other',
    german,
    english: 'something',
    example: null,
  }
}

function germanIn(log: readonly OwnWordChange[]): readonly string[] {
  return currentOwnVocab(log).map(({ german }) => german)
}

describe('own words', () => {
  const quatsch = ownWordId('quatsch')
  const added = changeOwnWord([], {
    id: '1',
    vocabId: quatsch,
    word: word('Qatsch'),
  }, noon)

  it('lists the newest word first and keeps that order after an edit', () => {
    const newer = changeOwnWord([], {
      id: '2',
      vocabId: ownWordId('na-ja'),
      word: word('na ja'),
    }, evening)
    const edited = changeOwnWord([added], {
      id: '3',
      vocabId: quatsch,
      word: word('Quatsch'),
    }, nextDay)
    expect(germanIn([edited, newer, added])).toEqual(['na ja', 'Quatsch'])
  })

  it('forgets a deleted word', () => {
    const deleted = changeOwnWord([added], { id: '2', vocabId: quatsch, word: null }, evening)
    expect(germanIn([deleted, added])).toEqual([])
  })

  it('applies an edit made on a device whose clock is behind', () => {
    const edited = changeOwnWord([added], {
      id: '0',
      vocabId: quatsch,
      word: word('Quatsch'),
    }, dayBefore)
    expect(germanIn([edited, added])).toEqual(['Quatsch'])
  })

  it('settles on the same word on every device when two edits clash', () => {
    const one = changeOwnWord([added], {
      id: '2',
      vocabId: quatsch,
      word: word('eins'),
    }, evening)
    const two = changeOwnWord([added], {
      id: '3',
      vocabId: quatsch,
      word: word('zwei'),
    }, evening)
    expect(germanIn([added, one, two])).toEqual(['zwei'])
    expect(germanIn([two, one, added])).toEqual(['zwei'])
  })
})
