import { describe, expect, test } from 'vitest'
import type { PastChoice } from './past'
import { restorePast, restoreSession } from './restore'
import { beginCut, cut, feel, hopeFor, newSession, pickNeed, setDraft } from './session'

describe('restoreSession', () => {
  const midFlow = pickNeed(
    cut(cut(beginCut(setDraft(newSession(), 'Read\nWalk')), true), true), 'right',
  )

  test('round-trips a session in progress', () => {
    expect(restoreSession(JSON.stringify(midFlow))).toEqual(midFlow)
  })

  test('round-trips the option they were hoping for', () => {
    const session = hopeFor(feel(midFlow, 'disappointed'), 'Walk')
    expect(restoreSession(JSON.stringify(session))).toEqual(session)
  })

  test.each([
    ['missing', null],
    ['not JSON', '{oops'],
    ['null', 'null'],
    ['an array', '[]'],
    ['a string', '"hi"'],
    ['missing fields', '{"draft":"Read"}'],
    ['a wrong draft', JSON.stringify({ ...midFlow, draft: 4 })],
    ['a single option', JSON.stringify({ ...midFlow, options: ['Read'] })],
    ['a blank option', JSON.stringify({ ...midFlow, options: ['Read', ''] })],
    ['wrong cuts', JSON.stringify({ ...midFlow, cuts: ['yes'] })],
    ['wrong need picks', JSON.stringify({ ...midFlow, needPicks: ['up'] })],
    ['wrong option picks', JSON.stringify({ ...midFlow, optionPicks: 'left' })],
    ['an unknown feeling', JSON.stringify({ ...midFlow, feeling: 'meh' })],
    ['a hope that was never an option', JSON.stringify({ ...midFlow, hopedFor: 'Fly' })],
    ['a wrong first step', JSON.stringify({ ...midFlow, firstStep: null })],
  ])('starts clean when the stored value is %s', (_, raw) => {
    expect(restoreSession(raw)).toEqual(newSession())
  })
})

describe('restorePast', () => {
  const saved: PastChoice = {
    savedAt: '2026-01-01T10:00:00.000Z', choice: 'Walk', craving: 'Rest', firstStep: 'Shoes on',
  }

  test('round-trips saved choices', () => {
    expect(restorePast(JSON.stringify([saved]))).toEqual([saved])
  })

  test.each([['missing', null], ['not JSON', '[{'], ['not a list', '{}']])(
    'is empty when the stored value is %s',
    (_, raw) => expect(restorePast(raw)).toEqual([]),
  )

  test('drops damaged entries and keeps the good ones', () => {
    const damaged = [
      null, { ...saved, craving: 'Fame' }, { ...saved, savedAt: 'soon' }, { ...saved, choice: 1 },
      { ...saved, firstStep: undefined },
    ]
    expect(restorePast(JSON.stringify([...damaged, saved]))).toEqual([saved])
  })
})
