import type { FinishedLesson, Review } from '@plapperspatz/core'
import { Schema } from 'effect'

const ReviewRow = Schema.Struct({
  id: Schema.String,
  vocab_id: Schema.String,
  direction: Schema.Literals(['recognise', 'produce']),
  rating: Schema.Literals(['again', 'hard', 'good', 'easy']),
  reviewed_at: Schema.String,
  position: Schema.Number,
})

const FinishedLessonRow = Schema.Struct({
  id: Schema.String,
  lesson_id: Schema.String,
  finished_at: Schema.String,
  position: Schema.Number,
})

const decodeReviews = Schema.decodeUnknownSync(Schema.Array(ReviewRow))
const decodeFinishedLessons = Schema.decodeUnknownSync(Schema.Array(FinishedLessonRow))

export const reviewLog = {
  name: 'reviews',
  table: 'reviews',
  columns: 'id,vocab_id,direction,rating,reviewed_at,position',
  toRow: ({ id, vocabId, direction, rating, reviewedAt }: Review) => ({
    id,
    vocab_id: vocabId,
    direction,
    rating,
    reviewed_at: reviewedAt,
  }),
  fromRows: (rows: unknown) => decodeReviews(rows).map(row => ({
    position: row.position,
    entry: {
      id: row.id,
      vocabId: row.vocab_id,
      direction: row.direction,
      rating: row.rating,
      reviewedAt: new Date(row.reviewed_at).toISOString(),
    } satisfies Review,
  })),
} as const

export const finishedLessonLog = {
  name: 'finishedLessons',
  table: 'finished_lessons',
  columns: 'id,lesson_id,finished_at,position',
  toRow: ({ id, lessonId, finishedAt }: FinishedLesson) => ({
    id,
    lesson_id: lessonId,
    finished_at: finishedAt,
  }),
  fromRows: (rows: unknown) => decodeFinishedLessons(rows).map(row => ({
    position: row.position,
    entry: {
      id: row.id,
      lessonId: row.lesson_id,
      finishedAt: new Date(row.finished_at).toISOString(),
    } satisfies FinishedLesson,
  })),
} as const
