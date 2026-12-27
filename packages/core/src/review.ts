export type Direction = 'recognise' | 'produce'

export type Rating = 'again' | 'hard' | 'good' | 'easy'

export interface Card {
  readonly vocabId: string
  readonly direction: Direction
}

export interface Review extends Card {
  readonly id: string
  readonly rating: Rating
  readonly reviewedAt: string
}

function chronologically(a: Review, b: Review): number {
  return Date.parse(a.reviewedAt) - Date.parse(b.reviewedAt) || (a.id < b.id
    ? -1
    : 1)
}

export function mergeReviews(...logs: ReadonlyArray<readonly Review[]>): readonly Review[] {
  const byId = new Map(logs.flat().map(review => [review.id, review]))
  return [
    ...byId.values(),
  ].sort(chronologically)
}
