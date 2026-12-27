import type { Content, GrammarBlock } from './schema.ts'
import type { German } from './sentence.ts'
import { markedVocab } from './sentence.ts'

function duplicates(ids: readonly string[]): readonly string[] {
  return [
    ...new Set(ids.filter((id, index) => ids.indexOf(id) !== index)),
  ]
}

function isUneven(block: GrammarBlock): boolean {
  switch (block.kind) {
    case 'table':
      return block.rows.some(row => row.length !== block.columns.length)
    case 'word-order':
      return block.sentences.some(({ german }) => german.length !== block.columns.length)
    default:
      return false
  }
}

function germanIn(block: GrammarBlock): readonly German[] {
  switch (block.kind) {
    case 'examples':
      return block.examples.flatMap(({ german }) => german.map(segment => segment.german))
    case 'comparison':
      return block.sides.flatMap(({ examples }) => examples)
        .flatMap(({ german }) => german.map(segment => segment.german))
    case 'word-order':
      return block.sentences.flatMap(({ german }) => german)
    default:
      return []
  }
}

export function findProblems({ vocab, lessons, references }: Content): readonly string[] {
  const vocabIds = new Set(vocab.map(({ id }) => id))
  const referenceIds = new Set(references.map(({ id }) => id))
  const unknownMarks = (german: German) => markedVocab(german).filter(id => !vocabIds.has(id))

  return [
    ...duplicates(vocab.map(({ id }) => id)).map(id => `vocab "${id}" is defined more than once`),
    ...duplicates(lessons.map(({ id }) => id)).map(id => `lesson "${id}" is defined more than once`),
    ...duplicates(references.map(({ id }) => id)).map(id => `reference "${id}" is defined more than once`),
    ...vocab.flatMap(({ id, example }) => unknownMarks(example.german)
      .map(marked => `the example of vocab "${id}" marks unknown vocab "${marked}"`)),
    ...lessons.flatMap(({ id, dialogue }) => dialogue.flatMap(({ german }) => unknownMarks(german))
      .map(marked => `the dialogue of lesson "${id}" marks unknown vocab "${marked}"`)),
    ...lessons.flatMap(lesson => lesson.vocab
      .filter(id => !vocabIds.has(id))
      .map(id => `lesson "${lesson.id}" uses unknown vocab "${id}"`)),
    ...lessons
      .filter(({ grammar }) => !referenceIds.has(grammar.reference))
      .map(({ id, grammar }) => `lesson "${id}" links to unknown reference "${grammar.reference}"`),
    ...lessons
      .filter(({ grammar }) => grammar.blocks.some(isUneven))
      .map(({ id }) => `the grammar of lesson "${id}" has uneven columns`),
    ...lessons.flatMap(({ id, grammar }) => grammar.blocks.flatMap(germanIn)
      .flatMap(unknownMarks)
      .map(marked => `the grammar of lesson "${id}" marks unknown vocab "${marked}"`)),
    ...references.flatMap(({ id, sections }) => sections
      .filter(({ blocks = [] }) => blocks.some(isUneven))
      .map(({ heading }) => `reference "${id}" has uneven columns in "${heading}"`)),
    ...references.flatMap(({ id, sections }) => sections
      .flatMap(({ blocks = [] }) => blocks.flatMap(germanIn))
      .flatMap(unknownMarks)
      .map(marked => `an example in reference "${id}" marks unknown vocab "${marked}"`)),
  ]
}
