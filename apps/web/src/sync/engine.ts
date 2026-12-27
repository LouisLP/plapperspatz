import type { SupabaseClient } from '@supabase/supabase-js'
import type { SyncError } from './errors.ts'
import type { LogInResult, SyncState } from './useSync.ts'
import type { Entry, Log } from '@/storage.ts'
import { createClient, isAuthRetryableFetchError } from '@supabase/supabase-js'
import { Effect, Queue, Result } from 'effect'
import { markSynced, readPosition, readUnsynced, savePulled, switchAccount } from '@/storage.ts'
import { DeviceStorageFailed, LoggedOut, Refused, Unreachable, Unreadable } from './errors.ts'
import { finishedLessonLog, ownWordLog, reviewLog } from './logs.ts'

const BATCH_SIZE = 500
const REQUEST_TIMEOUT = '20 seconds'
const LONGEST_RETRY_DELAY = 300_000

interface SyncedLog<L extends Log> {
  readonly name: L
  readonly table: string
  readonly columns: string
  readonly toRow: (entry: Entry<L>) => object
  readonly fromRows: (rows: unknown) => ReadonlyArray<{ readonly position: number, readonly entry: Entry<L> }>
}

interface Response {
  readonly data: unknown
  readonly error: unknown
  readonly status: number
}

interface SyncEvents {
  readonly onState: (state: SyncState) => void
  readonly onPulled: () => void
}

export interface SyncEngine {
  readonly request: () => void
  readonly logIn: (email: string, password: string) => Promise<LogInResult>
  readonly logOut: () => Promise<void>
}

function onDevice<T>(use: () => Promise<T>): Effect.Effect<T, DeviceStorageFailed> {
  return Effect.tryPromise({
    try: use,
    catch: cause => new DeviceStorageFailed({ cause }),
  })
}

function failure({ status, error }: Response): SyncError {
  if (status === 401)
    return new LoggedOut()
  return status === 0 || status === 408 || status === 429 || status >= 500
    ? new Unreachable({ cause: error })
    : new Refused({ cause: error })
}

function send(request: (signal: AbortSignal) => PromiseLike<Response>): Effect.Effect<unknown, SyncError> {
  return Effect.tryPromise({
    try: async signal => request(signal),
    catch: cause => new Unreachable({ cause }),
  }).pipe(
    Effect.timeout(REQUEST_TIMEOUT),
    Effect.catchTag('TimeoutError', cause => Effect.fail(new Unreachable({ cause }))),
    Effect.flatMap(response => response.error
      ? Effect.fail(failure(response))
      : Effect.succeed(response.data)),
  )
}

function currentUser(client: SupabaseClient): Effect.Effect<string, SyncError> {
  return Effect.tryPromise({
    try: () => client.auth.getSession(),
    catch: cause => new Unreachable({ cause }),
  }).pipe(Effect.flatMap(({ data, error }) => {
    if (data.session)
      return Effect.succeed(data.session.user.id)
    return Effect.fail(isAuthRetryableFetchError(error)
      ? new Unreachable({ cause: error })
      : new LoggedOut())
  }))
}

const push = Effect.fn(function* <L extends Log>(client: SupabaseClient, log: SyncedLog<L>) {
  while (true) {
    const entries = yield* onDevice(() => readUnsynced(log.name, BATCH_SIZE))
    if (entries.length === 0)
      return
    yield* send(signal => client
      .from(log.table)
      .upsert(entries.map(log.toRow), { onConflict: 'user_id,id', ignoreDuplicates: true })
      .abortSignal(signal))
    yield* onDevice(() => markSynced(entries.map(({ id }) => id)))
  }
})

const pull = Effect.fn(function* <L extends Log>(
  client: SupabaseClient,
  log: SyncedLog<L>,
  onPulled: () => void,
) {
  while (true) {
    const position = yield* onDevice(() => readPosition(log.name))
    const data = yield* send(signal => client
      .from(log.table)
      .select(log.columns)
      .gt('position', position)
      .order('position')
      .limit(BATCH_SIZE)
      .abortSignal(signal)
      .retry(false))
    const rows = yield* Effect.try({
      try: () => log.fromRows(data),
      catch: cause => new Unreadable({ cause }),
    })
    const last = rows.at(-1)
    if (!last)
      return
    if (yield* onDevice(() => savePulled(log.name, rows.map(({ entry }) => entry), last.position)))
      onPulled()
    if (rows.length < BATCH_SIZE)
      return
  }
})

function stateAfter(error: SyncError): SyncState {
  return error._tag === 'LoggedOut'
    ? { status: 'logged-out' }
    : { status: 'problem', problem: error._tag }
}

export function startEngine(url: string, key: string, { onState, onPulled }: SyncEvents): SyncEngine {
  const client = createClient(url, key, {
    auth: { detectSessionInUrl: false },
  })
  const requests = Effect.runSync(Queue.sliding<void>(1))
  const request = (): void => void Queue.offerUnsafe(requests, undefined)

  const sync = Effect.gen(function* () {
    const userId = yield* currentUser(client)
    onState({ status: 'syncing' })
    yield* onDevice(() => switchAccount(userId))
    yield* push(client, reviewLog)
    yield* push(client, finishedLessonLog)
    yield* push(client, ownWordLog)
    yield* pull(client, reviewLog, onPulled)
    yield* pull(client, finishedLessonLog, onPulled)
    yield* pull(client, ownWordLog, onPulled)
  })

  Effect.runFork(Effect.gen(function* () {
    let failures = 0
    while (true) {
      yield* failures === 0
        ? Queue.take(requests)
        : Effect.raceFirst(Queue.take(requests), Effect.sleep(Math.min(1000 * 2 ** failures, LONGEST_RETRY_DELAY)))

      const outcome = yield* Effect.result(sync)
      if (Result.isSuccess(outcome)) {
        failures = 0
        onState({ status: 'synced' })
      }
      else {
        failures = outcome.failure._tag === 'LoggedOut'
          ? 0
          : failures + 1
        onState(stateAfter(outcome.failure))
      }
    }
  }))

  return {
    request,
    logIn: async (email, password) => {
      const { error } = await client.auth.signInWithPassword({ email, password })
      if (!error) {
        onState({ status: 'syncing' })
        request()
        return 'logged-in'
      }
      if (isAuthRetryableFetchError(error))
        return 'unreachable'
      return error.code === 'invalid_credentials'
        ? 'wrong-credentials'
        : 'refused'
    },
    logOut: async () => {
      await client.auth.signOut({ scope: 'local' })
      request()
    },
  }
}
