<script setup lang="ts">
import content from 'virtual:content'
import EntryCard from '@/components/EntryCard.vue'
import PageStack from '@/components/PageStack.vue'
import VocabTerm from '@/components/VocabTerm.vue'
</script>

<template>
  <PageStack title="Vocab" intro="Words and phrases, always with an example.">
    <EntryCard v-for="vocab in content.vocab" :key="vocab.id" :level="vocab.level" :status="vocab.status">
      <p><VocabTerm :vocab="vocab" /> · {{ vocab.english }}</p>
      <p v-if="vocab.kind === 'noun' && vocab.plural" class="detail" lang="de">
        die {{ vocab.plural }}
      </p>
      <p v-else-if="vocab.kind === 'verb'" class="detail" lang="de">
        {{ vocab.perfect }}
      </p>
      <p lang="de">
        {{ vocab.example.german }}
      </p>
      <p class="detail">
        {{ vocab.example.english }}
      </p>
    </EntryCard>
  </PageStack>
</template>

<style scoped>
.detail {
  color: var(--color-text-muted);
}
</style>
