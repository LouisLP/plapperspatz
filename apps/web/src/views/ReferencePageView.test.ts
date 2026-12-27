import type { VueWrapper } from '@vue/test-utils'
import { flushPromises, mount } from '@vue/test-utils'
import content from 'virtual:content'
import { describe, expect, it } from 'vitest'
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
    expect(wrapper.text().includes('Draft')).toBe(page.status === 'draft')
  })

  it('labels table columns and rows with header cells', async () => {
    const wrapper = await open('/reference/polite-requests')

    expect(wrapper.findAll('th[scope="col"]').map(cell => cell.text()))
      .toEqual(['Person', 'können', 'werden', 'haben'])
    expect(wrapper.findAll('th[scope="row"]').map(cell => cell.text()))
      .toEqual([
        'ich',
        'du',
        'er / sie / es',
        'wir',
        'ihr',
        'sie / Sie',
      ])
    expect(wrapper.findAll('tbody tr')[0]!.findAll('td').map(cell => cell.text()))
      .toEqual(['könnte', 'würde', 'hätte'])
  })

  it('links to each page from the list', async () => {
    const wrapper = await open('/reference')

    expect(wrapper.findAll('h2 a').map(link => link.attributes('href')))
      .toEqual(content.references.map(({ id }) => router.resolve(`/reference/${id}`).href))
  })

  it('explains an unknown address and links back to the list', async () => {
    const wrapper = await open('/reference/does-not-exist')

    expect(wrapper.get('h1').text()).toBe('Page not found')
    expect(wrapper.get('a').attributes('href')).toBe(router.resolve('/reference').href)
  })
})
