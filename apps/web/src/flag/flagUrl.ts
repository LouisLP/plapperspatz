import type { Exercise, Lesson, Vocab } from '@plapperspatz/content'
import type { LessonStep } from '@/lesson/steps.ts'
import { plainText } from '@plapperspatz/content'
import { STEP_LABELS } from '@/lesson/steps.ts'
import { spokenVocab } from '@/vocab/spokenVocab.ts'

export type FlaggableStep = Exclude<LessonStep, 'vocab'>

function flagUrl(name: string, content: string, id: string, lines: readonly string[]): string {
  const query = new URLSearchParams({
    'template': 'odd-german.yml',
    'title': `Odd German: ${name}`,
    'flagged-content': content,
    'flagged-id': id,
    'flagged-text': lines.join('\n'),
  })
  return `https://github.com/LouisLP/plapperspatz/issues/new?${query}`
}

export function flagVocabUrl(vocab: Vocab): string {
  const german = spokenVocab(vocab)
  return flagUrl(german, `Vocab: ${german}`, vocab.id, [
    `German: ${german}`,
    ...(vocab.kind === 'noun' && !vocab.plural
      ? ['Plural: no plural']
      : []),
    `English: ${vocab.english}`,
    `Example: ${plainText(vocab.example.german)}`,
    `Example in English: ${vocab.example.english}`,
  ])
}

function exerciseText(exercise: Exercise): string {
  return exercise.kind === 'build'
    ? `${exercise.english} → ${exercise.german}`
    : `${exercise.sentence} (${exercise.hint}) → ${exercise.answer}`
}

function stepText(lesson: Lesson, step: FlaggableStep): readonly string[] {
  switch (step) {
    case 'situation':
      return [lesson.situation]
    case 'dialogue':
      return lesson.dialogue.map(({ speaker, german, english }) => `${speaker}: ${plainText(german)} (${english})`)
    case 'grammar':
      return [lesson.grammar.explanation]
    case 'exercises':
      return lesson.exercises.map(exerciseText)
  }
}

export function flagLessonUrl(lesson: Lesson, step: FlaggableStep): string {
  const { german, english } = lesson.title
  return flagUrl(german, `Lesson: ${german}, ${STEP_LABELS[step]}`, lesson.id, [
    `Title: ${german} (${english})`,
    ...stepText(lesson, step),
  ])
}
