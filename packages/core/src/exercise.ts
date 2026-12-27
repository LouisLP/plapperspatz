export interface AnswerPart {
  readonly kind: 'same' | 'missing' | 'extra'
  readonly text: string
}

export type AnswerCheck
  = | { readonly correct: true, readonly miscapitalised: readonly string[] }
    | { readonly correct: false, readonly parts: readonly AnswerPart[] }

function wordsOf(sentence: string): readonly string[] {
  return sentence
    .normalize('NFC')
    .replace(/[’‘]/g, '\'')
    .replace(/[\s\p{P}]+$/u, '')
    .split(/\s+/)
    .filter(word => word !== '')
}

function sameIgnoringCase(a: string, b: string): boolean {
  return a.toLowerCase() === b.toLowerCase()
}

function findMiscapitalised(expected: readonly string[], typed: string): readonly string[] {
  let position = 0
  return expected.filter((word) => {
    const start = position
    position += word.length
    return typed.slice(start, position) !== word
  }).map(word => word.replace(/\p{P}+$/u, ''))
}

function compareWords(expected: readonly string[], typed: readonly string[]): readonly AnswerPart[] {
  const lengths = new Map<string, number>()
  const sharedFrom = (e: number, t: number) => lengths.get(`${e}:${t}`) ?? 0

  for (let e = expected.length - 1; e >= 0; e--) {
    for (let t = typed.length - 1; t >= 0; t--) {
      lengths.set(`${e}:${t}`, sameIgnoringCase(expected[e]!, typed[t]!)
        ? sharedFrom(e + 1, t + 1) + 1
        : Math.max(sharedFrom(e + 1, t), sharedFrom(e, t + 1)))
    }
  }

  const parts: AnswerPart[] = []
  let e = 0
  let t = 0
  while (e < expected.length || t < typed.length) {
    const wanted = expected[e]
    const given = typed[t]
    if (wanted !== undefined && given !== undefined && sameIgnoringCase(wanted, given)) {
      parts.push({ kind: 'same', text: wanted })
      e++
      t++
    }
    else if (given !== undefined && (wanted === undefined || sharedFrom(e, t + 1) >= sharedFrom(e + 1, t))) {
      parts.push({ kind: 'extra', text: given })
      t++
    }
    else if (wanted !== undefined) {
      parts.push({ kind: 'missing', text: wanted })
      e++
    }
  }
  return parts
}

export function checkAnswer(expected: string, typed: string): AnswerCheck {
  const expectedWords = wordsOf(expected)
  const typedWords = wordsOf(typed)
  const joined = typedWords.join('')

  return sameIgnoringCase(expectedWords.join(''), joined)
    ? {
        correct: true,
        miscapitalised: findMiscapitalised(expectedWords, joined),
      }
    : {
        correct: false,
        parts: compareWords(expectedWords, typedWords),
      }
}
