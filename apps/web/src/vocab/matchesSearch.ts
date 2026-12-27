import type { AnyVocab } from './anyVocab.ts'

const SPELLINGS: Readonly<Record<string, string>> = {
  a: '[aä]',
  o: '[oö]',
  u: '[uü]',
  ae: '(?:ae|ä)',
  oe: '(?:oe|ö)',
  ue: '(?:ue|ü)',
}

function normalise(text: string): string {
  return text.normalize('NFC').toLowerCase().replaceAll('ß', 'ss')
}

function toPattern(word: string): RegExp {
  const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  return new RegExp(escaped.replace(/[aou]e|[aou]/g, letters => SPELLINGS[letters] ?? letters))
}

function searchableText(vocab: AnyVocab): string {
  const word = `${vocab.german} ${vocab.english}`
  switch (vocab.kind) {
    case 'noun':
      return `${vocab.gender} ${word} ${vocab.plural ?? ''}`
    case 'verb':
      return `${word} ${vocab.perfect}`
    default:
      return word
  }
}

export function matchesSearch(vocab: AnyVocab, search: string): boolean {
  const text = normalise(searchableText(vocab))
  return normalise(search)
    .split(/\s+/)
    .every(word => toPattern(word).test(text))
}
