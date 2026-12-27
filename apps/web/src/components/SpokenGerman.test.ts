import type { Exercise, Vocab } from '@plapperspatz/content'
import type { VueWrapper } from '@vue/test-utils'
import { mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import FlashCard from './FlashCard.vue'
import LessonDialogue from './LessonDialogue.vue'
import LessonExercise from './LessonExercise.vue'

const device = vi.hoisted(() => {
  const synthesis = Object.assign(new EventTarget(), {
    getVoices: vi.fn(),
    speak: vi.fn(),
    cancel: vi.fn(),
  })
  vi.stubGlobal('speechSynthesis', synthesis)
  vi.stubGlobal('SpeechSynthesisUtterance', class {
    voice = null
    lang = ''
    text: string
    constructor(text: string) {
      this.text = text
    }
  })
  return synthesis
})

const builtIn = { lang: 'de-DE', localService: true }

async function offerVoices(...voices: Array<{ lang: string, localService: boolean }>): Promise<void> {
  device.getVoices.mockReturnValue(voices)
  device.dispatchEvent(new Event('voiceschanged'))
  await nextTick()
}

let wrapper: VueWrapper

const spoken = () => device.speak.mock.calls.map(([{ text }]) => text)
const listenButtons = () => wrapper.findAll('button[aria-label="Listen"]')

async function listenToAll(): Promise<void> {
  for (const button of listenButtons())
    await button.trigger('click')
}

const appointment: Vocab = {
  id: 'termin',
  level: 'A2',
  status: 'draft',
  kind: 'noun',
  german: 'Termin',
  gender: 'der',
  plural: 'Termine',
  english: 'appointment',
  example: {
    german: ['Ich habe einen Termin.'],
    english: 'I have an appointment.',
  },
}

const lines = [
  {
    speaker: 'Mia',
    german: ['Guten Tag!'],
    english: 'Hello!',
  },
] as const

describe('hearing the German', () => {
  beforeEach(async () => {
    vi.clearAllMocks()
    await offerVoices(builtIn)
  })

  afterEach(() => wrapper.unmount())

  it('speaks a noun with its article and the example on a recognise card', async () => {
    wrapper = mount(FlashCard, {
      props: { vocab: appointment, direction: 'recognise', concealed: [] },
    })
    expect(listenButtons()).toHaveLength(1)

    await wrapper.get('[data-main-action]').trigger('click')
    expect(device.speak).not.toHaveBeenCalled()

    await listenToAll()
    expect(spoken()).toEqual(['der Termin, die Termine', 'Ich habe einen Termin.'])
  })

  it('offers audio on a produce card only after flipping', async () => {
    wrapper = mount(FlashCard, {
      props: { vocab: appointment, direction: 'produce', concealed: [] },
    })
    expect(listenButtons()).toHaveLength(0)

    await wrapper.get('[data-main-action]').trigger('click')
    await listenToAll()
    expect(spoken()).toEqual(['der Termin, die Termine', 'Ich habe einen Termin.'])
  })

  it('speaks a dialogue line and stops when the learner leaves', async () => {
    wrapper = mount(LessonDialogue, {
      props: { lines },
    })
    await listenToAll()
    expect(spoken()).toEqual(['Guten Tag!'])

    device.cancel.mockClear()
    wrapper.unmount()
    expect(device.cancel).toHaveBeenCalled()
  })

  it('speaks the whole sentence of a gap exercise once it is checked', async () => {
    const exercise: Exercise = {
      kind: 'gap',
      sentence: 'Ich ___ müde.',
      answer: 'bin',
      hint: 'sein',
    }
    wrapper = mount(LessonExercise, {
      props: { exercise },
    })
    expect(listenButtons()).toHaveLength(0)

    await wrapper.get('input').setValue('bist')
    await wrapper.get('form').trigger('submit')
    await listenToAll()
    expect(spoken()).toEqual(['Ich bin müde.'])
  })

  it.each([
    { device: 'no voices', voices: [] },
    {
      device: 'only other languages',
      voices: [
        { lang: 'en-GB', localService: true },
      ],
    },
    {
      device: 'only an online German voice',
      voices: [
        { lang: 'de-DE', localService: false },
      ],
    },
  ])('hides the button with $device', async ({ voices }) => {
    wrapper = mount(LessonDialogue, {
      props: { lines },
    })
    expect(listenButtons()).toHaveLength(1)

    await offerVoices(...voices)
    expect(listenButtons()).toHaveLength(0)
  })

  it('prefers a voice from Germany and accepts Android language tags', async () => {
    const german = { lang: 'de_DE', localService: true }
    await offerVoices({ lang: 'de_AT', localService: true }, german)
    wrapper = mount(LessonDialogue, {
      props: { lines },
    })
    await listenToAll()

    expect(device.speak.mock.calls[0]?.[0].voice).toBe(german)
  })
})
