import type { Content } from './schema.ts'
import { readdir, readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { Result, Schema } from 'effect'
import { parse } from 'yaml'
import { findProblems } from './check.ts'
import { Lesson, Reference, VocabFile } from './schema.ts'

export const DATA_DIR = fileURLToPath(new URL('../data', import.meta.url))

export class ContentError extends Error {
  override name = 'ContentError'

  constructor(problems: readonly string[]) {
    super(`Invalid content:\n${problems.map(problem => `- ${problem}`).join('\n')}`)
  }
}

interface Decoded<T> {
  readonly values: readonly T[]
  readonly problems: readonly string[]
}

async function decodeFolder<S extends Schema.ConstraintDecoder<unknown>>(
  folder: string,
  schema: S,
): Promise<Decoded<S['Type']>> {
  const decode = Schema.decodeUnknownResult(schema, { errors: 'all', onExcessProperty: 'error' })
  const files = (await readdir(folder)).filter(file => file.endsWith('.yaml')).sort()
  const results = await Promise.all(files.map(async file => ({
    file,
    result: decode(parse(await readFile(join(folder, file), 'utf8'))),
  })))

  return {
    values: results.flatMap(({ result }) => Result.isSuccess(result)
      ? [result.success]
      : []),
    problems: results.flatMap(({ file, result }) =>
      Result.isFailure(result)
        ? [`${file}: ${result.failure.message}`]
        : []),
  }
}

export async function loadContent(dataDir = DATA_DIR): Promise<Content> {
  const [vocab, lessons, references] = await Promise.all([
    decodeFolder(join(dataDir, 'vocab'), VocabFile),
    decodeFolder(join(dataDir, 'lessons'), Lesson),
    decodeFolder(join(dataDir, 'reference'), Reference),
  ])
  const content: Content = {
    vocab: vocab.values.flat(),
    lessons: lessons.values,
    references: references.values,
  }
  const invalidFiles = [
    ...vocab.problems,
    ...lessons.problems,
    ...references.problems,
  ]
  const problems = invalidFiles.length > 0
    ? invalidFiles
    : findProblems(content)

  if (problems.length > 0)
    throw new ContentError(problems)

  return content
}
