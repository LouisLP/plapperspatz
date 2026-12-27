import type { OwnVocab, OwnWord, OwnWordId } from '@plapperspatz/core'
import { changeOwnWord, currentOwnVocab } from '@plapperspatz/core'
import { readonly, shallowRef, watch } from 'vue'
import { addOwnWordChange, readOwnWordChanges } from '@/storage.ts'
import { useSync } from '@/sync/useSync.ts'

type OwnWordsState
  = | { readonly status: 'loading' | 'failed' }
    | { readonly status: 'ready', readonly vocab: readonly OwnVocab[] }

const { pulls, requestSync } = useSync()

const state = shallowRef<OwnWordsState>({ status: 'loading' })

async function load(): Promise<void> {
  try {
    state.value = {
      status: 'ready',
      vocab: currentOwnVocab(await readOwnWordChanges()),
    }
  }
  catch {
    state.value = { status: 'failed' }
  }
}

watch(pulls, load)

async function change(vocabId: OwnWordId, word: OwnWord | null): Promise<'saved' | 'failed'> {
  try {
    const log = await readOwnWordChanges()
    await addOwnWordChange(changeOwnWord(log, {
      id: crypto.randomUUID(),
      vocabId,
      word,
    }, new Date()))
  }
  catch {
    return 'failed'
  }
  requestSync()
  await load()
  return 'saved'
}

export function useOwnWords() {
  return {
    state: readonly(state),
    load,
    change,
  }
}
