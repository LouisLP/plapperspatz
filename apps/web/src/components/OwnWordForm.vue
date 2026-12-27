<script setup lang="ts">
import type { OwnWord, OwnWordId } from '@plapperspatz/core'
import type { DraftProblem, OwnWordDraft } from '@/vocab/ownWordDraft.ts'
import { GENDERS } from '@plapperspatz/core'
import { ref, shallowRef, useId, useTemplateRef, watch } from 'vue'
import { useOwnWords } from '@/composables/useOwnWords.ts'
import { checkDraft, draftOf } from '@/vocab/ownWordDraft.ts'
import GermanField from './GermanField.vue'
import UiButton from './ui/UiButton.vue'
import UiSegmented from './ui/UiSegmented.vue'
import UiTextField from './ui/UiTextField.vue'

const { id, word } = defineProps<{ id: OwnWordId, word?: OwnWord }>()
const emit = defineEmits<{ saved: [] }>()

const articles: ReadonlyArray<{ value: OwnWordDraft['article'], label: string }> = [
  ...GENDERS.map(gender => ({ value: gender, label: gender })),
  { value: 'not-a-noun', label: 'Not a noun' },
]
const numbers = [
  { value: 'has-plural', label: 'Has a plural' },
  { value: 'no-plural', label: 'No plural' },
] as const

const { change } = useOwnWords()

const fieldId = useId()
const form = useTemplateRef('form')
const draft = ref(draftOf(word))
const problem = shallowRef<DraftProblem>()
const failed = ref(false)
const saving = ref(false)

watch(draft, () => problem.value = undefined, { deep: true })

async function save(): Promise<void> {
  if (saving.value)
    return

  const checked = checkDraft(draft.value)
  if ('problem' in checked) {
    problem.value = checked.problem
    form.value?.querySelector<HTMLElement>(`[data-field='${checked.problem.field}'] :is(input, [role='radio'])`)?.focus()
    return
  }

  saving.value = true
  failed.value = await change(id, checked.word) === 'failed'
  saving.value = false
  if (!failed.value)
    emit('saved')
}
</script>

<template>
  <form ref="form" class="form" novalidate @submit.prevent="save">
    <div data-field="german">
      <label :for="`${fieldId}-german`">German</label>
      <GermanField :id="`${fieldId}-german`" v-model="draft.german" :sentence="false" />
      <p v-if="problem?.field === 'german'" role="alert">
        {{ problem.message }}
      </p>
    </div>
    <div data-field="english">
      <UiTextField v-model="draft.english" label="English" name="english" type="text" autocomplete="off" />
      <p v-if="problem?.field === 'english'" role="alert">
        {{ problem.message }}
      </p>
    </div>
    <div data-field="article">
      <span aria-hidden="true">Article</span>
      <UiSegmented v-model="draft.article" label="Article" :options="articles" />
      <p v-if="problem?.field === 'article'" role="alert">
        {{ problem.message }}
      </p>
    </div>
    <template v-if="draft.article !== '' && draft.article !== 'not-a-noun'">
      <UiSegmented v-model="draft.number" label="Plural" :options="numbers" />
      <div v-if="draft.number === 'has-plural'" data-field="plural">
        <label :for="`${fieldId}-plural`">Plural (die …)</label>
        <GermanField :id="`${fieldId}-plural`" v-model="draft.plural" sentence />
        <p v-if="problem?.field === 'plural'" role="alert">
          {{ problem.message }}
        </p>
      </div>
    </template>
    <div>
      <label :for="`${fieldId}-example`">Example in German (optional)</label>
      <GermanField :id="`${fieldId}-example`" v-model="draft.example" sentence />
    </div>
    <p v-if="failed" role="alert">
      This couldn't be saved on this device. Please try again.
    </p>
    <UiButton type="submit" :disabled="saving">
      Save
    </UiButton>
  </form>
</template>

<style scoped>
.form {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--gap-stack);
}
</style>
