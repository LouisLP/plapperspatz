export const LESSON_STEPS = [
  'situation',
  'dialogue',
  'vocab',
  'grammar',
  'exercises',
] as const

export type LessonStep = typeof LESSON_STEPS[number]

export const STEP_LABELS: Record<LessonStep, string> = {
  situation: 'Situation',
  dialogue: 'Dialogue',
  vocab: 'Vocab',
  grammar: 'Grammar',
  exercises: 'Exercises',
}
