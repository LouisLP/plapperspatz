import type { Vocab } from '@plapperspatz/content'
import { describe, expect, it } from 'vitest'
import { matchesSearch } from './matchesSearch.ts'

const shared = {
  id: 'test',
  level: 'B1',
  status: 'draft',
  example: {
    german: ['Beispiel'],
    english: 'example',
  },
} as const

const inspection: Vocab = {
  ...shared,
  kind: 'noun',
  german: 'Überprüfung',
  gender: 'die',
  plural: 'Überprüfungen',
  english: 'inspection, check',
}

const firefighters: Vocab = {
  ...shared,
  kind: 'noun',
  german: 'Feuerwehr',
  gender: 'die',
  plural: 'Feuerwehren',
  english: 'fire brigade',
}

const close: Vocab = {
  ...shared,
  kind: 'verb',
  german: 'schließen',
  present: {
    ich: 'schließe',
    du: 'schließt',
    er: 'schließt',
    wir: 'schließen',
    ihr: 'schließt',
    sie: 'schließen',
  },
  perfect: 'hat geschlossen',
  english: 'to close (a door)',
}

describe('matchesSearch', () => {
  it.each([
    'Überprüfung',
    'U\u0308berpru\u0308fung',
    'ueberpruefung',
    'uberprufung',
    'ueberprufung',
    'die überprüfung',
    'Überprüfungen',
    'INSPECTION',
    ' check ',
    '',
  ])('finds die Überprüfung with "%s"', (search) => {
    expect(matchesSearch(inspection, search)).toBe(true)
  })

  it.each(['feuer', 'erwehr', 'brigade'])('finds die Feuerwehr with "%s"', (search) => {
    expect(matchesSearch(firefighters, search)).toBe(true)
  })

  it.each([
    'schliessen',
    'schließen',
    'geschlossen',
    '(a door)',
  ])('finds schließen with "%s"', (search) => {
    expect(matchesSearch(close, search)).toBe(true)
  })

  it('needs every word to match', () => {
    expect(matchesSearch(inspection, 'die feuerwehr')).toBe(false)
  })

  it('takes an umlaut in the search literally', () => {
    expect(matchesSearch(firefighters, 'fü')).toBe(false)
  })

  it('takes punctuation literally', () => {
    expect(matchesSearch(inspection, '.*')).toBe(false)
  })
})
