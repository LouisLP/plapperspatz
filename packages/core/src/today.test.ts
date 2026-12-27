import type { Card, Direction, Rating, Review } from './review.ts'
import { describe, expect, it } from 'vitest'
import { planToday } from './today.ts'

const limits = { reviews: 2, newCards: 2 }

function cardsForToday(...plan: Parameters<typeof planToday>): readonly Card[] {
  return planToday(...plan).cards
}

function at(day: number, hour: number, minute = 0): Date {
  return new Date(2026, 0, day, hour, minute)
}

function review(vocabId: string, rating: Rating, moment: Date, direction: Direction = 'recognise'): Review {
  return {
    id: `${direction}-${vocabId}-${moment.toISOString()}`,
    vocabId,
    direction,
    rating,
    reviewedAt: moment.toISOString(),
  }
}

function learned(vocabId: string, day: number, hour = 8, direction: Direction = 'recognise'): readonly Review[] {
  return [
    review(vocabId, 'good', at(day, hour), direction),
    review(vocabId, 'good', at(day, hour, 10), direction),
  ]
}

function idsOn(moment: Date, log: readonly Review[], vocabIds: readonly string[]): readonly string[] {
  return cardsForToday(log, vocabIds, [], moment, limits).map(({ vocabId }) => vocabId)
}

describe('planToday', () => {
  it('starts with new cards when nothing has been learned', () => {
    expect(cardsForToday([], ['a', 'b', 'c'], [], at(1, 8), limits)).toEqual([
      { vocabId: 'a', direction: 'recognise' },
      { vocabId: 'b', direction: 'recognise' },
    ])
  })

  it('introduces prioritised vocab first, in the given order', () => {
    expect(cardsForToday([], ['a', 'b', 'c'], ['c', 'b'], at(1, 8), limits)).toEqual([
      { vocabId: 'c', direction: 'recognise' },
      { vocabId: 'b', direction: 'recognise' },
    ])
  })

  it('introduces prioritised vocab ahead of produce cards for other vocab', () => {
    expect(cardsForToday(learned('a', 1), ['a', 'b', 'c'], ['c'], at(2, 8), limits)).toEqual([
      { vocabId: 'c', direction: 'recognise' },
      { vocabId: 'a', direction: 'produce' },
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
    const isDue = (moment: Date) => cardsForToday(log, ['abends'], [], moment, limits)
      .some(({ direction }) => direction === 'recognise')
    const dueDay = [2, 3, 4, 5, 6].find(day => isDue(at(day, 8)))
    expect(dueDay).toBeDefined()
    expect(isDue(at(dueDay! - 1, 23))).toBe(false)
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
      review('b', 'good', at(1, 8)),
    ]
    expect(idsOn(at(1, 12), log, ['a', 'b', 'c'])).toEqual(['b'])
    expect(idsOn(at(2, 8), log, ['a', 'b', 'c'])).toEqual(['b', 'a', 'c'])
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

  it('counts the same postponed cards all day and holds back new ones', () => {
    const backlog = ['a', 'b', 'c'].flatMap((id, index) => learned(id, index + 1))
    const finished = [
      ...backlog,
      review('a', 'good', at(20, 8)),
      review('b', 'good', at(20, 8)),
    ]
    const vocabIds = ['a', 'b', 'c', 'neu']
    expect(planToday(backlog, vocabIds, [], at(20, 8), limits).postponed).toBe(1)
    expect(planToday(finished, vocabIds, [], at(20, 9), limits)).toMatchObject({ cards: [], postponed: 1 })
    expect(planToday(finished, vocabIds, [], at(21, 8), limits)).toMatchObject({
      cards: [
        { vocabId: 'c', direction: 'recognise' },
        { vocabId: 'a', direction: 'produce' },
        { vocabId: 'b', direction: 'produce' },
      ],
      postponed: 0,
    })
  })

  it('counts every answer given today, repeats included', () => {
    const log = [
      review('a', 'good', at(1, 8)),
      review('a', 'again', at(2, 8)),
      review('a', 'good', at(2, 8, 10)),
    ]
    expect(planToday(log, ['a', 'b'], [], at(2, 9), limits).answered).toBe(2)
    expect(planToday(log, ['a', 'b'], [], at(3, 9), limits).answered).toBe(0)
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

  describe('with produce cards', () => {
    const produce = (vocabId: string) => ({ vocabId, direction: 'produce' })
    const recognise = (vocabId: string) => ({ vocabId, direction: 'recognise' })

    it('unlocks one the day after its recognise card is learned, ahead of new vocab', () => {
      const log = learned('a', 1)
      expect(cardsForToday(log, ['neu', 'a'], [], at(1, 12), limits)).toEqual([
        recognise('neu'),
      ])
      expect(cardsForToday(log, ['neu', 'a'], [], at(2, 8), limits)).toEqual([
        produce('a'),
        recognise('neu'),
      ])
    })

    it('keeps one locked while its recognise card is still being learned', () => {
      const log = [
        review('a', 'good', at(1, 8)),
      ]
      expect(cardsForToday(log, ['a'], [], at(2, 8), limits)).toEqual([
        recognise('a'),
      ])
    })

    it('holds a new one back while its recognise card is due', () => {
      expect(cardsForToday(learned('a', 1), ['a'], [], at(20, 8), limits)).toEqual([
        recognise('a'),
      ])
    })

    it('shows only the produce card when both are due, for the whole day', () => {
      const log = [
        ...learned('a', 1),
        ...learned('a', 2, 8, 'produce'),
      ]
      expect(cardsForToday(log, ['a'], [], at(20, 8), limits)).toEqual([
        produce('a'),
      ])

      const answered = [
        ...log,
        review('a', 'good', at(20, 8), 'produce'),
      ]
      expect(cardsForToday(answered, ['a'], [], at(20, 12), limits)).toEqual([])
      expect(cardsForToday(answered, ['a'], [], at(21, 8), limits)).toEqual([
        recognise('a'),
      ])
    })
  })
})
