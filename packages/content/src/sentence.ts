export interface Mark {
  readonly text: string
  readonly vocab: string
}

export type German = ReadonlyArray<string | Mark>

const MARK = /\[([^[\]]+)\]\(([^()\s]+)\)/g

export function hasOnlyCompleteMarks(source: string): boolean {
  return !/[[\]]/.test(source.replace(MARK, ''))
}

export function parseGerman(source: string): German {
  const parts: Array<string | Mark> = []
  let end = 0
  for (const match of source.matchAll(MARK)) {
    const [whole, text = '', vocab = ''] = match
    parts.push(source.slice(end, match.index), { text, vocab })
    end = match.index + whole.length
  }
  return [
    ...parts,
    source.slice(end),
  ].filter(part => part !== '')
}

export interface Segment {
  readonly text: string
  readonly focused: boolean
}

export interface GermanSegment {
  readonly german: German
  readonly focused: boolean
}

export function hasOnlyCompleteFocus(source: string): boolean {
  return source.split('*').length % 2 === 1
}

export function parseFocused(source: string): readonly Segment[] {
  return source.split('*')
    .map((text, index) => ({ text, focused: index % 2 === 1 }))
    .filter(({ text }) => text !== '')
}

export function parseFocusedGerman(source: string): readonly GermanSegment[] {
  return parseFocused(source).map(({ text, focused }) => ({
    german: parseGerman(text),
    focused,
  }))
}

export function markedVocab(german: German): readonly string[] {
  return german.flatMap(part => typeof part === 'string'
    ? []
    : [part.vocab])
}

export function plainText(german: German): string {
  return german.map(part => typeof part === 'string'
    ? part
    : part.text).join('')
}
