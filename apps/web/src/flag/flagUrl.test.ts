import { plainText } from '@plapperspatz/content'
import content from 'virtual:content'
import { describe, expect, it } from 'vitest'
import { LESSON_STEPS } from '@/lesson/steps.ts'
import template from '../../../../.github/ISSUE_TEMPLATE/odd-german.yml?raw'
import { flagLessonUrl, flagVocabUrl } from './flagUrl.ts'

const lesson = content.lessons.find(({ id }) => id === 'broken-heating')!
const steps = LESSON_STEPS.filter(step => step !== 'vocab')
const longestUrl = 8000

const issue = (url: string) => new URL(url).searchParams

describe('flagging', () => {
  it.each(content.vocab)('names $id with its ID and all its text', (vocab) => {
    const url = flagVocabUrl(vocab)
    const flagged = issue(url)

    expect(flagged.get('flagged-id')).toBe(vocab.id)
    expect(flagged.get('flagged-content')).toContain(vocab.german)
    for (const text of [
      vocab.german,
      vocab.english,
      plainText(vocab.example.german),
      vocab.example.english,
    ])
      expect(flagged.get('flagged-text')).toContain(text)
    expect(encodeURIComponent(url).length).toBeLessThan(longestUrl)
  })

  it('keeps the article and says when a noun has no plural', () => {
    const flagged = issue(flagVocabUrl({
      id: 'hunger',
      kind: 'noun',
      level: 'A1',
      status: 'draft',
      german: 'Hunger',
      gender: 'der',
      plural: null,
      english: 'hunger',
      example: {
        german: ['Ich habe Hunger.'],
        english: 'I am hungry.',
      },
    }))

    expect(flagged.get('title')).toBe('Odd German: der Hunger')
    expect(flagged.get('flagged-text')).toContain('no plural')
  })

  it.each(content.lessons)('keeps every step of $id short enough for a link', (entry) => {
    for (const step of steps) {
      const url = flagLessonUrl(entry, step)
      expect(issue(url).get('flagged-id')).toBe(entry.id)
      expect(encodeURIComponent(url).length).toBeLessThan(longestUrl)
    }
  })

  it('carries the text of the lesson step', () => {
    const text = (step: typeof steps[number]) => issue(flagLessonUrl(lesson, step)).get('flagged-text')

    expect(text('situation')).toContain(lesson.situation)
    expect(text('grammar')).toContain('The second verb goes to the end in the infinitive.')
    expect(text('grammar')).toContain('Könnten Sie jemanden vorbeischicken? (Could you send someone round?)')
    for (const { german, english } of lesson.dialogue) {
      expect(text('dialogue')).toContain(plainText(german))
      expect(text('dialogue')).toContain(english)
    }
    for (const exercise of lesson.exercises) {
      expect(text('exercises')).toContain(exercise.kind === 'build'
        ? exercise.german
        : exercise.answer)
    }
  })

  it('only fills in fields the issue template has', () => {
    const fields = [
      ...issue(flagLessonUrl(lesson, 'situation')).keys(),
    ]
      .filter(key => key !== 'template' && key !== 'title')

    for (const field of fields)
      expect(template).toContain(`id: ${field}\n`)
  })
})
