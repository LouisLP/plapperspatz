import { describe, expect, it } from 'vitest'
import { checkAnswer } from './exercise.ts'

const correct = { correct: true, miscapitalised: [] }

describe('checkAnswer', () => {
  it.each([
    ['final punctuation', 'Können wir Deutsch sprechen'],
    ['different final punctuation', 'Können wir Deutsch sprechen!!'],
    ['extra spaces', '  Können  wir Deutsch sprechen ?'],
    ['a missing space', 'Können wirDeutsch sprechen?'],
    ['a decomposed umlaut', 'Ko\u0308nnen wir Deutsch sprechen?'],
  ])('forgives %s', (_, typed) => {
    expect(checkAnswer('Können wir Deutsch sprechen?', typed)).toEqual(correct)
  })

  it('accepts a curly apostrophe', () => {
    expect(checkAnswer('Mir geht\'s nicht gut.', 'Mir geht’s nicht gut')).toEqual(correct)
  })

  it('forgives capitalisation but names the words as they should be', () => {
    expect(checkAnswer('Die Heizung ist seit gestern kaputt.', 'die heizung ist seit Gestern kaputt')).toEqual({
      correct: true,
      miscapitalised: ['Die', 'Heizung', 'gestern'],
    })
  })

  it('names the right word when spacing is off too', () => {
    expect(checkAnswer('Ich lerne Deutsch.', 'Ichlerne deutsch')).toEqual({
      correct: true,
      miscapitalised: ['Deutsch'],
    })
  })

  it('names a word without the comma after it', () => {
    expect(checkAnswer('Ich lerne Deutsch, weil ich hier wohne.', 'Ich lerne deutsch, weil ich hier wohne')).toEqual({
      correct: true,
      miscapitalised: ['Deutsch'],
    })
  })

  it('shows a wrong word next to the expected one', () => {
    expect(checkAnswer('Mir tut der Rücken weh.', 'mir tut den Rücken weh')).toEqual({
      correct: false,
      parts: [
        { kind: 'same', text: 'Mir' },
        { kind: 'same', text: 'tut' },
        { kind: 'extra', text: 'den' },
        { kind: 'missing', text: 'der' },
        { kind: 'same', text: 'Rücken' },
        { kind: 'same', text: 'weh' },
      ],
    })
  })

  it('shows missing, extra and misplaced words', () => {
    expect(checkAnswer('weil ich hier wohne', 'weil ich wohne hier jetzt')).toEqual({
      correct: false,
      parts: [
        { kind: 'same', text: 'weil' },
        { kind: 'same', text: 'ich' },
        { kind: 'extra', text: 'wohne' },
        { kind: 'same', text: 'hier' },
        { kind: 'extra', text: 'jetzt' },
        { kind: 'missing', text: 'wohne' },
      ],
    })
  })

  it('does not forgive a missing umlaut or comma', () => {
    expect(checkAnswer('hätte', 'hatte').correct).toBe(false)
    expect(checkAnswer('Ich übe, weil ich hier wohne.', 'Ich übe weil ich hier wohne.').correct).toBe(false)
  })

  it('treats an answer without words as wrong', () => {
    expect(checkAnswer('aus', ' ?')).toEqual({
      correct: false,
      parts: [
        { kind: 'missing', text: 'aus' },
      ],
    })
  })
})
