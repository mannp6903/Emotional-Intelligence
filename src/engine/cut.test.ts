import { describe, expect, test } from 'vitest'
import { replayCut } from './cut'

const options = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H']
const keep = (n: number) => Array<boolean>(n).fill(true)
const drop = (n: number) => Array<boolean>(n).fill(false)

describe('replayCut', () => {
  test('asks about the first option before any decision', () => {
    expect(replayCut(options, [])).toEqual({
      done: false, option: 'A', leftAfterThis: 7, round: 1, roundSize: 8,
    })
  })

  test('moves to the next option after each decision', () => {
    expect(replayCut(options, [true, false])).toMatchObject({ option: 'C', leftAfterThis: 5 })
  })

  test('finishes with the kept options when 5 or fewer survive', () => {
    expect(replayCut(options, [...drop(3), ...keep(5)])).toEqual({
      done: true, kept: ['D', 'E', 'F', 'G', 'H'],
    })
  })

  test('starts another round with only the kept options when more than 5 survive', () => {
    expect(replayCut(options, [...drop(2), ...keep(6)])).toEqual({
      done: false, option: 'C', leftAfterThis: 5, round: 2, roundSize: 6,
    })
  })

  test('keeps repeating rounds until 5 or fewer survive', () => {
    const cuts = [...keep(8), ...keep(7), false, ...keep(4), ...drop(3)]
    expect(replayCut(options, cuts.slice(0, 16))).toMatchObject({ round: 3, roundSize: 7 })
    expect(replayCut(options, cuts)).toEqual({ done: true, kept: ['A', 'B', 'C', 'D'] })
  })

  test('still asks about every option when the list starts at 5 or fewer', () => {
    expect(replayCut(['A', 'B'], [])).toMatchObject({ done: false, option: 'A' })
    expect(replayCut(['A', 'B'], [true, true])).toEqual({ done: true, kept: ['A', 'B'] })
  })

  test('finishes empty when nothing is kept', () => {
    expect(replayCut(options, drop(8))).toEqual({ done: true, kept: [] })
  })
})
