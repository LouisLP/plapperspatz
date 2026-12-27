import type { FinishedLesson } from './lesson.ts'
import { describe, expect, it } from 'vitest'
import { nextLesson, vocabFromFinished } from './lesson.ts'

const lessons = [
  {
    id: 'heating',
    vocab: ['heizung', 'termin'],
  },
  {
    id: 'office',
    vocab: ['formular', 'termin'],
  },
  {
    id: 'party',
    vocab: ['wg'],
  },
]

function finish(lessonId: string, day: number): FinishedLesson {
  return { id: `${lessonId}-${day}`, lessonId, finishedAt: `2026-01-0${day}T08:00:00Z` }
}

describe('vocabFromFinished', () => {
  it('lists vocab of the latest finished lesson first, each once', () => {
    expect(vocabFromFinished(lessons, [
      finish('heating', 1),
      finish('office', 2),
    ]))
      .toEqual(['formular', 'termin', 'heizung'])
  })

  it('ignores lessons that are no longer in the content', () => {
    expect(vocabFromFinished(lessons, [
      finish('gone', 1),
    ])).toEqual([])
  })
})

describe('nextLesson', () => {
  it('offers the first lesson that is not finished', () => {
    expect(nextLesson(lessons, [
      finish('heating', 1),
    ])?.id).toBe('office')
  })

  it('offers nothing once every lesson is finished', () => {
    expect(nextLesson(lessons, lessons.map(({ id }) => finish(id, 1)))).toBeUndefined()
  })
})
