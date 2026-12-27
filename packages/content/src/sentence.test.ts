import { describe, expect, it } from 'vitest'
import { hasOnlyCompleteFocus, hasOnlyCompleteMarks, markedVocab, parseFocused, parseFocusedGerman, parseGerman, plainText } from './sentence.ts'

const split = 'Ich [kümmere mich](sich-kuemmern-um) sofort [darum](sich-kuemmern-um).'

describe('a marked sentence', () => {
  it('links each part of a split verb to the same vocab', () => {
    const german = parseGerman(split)
    expect(german).toEqual([
      'Ich ',
      { text: 'kümmere mich', vocab: 'sich-kuemmern-um' },
      ' sofort ',
      { text: 'darum', vocab: 'sich-kuemmern-um' },
      '.',
    ])
    expect(markedVocab(german)).toEqual(['sich-kuemmern-um', 'sich-kuemmern-um'])
  })

  it('reads as plain text without its marks', () => {
    expect(plainText(parseGerman(split))).toBe('Ich kümmere mich sofort darum.')
    expect(plainText(parseGerman('Guten Tag (hallo)!'))).toBe('Guten Tag (hallo)!')
  })

  it.each([
    'Ein [Termin.',
    'Ein [Termin].',
    'Ein [Termin]().',
    'Ein [](termin).',
    'Ein [Termin] (termin).',
  ])('is incomplete in "%s"', (source) => {
    expect(hasOnlyCompleteMarks(source)).toBe(false)
  })
})

describe('an example with a focus', () => {
  it('separates the focus and keeps its marks', () => {
    expect(parseFocusedGerman('*[Füllen](ausfuellen)* Sie das *[aus](ausfuellen)*.')).toEqual([
      {
        german: [
          { text: 'Füllen', vocab: 'ausfuellen' },
        ],
        focused: true,
      },
      {
        german: [' Sie das '],
        focused: false,
      },
      {
        german: [
          { text: 'aus', vocab: 'ausfuellen' },
        ],
        focused: true,
      },
      {
        german: ['.'],
        focused: false,
      },
    ])
  })

  it('can cover part of a word', () => {
    expect(parseFocused('an*ge*meldet')).toEqual([
      { text: 'an', focused: false },
      { text: 'ge', focused: true },
      { text: 'meldet', focused: false },
    ])
  })

  it('is incomplete when the focus never ends', () => {
    expect(hasOnlyCompleteFocus('*Mir ist kalt.')).toBe(false)
    expect(hasOnlyCompleteFocus('*Mir* ist kalt.')).toBe(true)
  })
})
