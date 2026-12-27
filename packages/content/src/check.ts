import type { Content } from './schema.ts'

function duplicates(ids: readonly string[]): readonly string[] {
  return [
    ...new Set(ids.filter((id, index) => ids.indexOf(id) !== index)),
  ]
}

export function findProblems({ vocab, lessons, references }: Content): readonly string[] {
  const vocabIds = new Set(vocab.map(({ id }) => id))
  const referenceIds = new Set(references.map(({ id }) => id))

  return [
    ...duplicates(vocab.map(({ id }) => id)).map(id => `vocab "${id}" is defined more than once`),
    ...duplicates(lessons.map(({ id }) => id)).map(id => `lesson "${id}" is defined more than once`),
    ...duplicates(references.map(({ id }) => id)).map(id => `reference "${id}" is defined more than once`),
    ...lessons.flatMap(lesson => lesson.vocab
      .filter(id => !vocabIds.has(id))
      .map(id => `lesson "${lesson.id}" uses unknown vocab "${id}"`)),
    ...lessons
      .filter(({ grammar }) => !referenceIds.has(grammar.reference))
      .map(({ id, grammar }) => `lesson "${id}" links to unknown reference "${grammar.reference}"`),
    ...references.flatMap(({ id, sections }) => sections
      .filter(({ table }) => table?.rows.some(row => row.length !== table.columns.length))
      .map(({ heading }) => `reference "${id}" has an uneven table in "${heading}"`)),
  ]
}
