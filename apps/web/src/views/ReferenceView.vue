<script setup lang="ts">
import content from 'virtual:content'
import FocusedText from '@/components/FocusedText.vue'
import LevelGroups from '@/components/LevelGroups.vue'
import OverviewCard from '@/components/OverviewCard.vue'
import PageStack from '@/components/PageStack.vue'
import TranslatedSentence from '@/components/TranslatedSentence.vue'
</script>

<template>
  <PageStack title="Reference">
    <LevelGroups v-slot="{ entry }" :entries="content.references">
      <OverviewCard :to="{ name: 'reference-page', params: { id: entry.id } }">
        <template #title>
          {{ entry.title }}
        </template>
        <TranslatedSentence :english="entry.example.english">
          <p lang="de">
            <FocusedText :segments="entry.example.german" />
          </p>
        </TranslatedSentence>
      </OverviewCard>
    </LevelGroups>
  </PageStack>
</template>
