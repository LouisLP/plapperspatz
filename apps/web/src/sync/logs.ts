import type { FinishedLesson, OwnWordChange, Review } from '@plapperspatz/core'
import { GENDERS } from '@plapperspatz/core'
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

const ownText = {
  german: Schema.String,
  english: Schema.String,
  example: Schema.NullOr(Schema.String),
}

const OwnWordRow = Schema.Struct({
  id: Schema.String,
  vocab_id: Schema.TemplateLiteral(['own:', Schema.String]),
  word: Schema.NullOr(Schema.Union([
    Schema.Struct({
      ...ownText,
      kind: Schema.Literals(['noun']),
      gender: Schema.Literals(GENDERS),
      plural: Schema.NullOr(Schema.String),
    }),
    Schema.Struct({
      ...ownText,
      kind: Schema.Literals(['other']),
    }),
  ])),
  changed_at: Schema.String,
  position: Schema.Number,
})

const decodeReviews = Schema.decodeUnknownSync(Schema.Array(ReviewRow))
const decodeFinishedLessons = Schema.decodeUnknownSync(Schema.Array(FinishedLessonRow))
const decodeOwnWords = Schema.decodeUnknownSync(Schema.Array(OwnWordRow))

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

export const ownWordLog = {
  name: 'ownWords',
  table: 'own_words',
  columns: 'id,vocab_id,word,changed_at,position',
  toRow: ({ id, vocabId, word, changedAt }: OwnWordChange) => ({
    id,
    vocab_id: vocabId,
    word,
    changed_at: changedAt,
  }),
  fromRows: (rows: unknown) => decodeOwnWords(rows).map(row => ({
    position: row.position,
    entry: {
      id: row.id,
      vocabId: row.vocab_id,
      word: row.word,
      changedAt: new Date(row.changed_at).toISOString(),
    } satisfies OwnWordChange,
  })),
} as const
