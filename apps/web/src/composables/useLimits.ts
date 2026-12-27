import type { SessionLimits } from '@plapperspatz/core'
import { shallowRef, watchEffect } from 'vue'

interface LimitRange {
  readonly min: number
  readonly max: number
  readonly step: number
}

export const LIMIT_RANGES = {
  reviews: { min: 10, max: 200, step: 10 },
  newCards: { min: 0, max: 30, step: 1 },
} as const satisfies Record<keyof SessionLimits, LimitRange>

const DEFAULT_LIMITS: SessionLimits = { reviews: 60, newCards: 10 }

const STORAGE_KEYS = {
  reviews: 'plapperspatz:review-limit',
  newCards: 'plapperspatz:new-card-limit',
} as const satisfies Record<keyof SessionLimits, string>

function storedLimit(name: keyof SessionLimits): number {
  const stored = localStorage.getItem(STORAGE_KEYS[name])
  const { min, max, step } = LIMIT_RANGES[name]
  const limit = Number(stored)
  return stored && limit >= min && limit <= max && limit % step === 0
    ? limit
    : DEFAULT_LIMITS[name]
}

const limits = shallowRef<SessionLimits>({
  reviews: storedLimit('reviews'),
  newCards: storedLimit('newCards'),
})

watchEffect(() => {
  localStorage.setItem(STORAGE_KEYS.reviews, String(limits.value.reviews))
  localStorage.setItem(STORAGE_KEYS.newCards, String(limits.value.newCards))
})

export function useLimits() {
  return { limits }
}
