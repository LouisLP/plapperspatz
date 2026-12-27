<script setup lang="ts">
import { LEVELS } from '@plapperspatz/core'
import content from 'virtual:content'
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import LevelHeading from '@/components/LevelHeading.vue'
import PageStack from '@/components/PageStack.vue'
import SparrowImage from '@/components/SparrowImage.vue'
import StorageProblem from '@/components/StorageProblem.vue'
import UiButton from '@/components/ui/UiButton.vue'
import UiIcon from '@/components/ui/UiIcon.vue'
import UiSearchField from '@/components/ui/UiSearchField.vue'
import UiToggleGroup from '@/components/ui/UiToggleGroup.vue'
import VocabList from '@/components/VocabList.vue'
import { useOwnWords } from '@/composables/useOwnWords.ts'
import { KIND_ICONS, KIND_LABELS, KINDS } from '@/vocab/kinds.ts'
import { matchesSearch } from '@/vocab/matchesSearch.ts'
import { useVocabFilters } from '@/vocab/useVocabFilters.ts'

const { search, levels, kinds, clear } = useVocabFilters()
const { state: ownWords, load } = useOwnWords()

void load()

const levelOptions = LEVELS.map(level => ({ value: level, label: level }))
const kindOptions = KINDS.map(kind => ({ value: kind, label: KIND_LABELS[kind], icon: KIND_ICONS[kind] }))

const vocabs = computed(() => [
  ...(ownWords.value.status === 'ready'
    ? ownWords.value.vocab
    : []),
  ...content.vocab,
])

const results = computed(() => vocabs.value.filter(vocab =>
  (levels.value.length === 0 || (vocab.status !== 'own' && levels.value.includes(vocab.level)))
  && (kinds.value.length === 0 || kinds.value.includes(vocab.kind))
  && matchesSearch(vocab, search.value))
  .sort((a, b) => KINDS.indexOf(a.kind) - KINDS.indexOf(b.kind) || a.german.localeCompare(b.german, 'de')))

const groups = computed(() => [
  {
    level: 'own' as const,
    vocab: results.value.filter(vocab => vocab.status === 'own'),
  },
  ...LEVELS.map(level => ({
    level,
    vocab: results.value.filter(vocab => vocab.status !== 'own' && vocab.level === level),
  })),
].filter(({ vocab }) => vocab.length > 0))
</script>

<template>
  <PageStack title="Vocab">
    <UiButton as-child class="start">
      <RouterLink :to="{ name: 'add-word' }">
        <UiIcon name="plus" />
        Add a word
      </RouterLink>
    </UiButton>
    <StorageProblem v-if="ownWords.status === 'failed'" />
    <UiSearchField v-model="search" label="Search German or English" />
    <UiToggleGroup v-model="levels" label="Level" :options="levelOptions" />
    <UiToggleGroup v-model="kinds" label="Type" :options="kindOptions" />
    <div class="results">
      <p class="message" role="status">
        {{ groups.length === 0 ? 'No vocab matches your search and filters.' : '' }}
      </p>
      <div v-if="groups.length === 0" class="nothing">
        <SparrowImage pose="lost" :size="176" />
        <UiButton @click="clear">
          Clear search and filters
        </UiButton>
      </div>
      <section v-for="{ level, vocab } in groups" :key="level" class="level">
        <LevelHeading :level="level" />
        <VocabList :vocab="vocab" />
      </section>
    </div>
  </PageStack>
</template>

<style scoped>
.start {
  justify-self: start;
}

.message {
  color: var(--color-text-muted);
  text-align: center;
}

.nothing {
  display: grid;
  justify-items: center;
  gap: var(--gap-stack);
}

.level {
  display: grid;
  gap: var(--gap-inline);
}

.level:not(:last-child) {
  margin-bottom: var(--gap-section);
}
</style>
