import type { Rating, Review } from './review.ts'
import { describe, expect, it } from 'vitest'
import { scheduleCards } from './schedule.ts'

function review(rating: Rating, reviewedAt: string, vocabId = 'heizung'): Review {
  return {
    id: `${vocabId}-${reviewedAt}`,
    vocabId,
    direction: 'recognise',
    rating,
    reviewedAt,
  }
}

function daysUntilDue(rating: Rating): number {
  const learned = [
    review('good', '2026-01-01T08:00:00.000Z'),
    review('good', '2026-01-01T08:10:00.000Z'),
  ]
  const again = '2026-01-05T08:00:00.000Z'
  const [schedule] = scheduleCards([
    ...learned,
    review(rating, again),
  ])
  return (Date.parse(schedule!.dueAt) - Date.parse(again)) / 86_400_000
}

describe('scheduleCards', () => {
  it('brings a card back later the better it was known', () => {
    expect(daysUntilDue('again')).toBeLessThan(1)
    expect(daysUntilDue('hard')).toBeGreaterThanOrEqual(1)
    expect(daysUntilDue('good')).toBeGreaterThan(daysUntilDue('hard'))
    expect(daysUntilDue('easy')).toBeGreaterThan(daysUntilDue('good'))
  })

  it('derives the same schedule whatever order the log is in', () => {
    const log = [
      review('good', '2026-01-01T08:00:00.000Z'),
      review('again', '2026-01-01T08:10:00.000Z'),
      review('easy', '2026-01-02T08:00:00.000Z'),
    ]
    expect(scheduleCards(log.toReversed())).toEqual(scheduleCards(log))
  })

  it('counts a card as learned from the moment it first leaves the learning phase', () => {
    const log = [
      review('good', '2026-01-01T08:00:00.000Z'),
      review('good', '2026-01-01T08:10:00.000Z'),
      review('again', '2026-01-05T08:00:00.000Z'),
    ]
    expect([1, 2, 3].map(count => scheduleCards(log.slice(0, count))[0]!.learned)).toEqual([false, true, true])
  })

  it('schedules each vocab on its own', () => {
    const reviewedAt = '2026-01-01T08:00:00.000Z'
    expect(scheduleCards([
      review('good', reviewedAt),
      review('easy', reviewedAt, 'termin'),
    ]).map(({ vocabId }) => vocabId)).toEqual(['heizung', 'termin'])
  })
})
