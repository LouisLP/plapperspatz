import type { Gender } from './gender.ts'

export type OwnWordId = `own:${string}`

interface OwnText {
  readonly german: string
  readonly english: string
  readonly example: string | null
}

interface OwnNoun extends OwnText {
  readonly kind: 'noun'
  readonly gender: Gender
  readonly plural: string | null
}

interface OwnOther extends OwnText {
  readonly kind: 'other'
}

export type OwnWord = OwnNoun | OwnOther

export type OwnVocab = OwnWord & {
  readonly id: OwnWordId
  readonly status: 'own'
}

export interface OwnWordChange {
  readonly id: string
  readonly vocabId: OwnWordId
  readonly word: OwnWord | null
  readonly changedAt: string
}

function chronologically(a: OwnWordChange, b: OwnWordChange): number {
  return Date.parse(a.changedAt) - Date.parse(b.changedAt) || (a.id < b.id
    ? -1
    : 1)
}

export function ownWordId(uuid: string): OwnWordId {
  return `own:${uuid}`
}

export function isOwnWordId(id: string): id is OwnWordId {
  return id.startsWith('own:')
}

export function changeOwnWord(
  log: readonly OwnWordChange[],
  change: Omit<OwnWordChange, 'changedAt'>,
  now: Date,
): OwnWordChange {
  const earlier = log
    .filter(({ vocabId }) => vocabId === change.vocabId)
    .map(({ changedAt }) => Date.parse(changedAt) + 1)
  return {
    ...change,
    changedAt: new Date(Math.max(now.getTime(), ...earlier)).toISOString(),
  }
}

export function currentOwnVocab(log: readonly OwnWordChange[]): readonly OwnVocab[] {
  const latest = new Map([...log].sort(chronologically).map(({ vocabId, word }) => [vocabId, word]))
  return [
    ...latest,
  ].flatMap(([id, word]) => word
    ? [
        { ...word, id, status: 'own' as const },
      ]
    : []).reverse()
}
