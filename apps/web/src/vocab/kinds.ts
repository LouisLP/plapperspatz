import type { AnyVocab } from './anyVocab.ts'

export const KINDS = [
  'noun',
  'verb',
  'adjective',
  'adverb',
  'connector',
  'phrase',
  'other',
] as const satisfies ReadonlyArray<AnyVocab['kind']>

export const KIND_LABELS: Readonly<Record<typeof KINDS[number], string>> = {
  noun: 'Noun',
  verb: 'Verb',
  adjective: 'Adjective',
  adverb: 'Adverb',
  connector: 'Connector',
  phrase: 'Phrase',
  other: 'Other',
}
