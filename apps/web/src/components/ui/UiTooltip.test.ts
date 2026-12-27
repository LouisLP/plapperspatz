import type { VueWrapper } from '@vue/test-utils'
import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import UiTooltip from './UiTooltip.vue'

let wrapper: VueWrapper

const tooltip = () => document.querySelector('[role=tooltip]')

describe('uiTooltip', () => {
  beforeEach(() => {
    wrapper = mount(UiTooltip, {
      attachTo: document.body,
      props: { text: 'Explanation' },
      slots: { default: 'Icon' },
    })
  })

  afterEach(() => wrapper.unmount())

  it('names its trigger without being opened', () => {
    expect(wrapper.get('button').attributes('aria-label')).toBe('Explanation')
    expect(tooltip()).toBeNull()
  })

  it('opens on focus and closes on blur', async () => {
    wrapper.get('button').element.focus()
    await expect.poll(() => tooltip()?.textContent).toContain('Explanation')
    wrapper.get('button').element.blur()
    await expect.poll(tooltip).toBeNull()
  })

  it('opens on a tap, stays open on a second one and closes with Escape', async () => {
    await wrapper.get('button').trigger('click')
    await expect.poll(tooltip).not.toBeNull()
    await wrapper.get('button').trigger('click')
    await flushPromises()
    expect(tooltip()).not.toBeNull()
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    await expect.poll(tooltip).toBeNull()
  })
})
