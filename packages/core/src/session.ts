import type { Card } from './review.ts'

export interface SessionLimits {
  readonly reviews: number
  readonly newCards: number
}

export interface DueCard extends Pick<Card, 'direction'> {
  readonly dueAt: string
}

export interface SessionPlan<Due, Fresh> {
  readonly reviews: readonly Due[]
  readonly newCards: readonly Fresh[]
  readonly postponed: number
}

export const DEFAULT_LIMITS: SessionLimits = { reviews: 60, newCards: 10 }

function produceFirst(a: DueCard, b: DueCard): number {
  return Number(b.direction === 'produce') - Number(a.direction === 'produce')
}

function oldestFirst(a: DueCard, b: DueCard): number {
  return Date.parse(a.dueAt) - Date.parse(b.dueAt)
}

export function planSession<Due extends DueCard, Fresh>(
  due: readonly Due[],
  fresh: readonly Fresh[],
  limits: SessionLimits = DEFAULT_LIMITS,
): SessionPlan<Due, Fresh> {
  const overLimit = due.length > limits.reviews
  const reviews = [...due]
    .sort((a, b) => (overLimit && produceFirst(a, b)) || oldestFirst(a, b))
    .slice(0, limits.reviews)
  const postponed = due.length - reviews.length

  return {
    reviews,
    newCards: postponed > 0
      ? []
      : fresh.slice(0, limits.newCards),
    postponed,
  }
}
