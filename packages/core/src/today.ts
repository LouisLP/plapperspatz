import type { Card, Review } from './review.ts'
import type { SessionLimits } from './session.ts'
import { scheduleCards } from './schedule.ts'
import { planSession } from './session.ts'

export interface TodayPlan {
  readonly cards: readonly Card[]
  readonly answered: number
  readonly postponed: number
}

function startOfDay(now: Date, daysLater = 0): number {
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() + daysLater).getTime()
}

function vocabOf(cards: readonly Card[]): ReadonlySet<string> {
  return new Set(cards.map(({ vocabId }) => vocabId))
}

function onePerVocab<C extends Card>(cards: readonly C[]): readonly C[] {
  const produced = vocabOf(cards.filter(({ direction }) => direction === 'produce'))
  return cards.filter(({ vocabId, direction }) => direction === 'produce' || !produced.has(vocabId))
}

function prioritise(cards: readonly Card[], prioritised: readonly string[]): readonly Card[] {
  const ranks = new Map(prioritised.map((id, index) => [id, index]))
  const rank = ({ vocabId }: Card) => ranks.get(vocabId) ?? prioritised.length
  return [...cards].sort((a, b) => rank(a) - rank(b))
}

export function planToday(
  log: readonly Review[],
  vocabIds: readonly string[],
  prioritised: readonly string[],
  now: Date,
  limits: SessionLimits,
): TodayPlan {
  const today = startOfDay(now)
  const tomorrow = startOfDay(now, 1)
  const known = new Set(vocabIds)
  const schedules = scheduleCards(log).filter(({ vocabId }) => known.has(vocabId))
  const recognised = schedules.filter(({ direction }) => direction === 'recognise')
  const started = vocabOf(schedules)
  const produceStarted = vocabOf(schedules.filter(({ direction }) => direction === 'produce'))

  const practised = schedules.filter(({ lastReviewedAt }) => Date.parse(lastReviewedAt) >= today)
  const introduced = practised.filter(({ firstReviewedAt }) => Date.parse(firstReviewedAt) >= today)
  const dueToday = schedules.filter(({ dueAt }) => Date.parse(dueAt) < tomorrow)
  const practisedVocab = vocabOf(practised)
  const busyVocab = vocabOf([
    ...practised,
    ...dueToday,
  ])
  const repeats = [
    ...onePerVocab(dueToday.filter(card => practised.includes(card))),
  ].sort((a, b) => Date.parse(a.dueAt) - Date.parse(b.dueAt))

  const { reviews, newCards, postponed } = planSession(
    onePerVocab(dueToday.filter(({ vocabId }) => !practisedVocab.has(vocabId))),
    prioritise([
      ...recognised
        .filter(({ vocabId, learned }) => learned && !produceStarted.has(vocabId) && !busyVocab.has(vocabId))
        .map(({ vocabId }): Card => ({ vocabId, direction: 'produce' })),
      ...vocabIds
        .filter(id => !started.has(id))
        .map((vocabId): Card => ({ vocabId, direction: 'recognise' })),
    ], prioritised),
    {
      reviews: Math.max(0, limits.reviews - (practised.length - introduced.length)),
      newCards: Math.max(0, limits.newCards - introduced.length),
    },
  )

  const cards = [
    ...reviews,
    ...repeats.filter(({ dueAt }) => Date.parse(dueAt) <= now.getTime()),
    ...newCards,
    ...repeats.filter(({ dueAt }) => Date.parse(dueAt) > now.getTime()),
  ].map(({ vocabId, direction }) => ({ vocabId, direction }))

  const answered = log.filter(({ reviewedAt }) => Date.parse(reviewedAt) >= today).length

  return { cards, answered, postponed }
}
