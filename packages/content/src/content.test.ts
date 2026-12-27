import type { Content } from './schema.ts'
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { ownWordId } from '@plapperspatz/core'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { findProblems } from './check.ts'
import { loadContent } from './load.ts'
import { markedVocab } from './sentence.ts'

describe('published content', () => {
  let content: Content

  beforeEach(async () => {
    content = await loadContent()
  })

  it('is valid', () => {
    expect(content.vocab.length).toBeGreaterThan(0)
    expect(content.lessons.length).toBeGreaterThan(0)
    expect(content.references.length).toBeGreaterThan(0)
  })

  it('reports links to entries that do not exist', () => {
    const lesson = content.lessons.find(({ id }) => id === 'broken-heating')!
    expect(findProblems({
      vocab: [],
      lessons: [lesson],
      references: [],
    })).toEqual([
      ...lesson.dialogue.flatMap(({ german }) => markedVocab(german))
        .map(id => `the dialogue of lesson "${lesson.id}" marks unknown vocab "${id}"`),
      ...lesson.vocab.map(id => `lesson "${lesson.id}" uses unknown vocab "${id}"`),
      `lesson "${lesson.id}" links to unknown reference "${lesson.grammar.reference}"`,
    ])
  })

  it('reports duplicate ids', () => {
    const entry = content.vocab[0]!
    expect(findProblems({
      vocab: [entry, entry],
      lessons: [],
      references: [],
    }))
      .toEqual([`vocab "${entry.id}" is defined more than once`])
  })
})

describe('invalid files', () => {
  let dataDir: string

  beforeEach(async () => {
    dataDir = await mkdtemp(join(tmpdir(), 'plapperspatz-'))
    await Promise.all(['vocab', 'lessons', 'reference'].map(folder => mkdir(join(dataDir, folder))))
  })

  afterEach(() => rm(dataDir, { recursive: true }))

  it('rejects a noun without its article and plural, naming the file', async () => {
    await writeFile(join(dataDir, 'vocab', 'home.yaml'), `
- id: heizung
  kind: noun
  level: A2
  status: draft
  german: Heizung
  english: heating
  example:
    german: Die Heizung ist kalt.
    english: The heating is cold.
`)
    const error = await loadContent(dataDir).catch((error: unknown) => String(error))
    expect(error).toMatch(/home\.yaml/)
    expect(error).toMatch(/gender/)
    expect(error).toMatch(/plural/)
  })

  it.each([
    { german: 'Na ja, [es geht](gehen) so.', problem: 'the example of vocab "na-ja" marks unknown vocab "gehen"' },
    { german: 'Na ja, [es geht] so.', problem: 'a vocab mark must look like' },
  ])('rejects the mark in "$german"', async ({ german, problem }) => {
    await writeFile(join(dataDir, 'vocab', 'home.yaml'), `
- id: na-ja
  kind: phrase
  level: A2
  status: draft
  german: na ja
  english: oh well
  example:
    german: ${german}
    english: Oh well, it's all right.
`)
    await expect(loadContent(dataDir)).rejects.toThrow(problem)
  })

  it.each([
    {
      block: '{ kind: table, columns: [Verb, Perfect], rows: [[wohnen]] }',
      problem: 'reference "past" has uneven columns in "Forms"',
    },
    {
      block: '{ kind: word-order, columns: [{ label: Start }, { label: Verb }], sentences: [{ german: [Ich], english: I }] }',
      problem: 'reference "past" has uneven columns in "Forms"',
    },
    {
      block: '{ kind: examples, examples: [{ german: "Ich [gehe](gehen).", english: I am going. }] }',
      problem: 'an example in reference "past" marks unknown vocab "gehen"',
    },
    {
      block: '{ kind: examples, examples: [{ german: "Ich *gehe.", english: I am going. }] }',
      problem: 'the focus must look like',
    },
  ])('rejects the reference block $block', async ({ block, problem }) => {
    await writeFile(join(dataDir, 'reference', 'past.yaml'), `
id: past
level: A2
status: draft
title: The past
summary: Talk about the past.
example: { german: Ich *war* da., english: I was there. }
sections:
  - heading: Forms
    body: Learn these.
    blocks:
      - ${block}
`)
    await expect(loadContent(dataDir)).rejects.toThrow(problem)
  })

  it.each([
    {
      block: '{ kind: table, columns: [Verb, Perfect], rows: [[wohnen]] }',
      problem: 'the grammar of lesson "small-talk" has uneven columns',
    },
    {
      block: '{ kind: examples, examples: [{ german: "Ich [gehe](gehen).", english: I am going. }] }',
      problem: 'the grammar of lesson "small-talk" marks unknown vocab "gehen"',
    },
  ])('rejects the lesson grammar block $block', async ({ block, problem }) => {
    await writeFile(join(dataDir, 'lessons', 'small-talk.yaml'), `
id: small-talk
level: A2
status: draft
title: { german: Hallo, english: Hello }
icon: coffee
situation: You meet someone.
dialogue:
  - { speaker: Du, german: Hallo!, english: Hello! }
vocab: [hallo]
grammar:
  explanation: Learn *these*.
  blocks:
    - ${block}
  reference: past
exercises:
  - { kind: build, english: Hello!, german: Hallo! }
`)
    await expect(loadContent(dataDir)).rejects.toThrow(problem)
  })

  it('rejects an id that could belong to an own word', async () => {
    await writeFile(join(dataDir, 'vocab', 'home.yaml'), `
- id: ${ownWordId('na-ja')}
  kind: phrase
  level: A2
  status: draft
  german: na ja
  english: oh well
  example:
    german: Na ja, es geht so.
    english: Oh well, it's all right.
`)
    await expect(loadContent(dataDir)).rejects.toThrow('id')
  })
})
