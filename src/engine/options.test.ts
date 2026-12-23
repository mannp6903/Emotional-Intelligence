import { describe, expect, test } from 'vitest'
import { optionsProblem, parseOptions } from './options'

describe('parseOptions', () => {
  test('reads one option per line', () => {
    expect(parseOptions('Read\nWalk')).toEqual(['Read', 'Walk'])
  })

  test('trims whitespace and drops blank lines', () => {
    expect(parseOptions('  Read  \n\n   \r\nWalk\r\n')).toEqual(['Read', 'Walk'])
  })

  test('drops duplicates regardless of case, keeping the first spelling', () => {
    expect(parseOptions('Pizza\nWalk\npizza\n PIZZA ')).toEqual(['Pizza', 'Walk'])
  })
})

describe('optionsProblem', () => {
  const list = (n: number) => Array.from({ length: n }, (_, i) => `Option ${i}`)

  test('flags fewer than 2 options', () => {
    expect(optionsProblem(list(0))).toBe('too-few')
    expect(optionsProblem(list(1))).toBe('too-few')
  })

  test('flags more than 30 options', () => {
    expect(optionsProblem(list(31))).toBe('too-many')
  })

  test('accepts 2 to 30 options', () => {
    expect(optionsProblem(list(2))).toBeNull()
    expect(optionsProblem(list(30))).toBeNull()
  })
})
