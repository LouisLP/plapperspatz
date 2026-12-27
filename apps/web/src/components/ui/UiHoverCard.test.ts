import type { VueWrapper } from '@vue/test-utils'
import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import UiHoverCard from './UiHoverCard.vue'

let wrapper: VueWrapper

function card(): HTMLElement | null {
  return document.querySelector('[role=dialog]')
}

async function wait(ms: number): Promise<void> {
  await vi.advanceTimersByTimeAsync(ms)
  await flushPromises()
}

async function enter(target: Element, pointerType = 'mouse'): Promise<void> {
  target.dispatchEvent(new PointerEvent('pointerenter', { pointerType }))
  target.dispatchEvent(new PointerEvent('pointermove', { pointerType }))
  await wait(400)
}

async function leave(target: Element): Promise<void> {
  target.dispatchEvent(new PointerEvent('pointerleave', { pointerType: 'mouse' }))
  await wait(400)
}

async function press(): Promise<void> {
  await wrapper.get('button').trigger('click')
  await wait(50)
}

describe('uiHoverCard', () => {
  beforeEach(async () => {
    await import('reka-ui')
    vi.useFakeTimers()
    wrapper = mount(UiHoverCard, {
      attachTo: document.body,
      slots: { trigger: 'More', default: '<a href="#">Details</a>' },
    })
    await press()
    await vi.dynamicImportSettled()
    await wait(50)
    await press()
    expect(card()).toBeNull()
    wrapper.get('button').element.blur()
  })

  afterEach(() => {
    wrapper.unmount()
    vi.useRealTimers()
  })

  it('opens on hover without taking focus and closes when the pointer leaves', async () => {
    const trigger = wrapper.get('button').element
    await enter(trigger)
    expect(card()?.textContent).toContain('Details')
    expect(document.activeElement).toBe(document.body)
    await leave(trigger)
    expect(card()).toBeNull()
    expect(document.activeElement).toBe(document.body)
  })

  it('stays open while the pointer is on the card', async () => {
    const trigger = wrapper.get('button').element
    await enter(trigger)
    trigger.dispatchEvent(new PointerEvent('pointerleave', { pointerType: 'mouse' }))
    await wait(100)
    await enter(card()!.querySelector('.card')!)
    expect(card()).not.toBeNull()
  })

  it('toggles by press, moving focus in and back', async () => {
    await press()
    expect(card()?.contains(document.activeElement)).toBe(true)
    expect(wrapper.get('button').attributes('aria-expanded')).toBe('true')
    await press()
    expect(card()).toBeNull()
    expect(document.activeElement).toBe(wrapper.get('button').element)
  })

  it('closes with Escape', async () => {
    await press()
    document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    await wait(50)
    expect(card()).toBeNull()
  })

  it('stays open after a press on a hovered trigger', async () => {
    const trigger = wrapper.get('button').element
    await enter(trigger)
    await press()
    await leave(trigger)
    expect(card()).not.toBeNull()
  })

  it('stays closed when it appears under a resting pointer', async () => {
    wrapper.get('button').element.dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'mouse' }))
    await wait(400)
    expect(card()).toBeNull()
  })

  it('ignores touch as hover', async () => {
    await enter(wrapper.get('button').element, 'touch')
    expect(card()).toBeNull()
  })
})
