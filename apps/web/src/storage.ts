import type { Review } from '@plapperspatz/core'
import type { DBSchema, IDBPDatabase } from 'idb'
import { openDB } from 'idb'

interface Schema extends DBSchema {
  reviews: { key: string, value: Review }
}

let connection: Promise<IDBPDatabase<Schema>> | undefined

function database(): Promise<IDBPDatabase<Schema>> {
  connection ??= openDB<Schema>('plapperspatz', 1, {
    upgrade: db => void db.createObjectStore('reviews', { keyPath: 'id' }),
  })
  return connection
}

export async function readReviews(): Promise<readonly Review[]> {
  return (await database()).getAll('reviews')
}

export async function addReview(review: Review): Promise<void> {
  await (await database()).add('reviews', review)
}
