import { computed, shallowRef } from 'vue'

const synthesis = 'speechSynthesis' in window
  ? window.speechSynthesis
  : undefined

const voices = shallowRef<SpeechSynthesisVoice[]>([])

const voice = computed(() => {
  const german = voices.value.filter(({ lang, localService }) => localService && /^de(?:[-_]|$)/i.test(lang))
  return german.find(({ lang }) => /^de[-_]de/i.test(lang)) ?? german[0]
})

function updateVoices(): void {
  voices.value = synthesis?.getVoices() ?? []
}

updateVoices()
synthesis?.addEventListener('voiceschanged', updateVoices)

const canSpeak = computed(() => voice.value !== undefined)

function stop(): void {
  synthesis?.cancel()
}

function speak(german: string): void {
  if (!voice.value)
    return

  stop()
  const utterance = new SpeechSynthesisUtterance(german)
  utterance.voice = voice.value
  utterance.lang = voice.value.lang
  synthesis?.speak(utterance)
}

export function useSpeech() {
  return { canSpeak, speak, stop }
}
