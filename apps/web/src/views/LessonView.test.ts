import type { VueWrapper } from '@vue/test-utils'
import { plainText } from '@plapperspatz/content'
import { flushPromises, mount } from '@vue/test-utils'
import content from 'virtual:content'
import { afterEach, describe, expect, it } from 'vitest'
import { RouterView } from 'vue-router'
import { router } from '@/router.ts'
import 'fake-indexeddb/auto'

let wrapper: VueWrapper

async function open(path: string): Promise<void> {
  await router.push(path)
  wrapper = mount(RouterView, {
    attachTo: document.body,
    global: {
      plugins: [router],
    },
  })
  await flushPromises()
}

async function follow(text: string): Promise<void> {
  await wrapper.findAll('a').find(link => link.text() === text)!.trigger('click')
  await flushPromises()
}

const title = () => wrapper.get('h1').text()
const stepHeading = () => wrapper.get('h2').text()
const currentStep = () => wrapper.get('[aria-current=step]').text()

describe('lessons', () => {
  const lesson = content.lessons[0]!

  afterEach(() => wrapper.unmount())

  it('links to every lesson from the list, grouped by level', async () => {
    await open('/lessons')

    const levels = wrapper.findAll('h2').map(heading => heading.text())
    expect(levels).toEqual([
      ...new Set(content.lessons.map(({ level }) => level)),
    ].sort())
    expect(wrapper.findAll('section section').map(group => group.findAll('h3 a').map(link => link.attributes('href'))))
      .toEqual(levels.map(level => content.lessons
        .filter(entry => entry.level === level)
        .map(({ id }) => router.resolve(`/lessons/${id}`).href)))
  })

  it.each(content.lessons)('opens $id from its own address with its tags', async (entry) => {
    await open(`/lessons/${entry.id}`)

    expect(wrapper.get('h1').text()).toBe(entry.title.german)
    expect(wrapper.text()).toContain(entry.situation)
    expect(wrapper.text()).toContain(entry.level)
    expect(wrapper.find('[aria-label^="Checked by AI"]').exists()).toBe(entry.status === 'draft')
  })

  it('steps forward in order and back again', async () => {
    await open(`/lessons/${lesson.id}`)
    expect(stepHeading()).toBe('Situation')
    expect(currentStep()).toBe('Situation')

    for (const label of [
      'Dialogue',
      'Vocab',
      'Grammar',
      'Exercises',
    ]) {
      await follow(`Next: ${label}`)
      expect(stepHeading()).toBe(label)
      expect(currentStep()).toBe(label)
      expect(document.activeElement).toBe(wrapper.get('h2').element)
    }

    await follow('Back')
    expect(stepHeading()).toBe('Grammar')
  })

  it('hides dialogue translations until asked for', async () => {
    await open(`/lessons/${lesson.id}/dialogue`)
    const { german, english } = lesson.dialogue[0]
    expect(wrapper.text()).toContain(plainText(german))
    expect(wrapper.text()).not.toContain(english)

    await wrapper.get('.step button').trigger('click')
    expect(wrapper.text()).toContain(english)

    await wrapper.get('.step button').trigger('click')
    expect(wrapper.text()).not.toContain(english)
  })

  it('jumps to any step from the list of steps', async () => {
    await open(`/lessons/${lesson.id}`)
    await follow('Grammar')
    expect(stepHeading()).toBe('Grammar')
    expect(currentStep()).toBe('Grammar')
  })

  it('shows every vocab of the lesson', async () => {
    await open(`/lessons/${lesson.id}/vocab`)

    expect(wrapper.findAll('h3')).toHaveLength(lesson.vocab.length)
  })

  it('flags the open step, or each vocab on its own', async () => {
    const flaggedIds = () => wrapper.findAll('a[target="_blank"]')
      .map(link => new URL(link.attributes('href')!).searchParams.get('flagged-id'))

    await open(`/lessons/${lesson.id}/dialogue`)
    expect(flaggedIds()).toEqual([lesson.id])

    await follow('Next: Vocab')
    expect(flaggedIds()).toEqual(lesson.vocab)
  })

  it('returns to the grammar step from the Reference page', async () => {
    const reference = content.references.find(({ id }) => id === lesson.grammar.reference)!
    await open(`/lessons/${lesson.id}/grammar`)

    await follow(reference.title)
    await expect.poll(title).toBe(reference.title)
    await follow('Back to lesson')
    expect(wrapper.get('h1').text()).toBe(lesson.title.german)
    expect(stepHeading()).toBe('Grammar')

    await follow(reference.title)
    await expect.poll(title).toBe(reference.title)
    router.back()
    await expect.poll(title).toBe(lesson.title.german)
    expect(stepHeading()).toBe('Grammar')
  })

  it('explains an unknown address and links back to the list', async () => {
    await open('/lessons/does-not-exist')

    expect(wrapper.get('h1').text()).toBe('Lesson not found')
    expect(wrapper.get('a').attributes('href')).toBe(router.resolve('/lessons').href)
  })
})
