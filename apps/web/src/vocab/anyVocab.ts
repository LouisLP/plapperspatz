import type { Vocab } from '@plapperspatz/content'
import type { OwnVocab } from '@plapperspatz/core'

export type AnyVocab = Vocab | OwnVocab

export type TaggedEntry = Pick<Vocab, 'level' | 'status'> | Pick<OwnVocab, 'status'>
