import type { SyncEngine } from './engine.ts'
import type { SyncError } from './errors.ts'
import { readonly, shallowRef } from 'vue'

export type SyncProblem = Exclude<SyncError['_tag'], 'LoggedOut'>

export type SyncState
  = | { readonly status: 'unavailable' | 'checking' | 'logged-out' | 'syncing' | 'synced' }
    | { readonly status: 'problem', readonly problem: SyncProblem }

export type LogInResult = 'logged-in' | 'wrong-credentials' | 'unreachable' | 'refused'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

const state = shallowRef<SyncState>({
  status: url && key
    ? 'checking'
    : 'unavailable',
})
const pulls = shallowRef(0)

let engine: Promise<SyncEngine> | undefined

async function start(projectUrl: string, publishableKey: string): Promise<SyncEngine> {
  try {
    const { startEngine } = await import('./engine.ts')
    return startEngine(projectUrl, publishableKey, {
      onState: next => state.value = next,
      onPulled: () => pulls.value++,
    })
  }
  catch (error) {
    engine = undefined
    state.value = { status: 'problem', problem: 'Unreachable' }
    throw error
  }
}

async function withEngine<T>(use: (running: SyncEngine) => T | Promise<T>): Promise<T | undefined> {
  if (!url || !key)
    return undefined
  try {
    engine ??= start(url, key)
    return await use(await engine)
  }
  catch {
    return undefined
  }
}

function requestSync(): void {
  void withEngine(running => running.request())
}

async function logIn(email: string, password: string): Promise<LogInResult> {
  return await withEngine(running => running.logIn(email, password)) ?? 'unreachable'
}

async function logOut(): Promise<void> {
  await withEngine(running => running.logOut())
}

export function useSync() {
  return {
    state: readonly(state),
    pulls: readonly(pulls),
    requestSync,
    logIn,
    logOut,
  }
}
