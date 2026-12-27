export interface FinishedLesson {
  readonly id: string
  readonly lessonId: string
  readonly finishedAt: string
}

interface LessonVocab {
  readonly id: string
  readonly vocab: readonly string[]
}

function latestFirst(a: FinishedLesson, b: FinishedLesson): number {
  return Date.parse(b.finishedAt) - Date.parse(a.finishedAt)
}

export function vocabFromFinished(
  lessons: readonly LessonVocab[],
  finished: readonly FinishedLesson[],
): readonly string[] {
  const vocab = [...finished]
    .sort(latestFirst)
    .flatMap(({ lessonId }) => lessons.find(({ id }) => id === lessonId)?.vocab ?? [])
  return [
    ...new Set(vocab),
  ]
}

export function nextLesson<L extends { readonly id: string }>(
  lessons: readonly L[],
  finished: readonly FinishedLesson[],
): L | undefined {
  const done = new Set(finished.map(({ lessonId }) => lessonId))
  return lessons.find(({ id }) => !done.has(id))
}
