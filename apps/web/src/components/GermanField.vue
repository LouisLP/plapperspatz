<script setup lang="ts">
import { nextTick, useTemplateRef } from 'vue'

const { id, sentence } = defineProps<{ id: string, sentence: boolean }>()

const model = defineModel<string>({ required: true })

const LETTERS = ['ä', 'ö', 'ü', 'ß', 'Ä', 'Ö', 'Ü']

const field = useTemplateRef('field')

async function insert(letter: string): Promise<void> {
  const input = field.value
  if (!input)
    return

  const start = input.selectionStart ?? input.value.length
  const end = input.selectionEnd ?? start
  model.value = input.value.slice(0, start) + letter + input.value.slice(end)
  await nextTick()
  input.focus()
  input.setSelectionRange(start + letter.length, start + letter.length)
}

defineExpose({
  focus: () => field.value?.focus(),
})
</script>

<template>
  <div class="german">
    <input
      :id="id"
      ref="field"
      v-model="model"
      class="field"
      type="text"
      lang="de"
      autocomplete="off"
      autocorrect="off"
      :autocapitalize="sentence ? 'sentences' : 'off'"
      spellcheck="false"
      enterkeyhint="done"
    >
    <div class="letters" role="group" aria-label="German letters">
      <button
        v-for="letter in LETTERS"
        :key="letter"
        class="letter"
        type="button"
        lang="de"
        @pointerdown.prevent
        @click="insert(letter)"
      >
        {{ letter }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.german {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--gap-inline);
}

.field {
  width: 100%;
  min-height: var(--control-height);
  padding: var(--inset-control);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-control);
}

.letters {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, var(--control-height)));
  gap: var(--inset-group);
}

.letter {
  min-height: var(--control-height);
  background: var(--color-surface-muted);
  border-radius: var(--radius-control);
  color: var(--color-text);
  font-weight: 700;
}
</style>
