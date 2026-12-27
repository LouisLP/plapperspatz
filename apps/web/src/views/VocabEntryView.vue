<script setup lang="ts">
import content from 'virtual:content'
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import EntryCard from '@/components/EntryCard.vue'
import SpokenGerman from '@/components/SpokenGerman.vue'
import VocabTerm from '@/components/VocabTerm.vue'
import { KIND_LABELS } from '@/vocab/kinds.ts'
import { spokenVocab } from '@/vocab/spokenVocab.ts'

const { id } = defineProps<{ id: string }>()

const vocab = computed(() => content.vocab.find(entry => entry.id === id))
const lessons = computed(() => content.lessons.filter(lesson => lesson.vocab.includes(id)))
</script>

<template>
  <section class="page">
    <RouterLink :to="{ name: 'vocab', query: $route.query }">
      Back to vocab
    </RouterLink>
    <h1 v-if="!vocab">
      This vocab does not exist
    </h1>
    <EntryCard v-else :level="vocab.level" :status="vocab.status">
      <SpokenGerman :german="spokenVocab(vocab)">
        <h1><VocabTerm :vocab="vocab" /></h1>
      </SpokenGerman>
      <p>{{ vocab.english }}</p>
      <dl class="details">
        <div>
          <dt>Type</dt>
          <dd>{{ KIND_LABELS[vocab.kind] }}</dd>
        </div>
        <div v-if="vocab.kind === 'noun'">
          <dt>Plural</dt>
          <dd v-if="vocab.plural" lang="de">
            die {{ vocab.plural }}
          </dd>
          <dd v-else>
            No plural
          </dd>
        </div>
        <div v-if="vocab.kind === 'verb'">
          <dt>Perfect</dt>
          <dd lang="de">
            {{ vocab.perfect }}
          </dd>
        </div>
        <div>
          <dt>Example</dt>
          <dd>
            <SpokenGerman :german="vocab.example.german">
              <p lang="de">
                {{ vocab.example.german }}
              </p>
            </SpokenGerman>
          </dd>
          <dd class="translation">
            {{ vocab.example.english }}
          </dd>
        </div>
        <div>
          <dt>Lessons</dt>
          <dd v-for="lesson in lessons" :key="lesson.id">
            <RouterLink :to="{ name: 'lesson', params: { id: lesson.id } }" lang="de">
              {{ lesson.title.german }}
            </RouterLink>
          </dd>
          <dd v-if="lessons.length === 0">
            Not used in a lesson yet
          </dd>
        </div>
      </dl>
    </EntryCard>
  </section>
</template>

<style scoped>
.page,
.details {
  display: grid;
  gap: var(--gap-stack);
}

.details {
  margin-top: var(--gap-stack);
  overflow-wrap: anywhere;
}

dt,
.translation {
  color: var(--color-text-muted);
}

dt {
  font-size: var(--text-small);
  font-weight: 700;
}
</style>
