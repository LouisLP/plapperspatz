<script setup lang="ts">
import type { OwnWordId } from '@plapperspatz/core'
import { isOwnWordId } from '@plapperspatz/core'
import content from 'virtual:content'
import { computed, ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import BackLink from '@/components/BackLink.vue'
import LinkCard from '@/components/LinkCard.vue'
import StorageProblem from '@/components/StorageProblem.vue'
import UiButton from '@/components/ui/UiButton.vue'
import UiCallout from '@/components/ui/UiCallout.vue'
import UiConfirm from '@/components/ui/UiConfirm.vue'
import UiIcon from '@/components/ui/UiIcon.vue'
import VerbForms from '@/components/VerbForms.vue'
import VocabCard from '@/components/VocabCard.vue'
import VocabPreview from '@/components/VocabPreview.vue'
import VocabTerm from '@/components/VocabTerm.vue'
import { useOwnWords } from '@/composables/useOwnWords.ts'

const { id } = defineProps<{ id: string }>()

const router = useRouter()
const { state: ownWords, load, change } = useOwnWords()

void load()

const ownVocab = computed(() => ownWords.value.status === 'ready'
  ? ownWords.value.vocab.find(entry => entry.id === id)
  : undefined)
const vocab = computed(() => ownVocab.value ?? content.vocab.find(entry => entry.id === id))
const lessons = computed(() => content.lessons.filter(lesson => lesson.vocab.includes(id)))
const related = computed(() => ownWords.value.status === 'ready' && ownVocab.value
  ? ownWords.value.vocab.filter(entry => entry.id !== id).slice(0, 8)
  : content.vocab.filter(entry => entry.id !== id && lessons.value.some(lesson => lesson.vocab.includes(entry.id))))
const perfectTense = content.references.find(page => page.id === 'perfect-tense')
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
    <template v-if="vocab">
      <VocabCard :vocab="vocab">
        <h1><VocabTerm :vocab="vocab" /></h1>
      </VocabCard>
      <div v-if="vocab.kind === 'verb'" class="verb">
        <section class="present">
          <h2 class="tense">
            Present
          </h2>
          <VerbForms class="forms" :present="vocab.present" />
        </section>
        <div class="perfect">
          <UiCallout v-if="vocab.perfect.startsWith('ist ')" tone="tip">
            <p>
              The perfect uses <strong lang="de">sein</strong>, not <strong lang="de">haben</strong>:
              say “<span lang="de">ich bin</span>”, not “<span lang="de">ich habe</span>”.
            </p>
          </UiCallout>
          <LinkCard
            v-if="perfectTense"
            icon="book-open"
            :to="{ name: 'reference-page', params: { id: perfectTense.id } }"
            :summary="perfectTense.summary"
          >
            {{ perfectTense.title }}
          </LinkCard>
        </div>
      </div>
      <section v-if="lessons.length > 0" class="group">
        <h2>In lessons</h2>
        <LinkCard
          v-for="lesson in lessons"
          :key="lesson.id"
          icon="graduation-cap"
          :to="{ name: 'lesson', params: { id: lesson.id } }"
          :summary="lesson.situation"
        >
          <span lang="de">{{ lesson.title.german }}</span>
        </LinkCard>
      </section>
      <section v-if="related.length > 0" :key="vocab.id">
        <h2>{{ ownVocab ? 'More of your words' : 'From the same lesson' }}</h2>
        <ul class="related">
          <li v-for="entry in related" :key="entry.id">
            <VocabPreview :vocab="entry" />
          </li>
        </ul>
      </section>
      <UiCallout v-if="vocab.status === 'draft'" tone="warning">
        <p>Nobody has reviewed this vocab yet, so it may contain mistakes.</p>
      </UiCallout>
    </template>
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
.group,
.perfect {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  align-content: start;
  gap: var(--gap-stack);
}

.verb {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, var(--width-column)), 1fr));
  align-items: start;
  gap: var(--gap-stack);
}

.present {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-card);
}

.tense {
  padding: var(--inset-control);
  border-bottom: 1px solid var(--color-border);
}

.forms {
  padding: var(--inset-card);
}

.related {
  display: flex;
  flex-wrap: wrap;
  column-gap: var(--gap-stack);
}

.actions {
  display: flex;
  gap: var(--gap-inline);
}
</style>
