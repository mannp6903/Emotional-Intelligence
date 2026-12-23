import { describe, expect, test } from 'vitest'
import { addChoice, mostCraved, removeChoice, type PastChoice } from './past'
import type { Need } from './session'

const past = (day: number, craving: Need): PastChoice => ({
  savedAt: `2026-01-0${day}T10:00:00.000Z`, choice: `Choice ${day}`, craving, firstStep: '',
})

test('new choices go to the top', () => {
  expect(addChoice([past(1, 'Rest')], past(2, 'Escape'))).toEqual([past(2, 'Escape'), past(1, 'Rest')])
})

test('removes only the chosen item', () => {
  expect(removeChoice([past(2, 'Escape'), past(1, 'Rest')], past(2, 'Escape').savedAt))
    .toEqual([past(1, 'Rest')])
})

describe('mostCraved', () => {
  test('stays quiet below 3 saved choices', () => {
    expect(mostCraved([past(2, 'Rest'), past(1, 'Rest')])).toBeNull()
  })

  test('names the most frequent craving', () => {
    expect(mostCraved([past(3, 'Escape'), past(2, 'Rest'), past(1, 'Rest')])).toBe('Rest')
  })

  test('breaks a tie with the most recent of the tied cravings', () => {
    const list = [
      past(5, 'Comfort'), past(4, 'Escape'), past(3, 'Rest'), past(2, 'Rest'), past(1, 'Escape'),
    ]
    expect(mostCraved(list)).toBe('Escape')
  })
})
