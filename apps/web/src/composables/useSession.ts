import type { Lesson, Vocab } from '@plapperspatz/content'
import type { Direction, FinishedLesson, Rating, Review } from '@plapperspatz/core'
import { nextLesson, planToday, vocabFromFinished } from '@plapperspatz/core'
import content from 'virtual:content'
import { readonly, shallowRef, watch } from 'vue'
import { addReview, readFinishedLessons, readReviews } from '@/storage.ts'
import { useLimits } from './useLimits.ts'

interface SessionCard {
  readonly vocab: Vocab
  readonly direction: Direction
}

type SessionState
  = | { readonly status: 'loading' | 'failed' }
    | {
      readonly status: 'ready'
      readonly log: readonly Review[]
      readonly finished: readonly FinishedLesson[]
      readonly queue: readonly SessionCard[]
      readonly postponed: number
      readonly lesson: Lesson | undefined
    }

const vocabById = new Map(content.vocab.map(vocab => [vocab.id, vocab]))

const { limits } = useLimits()

const state = shallowRef<SessionState>({ status: 'loading' })

function show(log: readonly Review[], finished: readonly FinishedLesson[]): void {
  const { cards, postponed } = planToday(log, [
    ...vocabById.keys(),
  ], vocabFromFinished(content.lessons, finished), new Date(), limits.value)

  state.value = {
    status: 'ready',
    log,
    finished,
    postponed,
    lesson: nextLesson(content.lessons, finished),
    queue: cards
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

watch(limits, () => {
  if (state.value.status === 'ready')
    show(state.value.log, state.value.finished)
})

async function load(): Promise<void> {
  try {
    show(...await Promise.all([
      readReviews(),
      readFinishedLessons(),
    ]))
  }
  catch {
    state.value = { status: 'failed' }
  }
}

async function rate({ vocab, direction }: SessionCard, rating: Rating): Promise<void> {
  if (state.value.status !== 'ready')
    return

  const { log, finished } = state.value
  const review: Review = {
    id: crypto.randomUUID(),
    vocabId: vocab.id,
    direction,
    rating,
    reviewedAt: new Date().toISOString(),
  }

  try {
    await addReview(review)
    show([...log, review], finished)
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
