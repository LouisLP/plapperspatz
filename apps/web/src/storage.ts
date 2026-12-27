import type { FinishedLesson, OwnWordChange, Review } from '@plapperspatz/core'
import type { DBSchema, IDBPDatabase, StoreValue } from 'idb'
import { openDB } from 'idb'

const LOGS = ['reviews', 'finishedLessons', 'ownWords'] as const

export type Log = typeof LOGS[number]

interface Account {
  readonly userId: string
  readonly positions: Readonly<Partial<Record<Log, number>>>
}

interface Schema extends DBSchema {
  reviews: { key: string, value: Review }
  finishedLessons: { key: string, value: FinishedLesson }
  ownWords: { key: string, value: OwnWordChange }
  unsynced: { key: string, value: { readonly id: string, readonly log: Log } }
  account: { key: 'current', value: Account }
}

export type Entry<L extends Log> = StoreValue<Schema, L>

let connection: Promise<IDBPDatabase<Schema>> | undefined

function database(): Promise<IDBPDatabase<Schema>> {
  connection ??= openDB<Schema>('plapperspatz', 4, {
    upgrade: (db, oldVersion) => {
      if (oldVersion < 1)
        db.createObjectStore('reviews', { keyPath: 'id' })
      if (oldVersion < 2)
        db.createObjectStore('finishedLessons', { keyPath: 'id' })
      if (oldVersion < 3) {
        db.createObjectStore('unsynced', { keyPath: 'id' })
        db.createObjectStore('account')
      }
      if (oldVersion < 4)
        db.createObjectStore('ownWords', { keyPath: 'id' })
    },
  })
  return connection
}

async function add<L extends Log>(log: L, entry: Entry<L>): Promise<void> {
  const tx = (await database()).transaction([log, 'unsynced'], 'readwrite')
  await Promise.all([
    tx.objectStore(log).add(entry),
    tx.objectStore('unsynced').add({ id: entry.id, log }),
    tx.done,
  ])
}

export async function readReviews(): Promise<readonly Review[]> {
  return (await database()).getAll('reviews')
}

export function addReview(review: Review): Promise<void> {
  return add('reviews', review)
}

export async function readFinishedLessons(): Promise<readonly FinishedLesson[]> {
  return (await database()).getAll('finishedLessons')
}

export function addFinishedLesson(finished: FinishedLesson): Promise<void> {
  return add('finishedLessons', finished)
}

export async function readOwnWordChanges(): Promise<readonly OwnWordChange[]> {
  return (await database()).getAll('ownWords')
}

export function addOwnWordChange(change: OwnWordChange): Promise<void> {
  return add('ownWords', change)
}

export async function switchAccount(userId: string): Promise<void> {
  const tx = (await database()).transaction([
    ...LOGS,
    'unsynced',
    'account',
  ], 'readwrite')
  const current = await tx.objectStore('account').get('current')
  if (current?.userId !== userId) {
    const unsynced = tx.objectStore('unsynced')
    for (const log of LOGS) {
      for (const id of await tx.objectStore(log).getAllKeys())
        await unsynced.put({ id, log })
    }
    await tx.objectStore('account').put({ userId, positions: {} }, 'current')
  }
  await tx.done
}

export async function readUnsynced<L extends Log>(log: L, limit: number): Promise<readonly Entry<L>[]> {
  const tx = (await database()).transaction([log, 'unsynced'])
  const waiting = (await tx.objectStore('unsynced').getAll()).filter(entry => entry.log === log).slice(0, limit)
  return (await Promise.all(waiting.map(({ id }) => tx.objectStore(log).getAll(id)))).flat()
}

export async function markSynced(ids: readonly string[]): Promise<void> {
  const tx = (await database()).transaction('unsynced', 'readwrite')
  await Promise.all([
    ...ids.map(id => tx.store.delete(id)),
    tx.done,
  ])
}

export async function readPosition(log: Log): Promise<number> {
  return (await (await database()).get('account', 'current'))?.positions[log] ?? 0
}

export async function savePulled<L extends Log>(
  log: L,
  entries: readonly Entry<L>[],
  position: number,
): Promise<boolean> {
  const tx = (await database()).transaction([log, 'account'], 'readwrite')
  const store = tx.objectStore(log)
  const known = new Set(await store.getAllKeys())
  const fresh = entries.filter(({ id }) => !known.has(id))
  for (const entry of fresh)
    await store.put(entry)

  const account = await tx.objectStore('account').get('current')
  if (account) {
    await tx.objectStore('account').put({
      ...account,
      positions: { ...account.positions, [log]: position },
    }, 'current')
  }
  await tx.done
  return fresh.length > 0
}
