import type { AnyVocab } from './anyVocab.ts'
import type { IconName } from '@/components/ui/icons.ts'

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

export const KIND_ICONS: Readonly<Record<typeof KINDS[number], IconName>> = {
  noun: 'cube',
  verb: 'running',
  adjective: 'palette',
  adverb: 'gauge',
  connector: 'link',
  phrase: 'chat',
  other: 'dots-three-circle',
}
