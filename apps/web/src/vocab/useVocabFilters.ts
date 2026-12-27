import type { LocationQueryValue } from 'vue-router'
import { LEVELS } from '@plapperspatz/core'
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { KINDS } from './kinds.ts'

type QueryParam = LocationQueryValue | LocationQueryValue[] | undefined

function valuesOf(param: QueryParam): readonly LocationQueryValue[] {
  return [param ?? []].flat()
}

export function useVocabFilters() {
  const route = useRoute()
  const router = useRouter()

  function update(changes: Readonly<Record<string, string | string[] | undefined>>) {
    void router.replace({
      query: {
        ...route.query,
        ...changes,
      },
    })
  }

  const search = computed({
    get: () => valuesOf(route.query.search)[0] ?? '',
    set: value => update({ search: value || undefined }),
  })

  const levels = computed({
    get: () => LEVELS.filter(level => valuesOf(route.query.level).includes(level)),
    set: value => update({ level: value }),
  })

  const kinds = computed({
    get: () => KINDS.filter(kind => valuesOf(route.query.type).includes(kind)),
    set: value => update({ type: value }),
  })

  function clear() {
    update({ search: undefined, level: undefined, type: undefined })
  }

  return { search, levels, kinds, clear }
}
