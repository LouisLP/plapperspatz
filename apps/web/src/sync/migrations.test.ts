import { readdir, readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { PGlite } from '@electric-sql/pglite'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

const MIGRATIONS = join(import.meta.dirname, '../../../../supabase/migrations')
const LOUD = '00000000-0000-4000-8000-000000000001'
const QUIET = '00000000-0000-4000-8000-000000000002'
const REVIEW = '00000000-0000-4000-8000-00000000000a'

const SUPABASE = `
  create role anon;
  create role authenticated;
  create schema auth;
  create table auth.users (id uuid primary key);
  create function auth.uid() returns uuid language sql stable
    as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
  grant usage on schema auth, public to anon, authenticated;
  alter default privileges in schema public grant all on tables to anon, authenticated;
  insert into auth.users values ('${LOUD}'), ('${QUIET}');
`

const TABLES = ['reviews', 'finished_lessons', 'own_words'] as const

const INSERTS = {
  reviews: `insert into reviews (id, vocab_id, direction, rating, reviewed_at)
    values ('${REVIEW}', 'heizung', 'recognise', 'good', '2026-01-01T08:00:00Z')
    on conflict (user_id, id) do nothing`,
  finished_lessons: `insert into finished_lessons (id, lesson_id, finished_at)
    values ('${REVIEW}', 'heating', '2026-01-01T08:00:00Z')
    on conflict (user_id, id) do nothing`,
  own_words: `insert into own_words (id, vocab_id, word, changed_at)
    values ('${REVIEW}', 'own:${REVIEW}', '{"kind": "other"}', '2026-01-01T08:00:00Z')
    on conflict (user_id, id) do nothing`,
} as const satisfies Record<typeof TABLES[number], string>

const db = new PGlite()

async function run(role: 'anon' | 'authenticated', userId: string, sql: string): Promise<readonly unknown[]> {
  return db.transaction(async (tx) => {
    await tx.exec(`set local role ${role}; set local request.jwt.claim.sub = '${userId}'`)
    return (await tx.query(sql)).rows
  })
}

describe('progress tables', () => {
  beforeAll(async () => {
    await db.exec(SUPABASE)
    for (const file of (await readdir(MIGRATIONS)).sort())
      await db.exec(await readFile(join(MIGRATIONS, file), 'utf8'))
    for (const table of TABLES)
      await run('authenticated', LOUD, INSERTS[table])
  }, 60_000)

  afterAll(() => db.close())

  it.each(TABLES)('gives anonymous visitors nothing from %s', async (table) => {
    await expect(run('anon', '', `select * from ${table}`)).rejects.toThrow('permission denied')
    await expect(run('anon', '', INSERTS[table])).rejects.toThrow('permission denied')
  })

  it.each(TABLES)('shows %s to their owner only', async (table) => {
    expect(await run('authenticated', LOUD, `select * from ${table}`)).toHaveLength(1)
    expect(await run('authenticated', QUIET, `select * from ${table}`)).toEqual([])
  })

  it('refuses a review in somebody else\'s name', async () => {
    await expect(run('authenticated', QUIET, `insert into reviews (user_id, id, vocab_id, direction, rating, reviewed_at)
      values ('${LOUD}', gen_random_uuid(), 'heizung', 'recognise', 'good', now())`)).rejects.toThrow('row-level security')
  })

  it('refuses an own word that could clash with published vocab', async () => {
    await expect(run('authenticated', LOUD, `insert into own_words (id, vocab_id, word, changed_at)
      values (gen_random_uuid(), 'heizung', null, now())`)).rejects.toThrow('check constraint')
  })

  it.each(TABLES)('never changes or removes %s', async (table) => {
    await expect(run('authenticated', LOUD, `update ${table} set id = gen_random_uuid()`)).rejects.toThrow('permission denied')
    await expect(run('authenticated', LOUD, `delete from ${table}`)).rejects.toThrow('permission denied')
  })

  it('stores a review once, however often it is sent', async () => {
    await run('authenticated', LOUD, INSERTS.reviews)
    expect(await run('authenticated', LOUD, 'select * from reviews')).toHaveLength(1)
  })
})
