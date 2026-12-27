<script setup lang="ts">
import type { GermanSegment } from '@plapperspatz/content'
import { plainText } from '@plapperspatz/content'
import GermanText from './GermanText.vue'
import SpokenGerman from './SpokenGerman.vue'
import TranslatedSentence from './TranslatedSentence.vue'

const { examples } = defineProps<{
  examples: ReadonlyArray<{ readonly german: readonly GermanSegment[], readonly english: string }>
}>()
</script>

<template>
  <ul class="examples">
    <li v-for="({ german, english }, index) in examples" :key="index">
      <TranslatedSentence :english="english">
        <SpokenGerman :german="german.map(segment => plainText(segment.german)).join('')">
          <p lang="de">
            <template v-for="(segment, segmentIndex) in german" :key="segmentIndex">
              <strong v-if="segment.focused" class="focus"><GermanText :german="segment.german" /></strong>
              <GermanText v-else :german="segment.german" />
            </template>
          </p>
        </SpokenGerman>
      </TranslatedSentence>
    </li>
  </ul>
</template>

<style scoped>
.examples {
  display: grid;
  gap: var(--gap-stack);
  overflow-wrap: anywhere;
}

.focus {
  color: var(--color-accent-text);
  font-weight: 700;
}
</style>
