import { GENDERS, LEVELS } from '@plapperspatz/core'
import { Schema, SchemaGetter } from 'effect'
import { hasOnlyCompleteMarks, parseGerman } from './sentence.ts'

const Id = Schema.String.pipe(Schema.check(Schema.isPattern(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)))
const Text = Schema.NonEmptyString
const Gender = Schema.Literals(GENDERS)
const Status = Schema.Literals(['draft', 'reviewed'])

const Translated = Schema.Struct({ german: Text, english: Text })

const German = Text.pipe(
  Schema.check(Schema.makeFilter(source => hasOnlyCompleteMarks(source)
    || 'a vocab mark must look like [kümmere mich](sich-kuemmern-um)')),
  Schema.decodeTo(
    Schema.Array(Schema.Union([
      Schema.String,
      Schema.Struct({ text: Text, vocab: Id }),
    ])),
    {
      decode: SchemaGetter.transform(parseGerman),
      encode: SchemaGetter.forbidden(() => 'content is only ever read'),
    },
  ),
)

const Sentence = Schema.Struct({ german: German, english: Text })

const entry = {
  id: Id,
  level: Schema.Literals(LEVELS),
  status: Status,
}

const word = {
  ...entry,
  german: Text,
  english: Text,
  example: Sentence,
}

const Noun = Schema.Struct({
  ...word,
  kind: Schema.Literals(['noun']),
  gender: Gender,
  plural: Schema.NullOr(Text),
})

const Verb = Schema.Struct({
  ...word,
  kind: Schema.Literals(['verb']),
  perfect: Text,
})

const Other = Schema.Struct({
  ...word,
  kind: Schema.Literals([
    'phrase',
    'adjective',
    'adverb',
    'connector',
  ]),
})

const Vocab = Schema.Union([Noun, Verb, Other])

const BuildExercise = Schema.Struct({
  kind: Schema.Literals(['build']),
  english: Text,
  german: Text,
})

const GapExercise = Schema.Struct({
  kind: Schema.Literals(['gap']),
  sentence: Text.pipe(Schema.check(Schema.isPattern(/^[^_]*___[^_]*$/))),
  answer: Text,
  hint: Text,
})

const Exercise = Schema.Union([BuildExercise, GapExercise])

export const Lesson = Schema.Struct({
  ...entry,
  title: Translated,
  situation: Text,
  dialogue: Schema.NonEmptyArray(Schema.Struct({
    ...Sentence.fields,
    speaker: Text,
  })),
  vocab: Schema.NonEmptyArray(Id),
  grammar: Schema.Struct({ explanation: Text, reference: Id }),
  exercises: Schema.NonEmptyArray(Exercise),
})

export const Reference = Schema.Struct({
  ...entry,
  title: Text,
  summary: Text,
  sections: Schema.NonEmptyArray(Schema.Struct({
    heading: Text,
    body: Text,
    table: Schema.optionalKey(Schema.Struct({
      columns: Schema.NonEmptyArray(Text),
      rows: Schema.NonEmptyArray(Schema.NonEmptyArray(Text)),
    })),
  })),
})

export const VocabFile = Schema.NonEmptyArray(Vocab)

export type Status = typeof Status.Type
export type Vocab = typeof Vocab.Type
export type Exercise = typeof Exercise.Type
export type Lesson = typeof Lesson.Type
export type Reference = typeof Reference.Type

export interface Content {
  readonly vocab: readonly Vocab[]
  readonly lessons: readonly Lesson[]
  readonly references: readonly Reference[]
}
