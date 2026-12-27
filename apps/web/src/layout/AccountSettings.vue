<script setup lang="ts">
import type { IconName } from '@/components/ui/icons.ts'
import type { LogInResult, SyncProblem } from '@/sync/useSync.ts'
import { computed, ref } from 'vue'
import UiButton from '@/components/ui/UiButton.vue'
import UiIcon from '@/components/ui/UiIcon.vue'
import UiTextField from '@/components/ui/UiTextField.vue'
import { useSync } from '@/sync/useSync.ts'

const PROBLEMS = {
  Unreachable: 'The sync server can\'t be reached right now. Syncing carries on by itself once it can.',
  Refused: 'The sync server turned this device\'s progress away.',
  Unreadable: 'The synced progress can\'t be read. Reload the page to get the latest version of the app.',
  DeviceStorageFailed: 'Progress can\'t be read or saved on this device. Reload the page to try again.',
} as const satisfies Record<SyncProblem, string>

const LOG_IN_PROBLEMS = {
  'wrong-credentials': 'That email and password don\'t match.',
  'unreachable': 'The server can\'t be reached. Check your connection and try again.',
  'refused': 'The server turned the login away. Try again later.',
} as const satisfies Record<Exclude<LogInResult, 'logged-in'>, string>

const { state, logIn, logOut } = useSync()

const statusIcon = computed<IconName>(() => {
  if (state.value.status === 'problem')
    return 'cloud-warning'
  return state.value.status === 'synced'
    ? 'cloud-check'
    : 'arrows-clockwise'
})

const email = ref('')
const password = ref('')
const busy = ref(false)
const logInProblem = ref('')

async function submit(): Promise<void> {
  if (busy.value)
    return

  busy.value = true
  logInProblem.value = ''
  const result = await logIn(email.value, password.value)
  if (result === 'logged-in')
    password.value = ''
  else
    logInProblem.value = LOG_IN_PROBLEMS[result]
  busy.value = false
}
</script>

<template>
  <section v-if="state.status !== 'unavailable'" class="account" aria-labelledby="account-heading">
    <h3 id="account-heading">
      Sync
    </h3>
    <form v-if="state.status === 'logged-out'" class="account" @submit.prevent="submit">
      <p>Log in to carry on with the same progress on your other devices.</p>
      <UiTextField v-model="email" label="Email" name="email" type="email" autocomplete="username" />
      <UiTextField
        v-model="password"
        label="Password"
        name="password"
        type="password"
        autocomplete="current-password"
      />
      <p v-if="logInProblem" role="alert">
        {{ logInProblem }}
      </p>
      <UiButton type="submit" variant="quiet" :disabled="busy">
        Log in
      </UiButton>
    </form>
    <template v-else>
      <div class="status">
        <UiIcon :name="statusIcon" />
        <p role="status">
          <template v-if="state.status === 'problem'">
            {{ PROBLEMS[state.problem] }} Your progress on this device is kept.
          </template>
          <template v-else-if="state.status === 'synced'">
            Your progress is synced.
          </template>
          <template v-else>
            Syncing…
          </template>
        </p>
      </div>
      <UiButton v-if="state.status !== 'checking'" variant="quiet" @click="logOut">
        Log out
      </UiButton>
    </template>
  </section>
</template>

<style scoped>
.account {
  display: grid;
  gap: var(--gap-stack);
}

.status {
  display: flex;
  align-items: center;
  gap: var(--gap-inline);
}
</style>
