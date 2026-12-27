import type { Rating, Review } from './review.ts'
import { describe, expect, it } from 'vitest'
import { cardsForToday } from './today.ts'

const limits = { reviews: 2, newCards: 2 }

function at(day: number, hour: number, minute = 0): Date {
  return new Date(2026, 0, day, hour, minute)
}

function review(vocabId: string, rating: Rating, moment: Date): Review {
  return {
    id: `${vocabId}-${moment.toISOString()}`,
    vocabId,
    direction: 'recognise',
    rating,
    reviewedAt: moment.toISOString(),
  }
}

function learned(vocabId: string, day: number, hour = 8): readonly Review[] {
  return [
    review(vocabId, 'good', at(day, hour)),
    review(vocabId, 'good', at(day, hour, 10)),
  ]
}

function idsOn(moment: Date, log: readonly Review[], vocabIds: readonly string[]): readonly string[] {
  return cardsForToday(log, vocabIds, moment, limits).map(({ vocabId }) => vocabId)
}

describe('cardsForToday', () => {
  it('starts with new cards when nothing has been learned', () => {
    expect(cardsForToday([], ['a', 'b', 'c'], at(1, 8), limits)).toEqual([
      { vocabId: 'a', direction: 'recognise' },
      { vocabId: 'b', direction: 'recognise' },
    ])
  })

  it('shows due reviews first, oldest first, then new cards', () => {
    const log = [
      ...learned('late', 2),
      ...learned('early', 1),
    ]
    expect(idsOn(at(20, 8), log, ['neu', 'late', 'early'])).toEqual(['early', 'late', 'neu'])
  })

  it('includes cards that fall due later the same day', () => {
    const log = learned('abends', 1, 20)
    const dueDay = [2, 3, 4, 5, 6].find(day => idsOn(at(day, 8), log, ['abends']).length > 0)
    expect(dueDay).toBeDefined()
    expect(idsOn(at(dueDay! - 1, 23), log, ['abends'])).toEqual([])
  })

  it('repeats a card still being learned after the new cards', () => {
    const log = [
      review('a', 'again', at(1, 8)),
    ]
    expect(idsOn(at(1, 8), log, ['a', 'b', 'c'])).toEqual(['b', 'a'])
  })

  it('brings a repeat forward once its wait is over', () => {
    const log = [
      review('a', 'again', at(1, 8)),
    ]
    expect(idsOn(at(1, 8, 5), log, ['a', 'b', 'c'])).toEqual(['a', 'b'])
  })

  it('does not hand out more new cards when a session is resumed', () => {
    const log = [
      ...learned('a', 1),
      ...learned('b', 1),
    ]
    expect(idsOn(at(1, 12), log, ['a', 'b', 'c'])).toEqual([])
    expect(idsOn(at(2, 8), log, ['a', 'b', 'c'])).toContain('c')
  })

  it('does not hand out more reviews when a session is resumed', () => {
    const backlog = ['a', 'b', 'c'].flatMap((id, index) => learned(id, index + 1))
    expect(idsOn(at(20, 8), backlog, ['a', 'b', 'c'])).toEqual(['a', 'b'])

    const resumed = [
      ...backlog,
      review('a', 'good', at(20, 8)),
    ]
    expect(idsOn(at(20, 12), resumed, ['a', 'b', 'c'])).toEqual(['b'])

    const finished = [
      ...resumed,
      review('b', 'good', at(20, 12)),
    ]
    expect(idsOn(at(20, 13), finished, ['a', 'b', 'c'])).toEqual([])
  })

  it('still repeats a forgotten card when the limit is reached', () => {
    const log = [
      ...['a', 'b', 'c'].flatMap((id, index) => learned(id, index + 1)),
      review('a', 'good', at(20, 8)),
      review('b', 'again', at(20, 8)),
    ]
    expect(idsOn(at(20, 9), log, ['a', 'b', 'c'])).toEqual(['b'])
  })

  it('ignores reviews of vocab that is no longer in the content', () => {
    expect(idsOn(at(20, 8), learned('weg', 1), ['neu'])).toEqual(['neu'])
  })
})
