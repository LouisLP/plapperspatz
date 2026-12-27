<script setup lang="ts">
import type { German } from '@plapperspatz/content'
import { plainText } from '@plapperspatz/content'
import GermanText from './GermanText.vue'
import SpokenGerman from './SpokenGerman.vue'

const { german, concealed = [] } = defineProps<{ german: German, concealed?: readonly string[] }>()
</script>

<template>
  <SpokenGerman :german="plainText(german)">
    <p lang="de">
      <GermanText :german="german" :concealed="concealed" />
    </p>
  </SpokenGerman>
</template>
