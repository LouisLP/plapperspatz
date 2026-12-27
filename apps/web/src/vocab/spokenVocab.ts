import type { Vocab } from '@plapperspatz/content'

export function spokenVocab(vocab: Vocab): string {
  switch (vocab.kind) {
    case 'noun': {
      const singular = `${vocab.gender} ${vocab.german}`
      return vocab.plural
        ? `${singular}, die ${vocab.plural}`
        : singular
    }
    case 'verb':
      return `${vocab.german}, ${vocab.perfect}`
    default:
      return vocab.german
  }
}
