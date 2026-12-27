import type { Vocab } from '@plapperspatz/content'
import type { Direction, Rating, Review } from '@plapperspatz/core'
import { cardsForToday } from '@plapperspatz/core'
import content from 'virtual:content'
import { readonly, shallowRef } from 'vue'
import { addReview, readReviews } from '@/storage.ts'

interface SessionCard {
  readonly vocab: Vocab
  readonly direction: Direction
}

type SessionState
  = | { readonly status: 'loading' | 'failed' }
    | { readonly status: 'ready', readonly log: readonly Review[], readonly queue: readonly SessionCard[] }

const vocabById = new Map(content.vocab.map(vocab => [vocab.id, vocab]))

const state = shallowRef<SessionState>({ status: 'loading' })

function show(log: readonly Review[]): void {
  state.value = {
    status: 'ready',
    log,
    queue: cardsForToday(log, [
      ...vocabById.keys(),
    ], new Date())
      .flatMap(({ vocabId, direction }) => {
        const vocab = vocabById.get(vocabId)
        return vocab
          ? [
              { vocab, direction },
            ]
          : []
      }),
  }
}

async function load(): Promise<void> {
  try {
    show(await readReviews())
  }
  catch {
    state.value = { status: 'failed' }
  }
}

async function rate({ vocab, direction }: SessionCard, rating: Rating): Promise<void> {
  if (state.value.status !== 'ready')
    return

  const { log } = state.value
  const review: Review = {
    id: crypto.randomUUID(),
    vocabId: vocab.id,
    direction,
    rating,
    reviewedAt: new Date().toISOString(),
  }

  try {
    await addReview(review)
    show([...log, review])
  }
  catch {
    state.value = { status: 'failed' }
  }
}

export function useSession() {
  return {
    state: readonly(state),
    load,
    rate,
  }
}
