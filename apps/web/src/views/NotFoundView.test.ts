import { flushPromises, mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import { RouterView } from 'vue-router'
import { router } from '@/router.ts'

it('says so when an address is unknown and leads back to Today', async () => {
  await router.push('/does/not-exist')
  const wrapper = mount(RouterView, {
    global: {
      plugins: [router],
    },
  })
  await flushPromises()

  expect(wrapper.get('h1').text()).toBe('Page not found')
  expect(wrapper.get('img').attributes('alt')).toBe('')
  expect(wrapper.get('a').attributes('href')).toBe(router.resolve('/').href)
})
