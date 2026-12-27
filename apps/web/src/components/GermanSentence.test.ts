import type { German } from '@plapperspatz/content'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { router } from '@/router.ts'
import GermanSentence from './GermanSentence.vue'

const german: German = [
  'Ich ',
  { text: 'kümmere mich', vocab: 'sich-kuemmern-um' },
  ' sofort ',
  { text: 'darum', vocab: 'sich-kuemmern-um' },
  '.',
]

function open(concealed: readonly string[] = []) {
  return mount(GermanSentence, {
    attachTo: document.body,
    global: {
      plugins: [router],
    },
    props: { german, concealed },
  })
}

enableAutoUnmount(afterEach)

describe('a German sentence', () => {
  it('reads exactly like its plain text', () => {
    expect(open().get('p').element.textContent).toBe('Ich kümmere mich sofort darum.')
  })

  it.each([
    { part: 0, key: 'Enter' },
    { part: 1, key: ' ' },
  ])('previews the vocab from part $part with "$key"', async ({ part, key }) => {
    const mark = open().findAll('[role=button]')[part]!
    expect(mark.attributes('tabindex')).toBe('0')
    await mark.trigger('keydown', { key })
    await vi.waitFor(() => expect(document.querySelector('[role=dialog]')?.textContent).toContain('to take care of'))
  })

  it('shows concealed vocab as plain text', () => {
    const sentence = open(['sich-kuemmern-um'])
    expect(sentence.find('[role=button]').exists()).toBe(false)
    expect(sentence.get('p').element.textContent).toBe('Ich kümmere mich sofort darum.')
  })
})
