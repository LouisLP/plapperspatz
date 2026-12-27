import type { Vocab } from '@plapperspatz/content'

export const KINDS = [
  'noun',
  'verb',
  'adjective',
  'adverb',
  'connector',
  'phrase',
] as const satisfies ReadonlyArray<Vocab['kind']>

export const KIND_LABELS: Readonly<Record<typeof KINDS[number], string>> = {
  noun: 'Noun',
  verb: 'Verb',
  adjective: 'Adjective',
  adverb: 'Adverb',
  connector: 'Connector',
  phrase: 'Phrase',
}
