export interface SessionLimits {
  readonly reviews: number
  readonly newCards: number
}

export interface DueCard {
  readonly dueAt: string
}

export interface SessionPlan<Due, Fresh> {
  readonly reviews: readonly Due[]
  readonly newCards: readonly Fresh[]
  readonly postponed: number
}

export const DEFAULT_LIMITS: SessionLimits = { reviews: 60, newCards: 10 }

export function planSession<Due extends DueCard, Fresh>(
  due: readonly Due[],
  fresh: readonly Fresh[],
  limits: SessionLimits = DEFAULT_LIMITS,
): SessionPlan<Due, Fresh> {
  const reviews = [...due]
    .sort((a, b) => Date.parse(a.dueAt) - Date.parse(b.dueAt))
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
