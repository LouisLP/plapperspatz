import type { FinishedLesson, Review } from '@plapperspatz/core'
import type { DBSchema, IDBPDatabase } from 'idb'
import { openDB } from 'idb'

interface Schema extends DBSchema {
  reviews: { key: string, value: Review }
  finishedLessons: { key: string, value: FinishedLesson }
}

let connection: Promise<IDBPDatabase<Schema>> | undefined

function database(): Promise<IDBPDatabase<Schema>> {
  connection ??= openDB<Schema>('plapperspatz', 2, {
    upgrade: (db, oldVersion) => {
      if (oldVersion < 1)
        db.createObjectStore('reviews', { keyPath: 'id' })
      if (oldVersion < 2)
        db.createObjectStore('finishedLessons', { keyPath: 'id' })
    },
  })
  return connection
}

export async function readReviews(): Promise<readonly Review[]> {
  return (await database()).getAll('reviews')
}

export async function addReview(review: Review): Promise<void> {
  await (await database()).add('reviews', review)
}

export async function readFinishedLessons(): Promise<readonly FinishedLesson[]> {
  return (await database()).getAll('finishedLessons')
}

export async function addFinishedLesson(finished: FinishedLesson): Promise<void> {
  await (await database()).add('finishedLessons', finished)
}
