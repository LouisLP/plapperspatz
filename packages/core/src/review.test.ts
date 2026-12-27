import type { Review } from './review.ts'
import { describe, expect, it } from 'vitest'
import { mergeReviews } from './review.ts'

function review(id: string, reviewedAt: string): Review {
  return {
    id,
    vocabId: 'heizung',
    direction: 'recognise',
    rating: 'good',
    reviewedAt,
  }
}

describe('mergeReviews', () => {
  const shared = review('a', '2026-01-01T08:00:00Z')
  const phone = review('b', '2026-01-02T08:00:00Z')
  const laptop = review('c', '2026-01-01T20:00:00Z')

  it('keeps reviews made offline on both devices, in order', () => {
    expect(mergeReviews([shared, phone], [shared, laptop])).toEqual([shared, laptop, phone])
  })

  it('gives the same history whichever device syncs first', () => {
    const tied = review('d', phone.reviewedAt)
    expect(mergeReviews([phone], [tied])).toEqual(mergeReviews([tied], [phone]))
  })
})
