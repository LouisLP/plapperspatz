<script setup lang="ts">
import type { OwnWordId } from '@plapperspatz/core'
import { isOwnWordId } from '@plapperspatz/core'
import content from 'virtual:content'
import { computed, ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import BackLink from '@/components/BackLink.vue'
import EntryCard from '@/components/EntryCard.vue'
import SpokenGerman from '@/components/SpokenGerman.vue'
import StorageProblem from '@/components/StorageProblem.vue'
import UiButton from '@/components/ui/UiButton.vue'
import UiConfirm from '@/components/ui/UiConfirm.vue'
import UiIcon from '@/components/ui/UiIcon.vue'
import VocabExample from '@/components/VocabExample.vue'
import VocabTerm from '@/components/VocabTerm.vue'
import { useOwnWords } from '@/composables/useOwnWords.ts'
import { KIND_LABELS } from '@/vocab/kinds.ts'
import { spokenVocab } from '@/vocab/spokenVocab.ts'

const { id } = defineProps<{ id: string }>()

const router = useRouter()
const { state: ownWords, load, change } = useOwnWords()

void load()

const ownVocab = computed(() => ownWords.value.status === 'ready'
  ? ownWords.value.vocab.find(entry => entry.id === id)
  : undefined)
const vocab = computed(() => ownVocab.value ?? content.vocab.find(entry => entry.id === id))
const lessons = computed(() => content.lessons.filter(lesson => lesson.vocab.includes(id)))
const deleteFailed = ref(false)

async function remove(ownId: OwnWordId): Promise<void> {
  deleteFailed.value = await change(ownId, null) === 'failed'
  if (!deleteFailed.value)
    await router.replace({ name: 'vocab' })
}
</script>

<template>
  <section class="page">
    <BackLink :to="{ name: 'vocab', query: $route.query }">
      Back to vocab
    </BackLink>
    <EntryCard v-if="vocab" :entry="vocab">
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
        <div v-if="vocab.example">
          <dt>Example</dt>
          <dd>
            <VocabExample :vocab="vocab" />
          </dd>
        </div>
        <div v-if="vocab.status !== 'own'">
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
    <h1 v-else-if="!isOwnWordId(id) || ownWords.status === 'ready'">
      This vocab does not exist
    </h1>
    <StorageProblem v-else-if="ownWords.status === 'failed'" />
    <div v-if="ownVocab" class="actions">
      <UiButton as-child>
        <RouterLink :to="{ name: 'edit-word', params: { id }, query: $route.query }">
          <UiIcon name="pencil" />
          Edit
        </RouterLink>
      </UiButton>
      <UiConfirm
        title="Delete this word?"
        description="It disappears from Vocab and your sessions on all your devices."
        action="Delete word"
        @confirm="remove(ownVocab.id)"
      >
        <UiButton variant="quiet">
          <UiIcon name="trash" />
          Delete
        </UiButton>
      </UiConfirm>
    </div>
    <p v-if="deleteFailed" role="alert">
      This couldn't be deleted on this device. Please try again.
    </p>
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

dt {
  color: var(--color-text-muted);
}

dt {
  font-size: var(--text-small);
  font-weight: 700;
}

.actions {
  display: flex;
  gap: var(--gap-inline);
}
</style>
