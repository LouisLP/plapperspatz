import { describe, expect, it } from 'vitest'
import { hasOnlyCompleteMarks, markedVocab, parseGerman, plainText } from './sentence.ts'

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
