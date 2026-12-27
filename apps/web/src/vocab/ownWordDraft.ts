import type { Gender, OwnWord } from '@plapperspatz/core'

export interface OwnWordDraft {
  readonly german: string
  readonly english: string
  readonly example: string
  readonly article: Gender | 'not-a-noun' | ''
  readonly number: 'has-plural' | 'no-plural'
  readonly plural: string
}

export interface DraftProblem {
  readonly field: 'german' | 'english' | 'article' | 'plural'
  readonly message: string
}

type CheckedDraft
  = | { readonly word: OwnWord }
    | { readonly problem: DraftProblem }

function tidy(text: string): string {
  return text.normalize('NFC').trim().replace(/\s+/g, ' ')
}

function withoutArticle(noun: string): string {
  return tidy(noun).replace(/^(?:der|die|das)(?: |$)/i, '')
}

export function draftOf(word: OwnWord | undefined): OwnWordDraft {
  const noun = word?.kind === 'noun'
    ? word
    : undefined
  return {
    german: word?.german ?? '',
    english: word?.english ?? '',
    example: word?.example ?? '',
    article: noun?.gender ?? (word
      ? 'not-a-noun'
      : ''),
    number: noun?.plural === null
      ? 'no-plural'
      : 'has-plural',
    plural: noun?.plural ?? '',
  }
}

export function checkDraft({ german, english, example, article, number, plural }: OwnWordDraft): CheckedDraft {
  const isNoun = article !== '' && article !== 'not-a-noun'
  const text = {
    german: isNoun
      ? withoutArticle(german)
      : tidy(german),
    english: tidy(english),
    example: tidy(example) || null,
  }
  if (!text.german) {
    return {
      problem: { field: 'german', message: 'Add the German word or phrase.' },
    }
  }
  if (!text.english) {
    return {
      problem: { field: 'english', message: 'Add what it means in English.' },
    }
  }
  if (article === '') {
    return {
      problem: { field: 'article', message: 'Choose der, die or das, or “Not a noun”.' },
    }
  }
  if (!isNoun) {
    return {
      word: { ...text, kind: 'other' },
    }
  }
  if (number === 'no-plural') {
    return {
      word: {
        ...text,
        kind: 'noun',
        gender: article,
        plural: null,
      },
    }
  }

  const pluralForm = withoutArticle(plural)
  return pluralForm
    ? {
        word: {
          ...text,
          kind: 'noun',
          gender: article,
          plural: pluralForm,
        },
      }
    : {
        problem: { field: 'plural', message: 'Add the plural, or choose “No plural”.' },
      }
}
