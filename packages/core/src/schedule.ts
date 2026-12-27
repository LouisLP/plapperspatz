import type { Card as Memory } from 'ts-fsrs'
import type { Card, Rating, Review } from './review.ts'
import { createEmptyCard, fsrs, Rating as Grade } from 'ts-fsrs'
import { mergeReviews } from './review.ts'

export interface CardSchedule extends Card {
  readonly dueAt: string
  readonly firstReviewedAt: string
  readonly lastReviewedAt: string
}

interface Practised extends Omit<CardSchedule, 'dueAt'> {
  readonly memory: Memory
}

const GRADES = {
  again: Grade.Again,
  hard: Grade.Hard,
  good: Grade.Good,
  easy: Grade.Easy,
} as const satisfies Record<Rating, Grade>

const scheduler = fsrs({ enable_fuzz: false })

export function scheduleCards(log: readonly Review[]): readonly CardSchedule[] {
  const cards = new Map<string, Practised>()

  for (const { vocabId, direction, rating, reviewedAt } of mergeReviews(log)) {
    const key = `${direction}:${vocabId}`
    const previous = cards.get(key)
    cards.set(key, {
      vocabId,
      direction,
      firstReviewedAt: previous?.firstReviewedAt ?? reviewedAt,
      lastReviewedAt: reviewedAt,
      memory: scheduler.next(previous?.memory ?? createEmptyCard(reviewedAt), reviewedAt, GRADES[rating]).card,
    })
  }

  return [
    ...cards.values(),
  ].map(({ memory, ...card }) => ({
    ...card,
    dueAt: memory.due.toISOString(),
  }))
}
