import { GENDERS, LEVELS } from '@plapperspatz/core'
import { Schema, SchemaGetter } from 'effect'
import { hasOnlyCompleteFocus, hasOnlyCompleteMarks, parseFocused, parseFocusedGerman, parseGerman } from './sentence.ts'

const Id = Schema.String.pipe(Schema.check(Schema.isPattern(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)))
const Text = Schema.NonEmptyString
const Gender = Schema.Literals(GENDERS)
const Status = Schema.Literals(['draft', 'reviewed'])

const Translated = Schema.Struct({ german: Text, english: Text })

const MarkedText = Text.pipe(
  Schema.check(Schema.makeFilter(source => hasOnlyCompleteMarks(source)
    || 'a vocab mark must look like [kümmere mich](sich-kuemmern-um)')),
)

const GermanParts = Schema.Array(Schema.Union([
  Schema.String,
  Schema.Struct({ text: Text, vocab: Id }),
]))

const German = MarkedText.pipe(
  Schema.decodeTo(
    GermanParts,
    {
      decode: SchemaGetter.transform(parseGerman),
      encode: SchemaGetter.forbidden(() => 'content is only ever read'),
    },
  ),
)

const Sentence = Schema.Struct({ german: German, english: Text })

const focus = Schema.makeFilter<string>(source => hasOnlyCompleteFocus(source)
  || 'the focus must look like *mir*')

const FocusedGerman = MarkedText.pipe(
  Schema.check(focus),
  Schema.decodeTo(
    Schema.Array(Schema.Struct({ german: GermanParts, focused: Schema.Boolean })),
    {
      decode: SchemaGetter.transform(parseFocusedGerman),
      encode: SchemaGetter.forbidden(() => 'content is only ever read'),
    },
  ),
)

const FocusedText = Text.pipe(
  Schema.check(focus),
  Schema.decodeTo(
    Schema.Array(Schema.Struct({ text: Text, focused: Schema.Boolean })),
    {
      decode: SchemaGetter.transform(parseFocused),
      encode: SchemaGetter.forbidden(() => 'content is only ever read'),
    },
  ),
)

const Examples = Schema.NonEmptyArray(Schema.Struct({ german: FocusedGerman, english: Text }))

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
  present: Schema.Struct({
    ich: Text,
    du: Text,
    er: Text,
    wir: Text,
    ihr: Text,
    sie: Text,
  }),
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

const GrammarBlock = Schema.Union([
  Schema.Struct({
    kind: Schema.Literals(['examples']),
    examples: Examples,
  }),
  Schema.Struct({
    kind: Schema.Literals(['word-order']),
    columns: Schema.NonEmptyArray(Schema.Struct({
      label: Text,
      verb: Schema.optionalKey(Schema.Boolean),
    })),
    sentences: Schema.NonEmptyArray(Schema.Struct({
      german: Schema.NonEmptyArray(German),
      english: Text,
    })),
  }),
  Schema.Struct({
    kind: Schema.Literals(['comparison']),
    sides: Schema.NonEmptyArray(Schema.Struct({ title: Text, examples: Examples })),
  }),
  Schema.Struct({
    kind: Schema.Literals(['callout']),
    tone: Schema.Literals(['tip', 'warning']),
    text: FocusedText,
  }),
  Schema.Struct({
    kind: Schema.Literals(['table']),
    columns: Schema.NonEmptyArray(Text),
    rows: Schema.NonEmptyArray(Schema.NonEmptyArray(FocusedText)),
  }),
])

export const Lesson = Schema.Struct({
  ...entry,
  title: Translated,
  icon: Schema.Literals([
    'bread',
    'calendar',
    'coffee',
    'confetti',
    'identification-card',
    'stethoscope',
    'thermometer',
    'train',
  ]),
  situation: Text,
  dialogue: Schema.NonEmptyArray(Schema.Struct({
    ...Sentence.fields,
    speaker: Text,
  })),
  vocab: Schema.NonEmptyArray(Id),
  grammar: Schema.Struct({
    explanation: FocusedText,
    blocks: Schema.NonEmptyArray(GrammarBlock),
    reference: Id,
  }),
  exercises: Schema.NonEmptyArray(Exercise),
})

export const Reference = Schema.Struct({
  ...entry,
  title: Text,
  summary: Text,
  example: Schema.Struct({ german: FocusedText, english: Text }),
  sections: Schema.NonEmptyArray(Schema.Struct({
    heading: Text,
    body: FocusedText,
    blocks: Schema.optionalKey(Schema.NonEmptyArray(GrammarBlock)),
  })),
})

export const VocabFile = Schema.NonEmptyArray(Vocab)

export type Status = typeof Status.Type
export type Vocab = typeof Vocab.Type
export type Exercise = typeof Exercise.Type
export type Lesson = typeof Lesson.Type
export type Reference = typeof Reference.Type
export type GrammarBlock = typeof GrammarBlock.Type

export interface Content {
  readonly vocab: readonly Vocab[]
  readonly lessons: readonly Lesson[]
  readonly references: readonly Reference[]
}
