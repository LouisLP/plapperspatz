import { describe, expect, it } from 'vitest'
import { planSession } from './session.ts'

const limits = { reviews: 2, newCards: 1 }
const monday = { dueAt: '2026-01-05T00:00:00Z' }
const tuesday = { dueAt: '2026-01-06T00:00:00Z' }
const wednesday = { dueAt: '2026-01-07T00:00:00Z' }

describe('planSession', () => {
  it('introduces new cards up to the limit when reviews fit', () => {
    expect(planSession([tuesday, monday], ['neu', 'neuer'], limits)).toEqual({
      reviews: [monday, tuesday],
      newCards: ['neu'],
      postponed: 0,
    })
  })

  it('spreads a backlog over later sessions and holds back new cards', () => {
    expect(planSession([wednesday, tuesday, monday], ['neu'], limits)).toEqual({
      reviews: [monday, tuesday],
      newCards: [],
      postponed: 1,
    })
  })
})
