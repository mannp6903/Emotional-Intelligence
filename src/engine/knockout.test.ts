import { describe, expect, test } from 'vitest'
import { replayKnockout, type Side } from './knockout'

describe('replayKnockout', () => {
  test('opens with the first two items', () => {
    expect(replayKnockout(['A', 'B', 'C'], [])).toEqual({ done: false, left: 'A', right: 'B' })
  })

  test('keeps the winner in place and swaps in the next item for the loser', () => {
    expect(replayKnockout(['A', 'B', 'C'], ['left'])).toEqual({ done: false, left: 'A', right: 'C' })
    expect(replayKnockout(['A', 'B', 'C'], ['right'])).toEqual({ done: false, left: 'C', right: 'B' })
  })

  test('ends with the last winner standing', () => {
    expect(replayKnockout(['A', 'B', 'C'], ['right', 'left'])).toEqual({ done: true, winner: 'C' })
  })

  test('needs no comparison for a single item', () => {
    expect(replayKnockout(['A'], [])).toEqual({ done: true, winner: 'A' })
  })

  test.each([2, 3, 4, 5, 6])('%i items take exactly one fewer comparison', (n) => {
    const items = Array.from({ length: n }, (_, i) => `Item ${i}`)
    const picks: Side[] = []
    while (!replayKnockout(items, picks).done) picks.push(picks.length % 2 ? 'left' : 'right')
    expect(picks).toHaveLength(n - 1)
  })
})
