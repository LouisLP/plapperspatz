import type { Card, Review } from './review.ts'
import type { SessionLimits } from './session.ts'
import { scheduleCards } from './schedule.ts'
import { DEFAULT_LIMITS, planSession } from './session.ts'

function startOfDay(now: Date, daysLater = 0): number {
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() + daysLater).getTime()
}

export function cardsForToday(
  log: readonly Review[],
  vocabIds: readonly string[],
  now: Date,
  limits: SessionLimits = DEFAULT_LIMITS,
): readonly Card[] {
  const today = startOfDay(now)
  const tomorrow = startOfDay(now, 1)
  const known = new Set(vocabIds)
  const schedules = scheduleCards(log).filter(({ vocabId }) => known.has(vocabId))
  const started = new Set(schedules.map(({ vocabId }) => vocabId))

  const practised = schedules.filter(({ lastReviewedAt }) => Date.parse(lastReviewedAt) >= today)
  const introduced = practised.filter(({ firstReviewedAt }) => Date.parse(firstReviewedAt) >= today)
  const dueToday = schedules.filter(({ dueAt }) => Date.parse(dueAt) < tomorrow)
  const repeats = dueToday
    .filter(card => practised.includes(card))
    .sort((a, b) => Date.parse(a.dueAt) - Date.parse(b.dueAt))

  const { reviews, newCards } = planSession(
    dueToday.filter(card => !practised.includes(card)),
    vocabIds.filter(id => !started.has(id)),
    {
      reviews: Math.max(0, limits.reviews - (practised.length - introduced.length)),
      newCards: Math.max(0, limits.newCards - introduced.length),
    },
  )

  return [
    ...reviews,
    ...repeats.filter(({ dueAt }) => Date.parse(dueAt) <= now.getTime()),
    ...newCards.map(vocabId => ({ vocabId, direction: 'recognise' as const })),
    ...repeats.filter(({ dueAt }) => Date.parse(dueAt) > now.getTime()),
  ].map(({ vocabId, direction }) => ({ vocabId, direction }))
}
