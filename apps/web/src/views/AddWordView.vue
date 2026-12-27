<script setup lang="ts">
import { ownWordId } from '@plapperspatz/core'
import { RouterLink, useRouter } from 'vue-router'
import OwnWordForm from '@/components/OwnWordForm.vue'
import PageStack from '@/components/PageStack.vue'

const router = useRouter()
const id = ownWordId(crypto.randomUUID())
</script>

<template>
  <PageStack title="Add a word" intro="A word or a whole phrase. Only you can see it.">
    <OwnWordForm :id="id" @saved="router.replace({ name: 'vocab' })" />
    <RouterLink :to="{ name: 'vocab' }">
      Cancel
    </RouterLink>
  </PageStack>
</template>
