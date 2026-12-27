import type { VueWrapper } from '@vue/test-utils'
import { LEVELS } from '@plapperspatz/core'
import { flushPromises, mount } from '@vue/test-utils'
import content from 'virtual:content'
import { describe, expect, it, vi } from 'vitest'
import { RouterView } from 'vue-router'
import { router } from '@/router.ts'

async function open(path: string): Promise<VueWrapper> {
  await router.push(path)
  const wrapper = mount(RouterView, {
    global: {
      plugins: [router],
    },
  })
  await flushPromises()
  return wrapper
}

describe('reference pages', () => {
  it.each(content.references)('opens $id from its own address', async (page) => {
    const wrapper = await open(`/reference/${page.id}`)

    expect(wrapper.get('h1').text()).toBe(page.title)
    expect(wrapper.findAll('h2').map(heading => heading.text()))
      .toEqual(page.sections.map(({ heading }) => heading))
    expect(wrapper.text()).toContain(page.level)
    expect(wrapper.find('[aria-label^="Checked by AI"]').exists()).toBe(page.status === 'draft')
  })

  it('labels table columns and rows with header cells', async () => {
    const wrapper = await open('/reference/polite-requests')
    const table = wrapper.get('[aria-label="The three forms you need"]')

    expect(table.findAll('th[scope="col"]').map(cell => cell.text()))
      .toEqual(['Person', 'können', 'werden', 'haben'])
    expect(table.findAll('th[scope="row"]').map(cell => cell.text()))
      .toEqual([
        'ich',
        'du',
        'er / sie / es',
        'wir',
        'ihr',
        'sie / Sie',
      ])
    expect(table.findAll('tbody tr')[0]!.findAll('td').map(cell => cell.text()))
      .toEqual(['könnte', 'würde', 'hätte'])
  })

  it('shows word order in labelled columns with the translation below', async () => {
    const wrapper = await open('/reference/separable-verbs')
    const sentence = wrapper.get('tbody')

    expect(wrapper.get('table').findAll('th').map(cell => cell.text()))
      .toEqual(['Start', 'Verb', 'Middle', 'Prefix'])
    expect(sentence.findAll('[lang=de] td').map(cell => cell.text()))
      .toEqual(['Ich', 'fülle', 'das Formular', 'aus.'])
    expect(sentence.text()).toContain('I\'m filling in the form.')
  })

  it('emphasises the focus of an example without changing its text', async () => {
    const wrapper = await open('/reference/separable-verbs')
    const example = wrapper.findAll('li p[lang=de]').find(({ element }) => element.textContent === 'Füllen Sie das bitte aus.')

    expect(example?.findAll('strong').map(focus => focus.text())).toEqual(['Füllen', 'aus'])
  })

  it('shows every present form when a verb in the word order is pressed', async () => {
    const wrapper = await open('/reference/separable-verbs')
    await wrapper.get('tbody [role=button]').trigger('click')

    await vi.waitFor(() => expect(document.querySelector('[role=dialog] table')?.textContent)
      .toMatch(/er \/ sie \/ es\s*füllt aus/))
  })

  it('links to each page from the list', async () => {
    const wrapper = await open('/reference')

    expect(wrapper.findAll('h3 a').map(link => link.attributes('href')))
      .toEqual(LEVELS.flatMap(level => content.references.filter(page => page.level === level))
        .map(({ id }) => router.resolve(`/reference/${id}`).href))
  })

  it('explains an unknown address and links back to the list', async () => {
    const wrapper = await open('/reference/does-not-exist')

    expect(wrapper.get('h1').text()).toBe('Page not found')
    expect(wrapper.get('a').attributes('href')).toBe(router.resolve('/reference').href)
  })
})
