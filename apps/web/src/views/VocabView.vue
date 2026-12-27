<script setup lang="ts">
import { LEVELS } from '@plapperspatz/core'
import content from 'virtual:content'
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import EntryCard from '@/components/EntryCard.vue'
import PageStack from '@/components/PageStack.vue'
import UiButton from '@/components/ui/UiButton.vue'
import UiSearchField from '@/components/ui/UiSearchField.vue'
import UiToggleGroup from '@/components/ui/UiToggleGroup.vue'
import VocabTerm from '@/components/VocabTerm.vue'
import { KIND_LABELS, KINDS } from '@/vocab/kinds.ts'
import { matchesSearch } from '@/vocab/matchesSearch.ts'
import { useVocabFilters } from '@/vocab/useVocabFilters.ts'

const { search, levels, kinds, clear } = useVocabFilters()

const levelOptions = LEVELS.map(level => ({ value: level, label: level }))
const kindOptions = KINDS.map(kind => ({ value: kind, label: KIND_LABELS[kind] }))

const results = computed(() => content.vocab.filter(vocab =>
  (levels.value.length === 0 || levels.value.includes(vocab.level))
  && (kinds.value.length === 0 || kinds.value.includes(vocab.kind))
  && matchesSearch(vocab, search.value)))
</script>

<template>
  <PageStack title="Vocab" intro="Words and phrases, always with an example.">
    <UiSearchField v-model="search" label="Search German or English" />
    <UiToggleGroup v-model="levels" label="Level" :options="levelOptions" />
    <UiToggleGroup v-model="kinds" label="Type" :options="kindOptions" />
    <p class="count" role="status">
      {{ results.length === 0 ? 'No vocab matches your search and filters.' : `${results.length} of ${content.vocab.length} shown` }}
    </p>
    <UiButton v-if="results.length === 0" class="clear" @click="clear">
      Clear search and filters
    </UiButton>
    <EntryCard v-for="vocab in results" :key="vocab.id" class="entry" :level="vocab.level" :status="vocab.status">
      <RouterLink class="link" :to="{ name: 'vocab-entry', params: { id: vocab.id }, query: $route.query }">
        <VocabTerm :vocab="vocab" />
      </RouterLink>
      <p>{{ vocab.english }}</p>
    </EntryCard>
  </PageStack>
</template>

<style scoped>
.count {
  color: var(--color-text-muted);
}

.clear {
  justify-self: start;
}

.entry {
  position: relative;
}

.link {
  color: var(--color-text);
}

.link::after {
  position: absolute;
  inset: 0;
  content: '';
}
</style>
