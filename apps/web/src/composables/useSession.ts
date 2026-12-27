import type { Lesson } from '@plapperspatz/content'
import type { Direction, FinishedLesson, OwnVocab, Rating, Review } from '@plapperspatz/core'
import type { AnyVocab } from '@/vocab/anyVocab.ts'
import { currentOwnVocab, mergeReviews, nextLesson, planToday, vocabFromFinished } from '@plapperspatz/core'
import content from 'virtual:content'
import { readonly, shallowRef, watch } from 'vue'
import { addReview, readFinishedLessons, readOwnWordChanges, readReviews } from '@/storage.ts'
import { useSync } from '@/sync/useSync.ts'
import { useLimits } from './useLimits.ts'

interface SessionCard {
  readonly vocab: AnyVocab
  readonly direction: Direction
}

interface Progress {
  readonly log: readonly Review[]
  readonly finished: readonly FinishedLesson[]
  readonly ownVocab: readonly OwnVocab[]
}

interface ReadySession extends Progress {
  readonly status: 'ready'
  readonly queue: readonly SessionCard[]
  readonly answered: number
  readonly postponed: number
  readonly lesson: Lesson | undefined
}

type SessionState = { readonly status: 'loading' | 'failed' } | ReadySession

const { limits } = useLimits()
const { pulls, requestSync } = useSync()

const state = shallowRef<SessionState>({ status: 'loading' })

function show({ log, finished, ownVocab }: Progress): void {
  const vocabById = new Map<string, AnyVocab>([
    ...ownVocab,
    ...content.vocab,
  ].map(vocab => [vocab.id, vocab]))
  const { cards, answered, postponed } = planToday(log, [
    ...vocabById.keys(),
  ], [
    ...ownVocab.map(({ id }) => id),
    ...vocabFromFinished(content.lessons, finished),
  ], new Date(), limits.value)

  state.value = {
    status: 'ready',
    log,
    finished,
    ownVocab,
    answered,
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
    show(state.value)
})

function shownLog(): readonly Review[] {
  return state.value.status === 'ready'
    ? state.value.log
    : []
}

async function load(): Promise<void> {
  try {
    const [stored, finished, ownWordChanges] = await Promise.all([
      readReviews(),
      readFinishedLessons(),
      readOwnWordChanges(),
    ])
    show({
      log: mergeReviews(stored, shownLog()),
      finished,
      ownVocab: currentOwnVocab(ownWordChanges),
    })
  }
  catch {
    state.value = { status: 'failed' }
  }
}

watch(pulls, load)

async function rate({ vocab, direction }: SessionCard, rating: Rating): Promise<void> {
  if (state.value.status !== 'ready')
    return

  const { finished, ownVocab } = state.value
  const review: Review = {
    id: crypto.randomUUID(),
    vocabId: vocab.id,
    direction,
    rating,
    reviewedAt: new Date().toISOString(),
  }

  try {
    await addReview(review)
    show({
      log: mergeReviews(shownLog(), [review]),
      finished,
      ownVocab,
    })
    requestSync()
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
