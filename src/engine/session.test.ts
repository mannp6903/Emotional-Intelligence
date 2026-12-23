import { describe, expect, test } from 'vitest'
import {
  beginCut, currentScreen, cut, feel, hopeFor, newSession, pickNeed, pickOption, setDraft,
  setFirstStep, undoCut, type Session,
} from './session'

const started = (...options: string[]) => beginCut(setDraft(newSession(), options.join('\n')))
const decide = (session: Session, ...cuts: boolean[]) => cuts.reduce(cut, session)
/** Picks Rest, the first need, all the way through. */
const craveRest = (session: Session) =>
  Array(5).fill('left').reduce<Session>((s) => pickNeed(s, 'left'), session)

describe('dump', () => {
  test('is where a new session starts', () => {
    expect(currentScreen(newSession())).toEqual({ step: 'dump' })
  })

  test('stays put until there are enough options', () => {
    expect(currentScreen(started('Only one'))).toEqual({ step: 'dump' })
  })
})

describe('cut', () => {
  test('asks about options one at a time', () => {
    expect(currentScreen(started('Read', 'Walk'))).toMatchObject({
      step: 'cut', option: 'Read', canUndo: false,
    })
  })

  test('undo returns to the previous option', () => {
    const session = undoCut(decide(started('Read', 'Walk'), false))
    expect(currentScreen(session)).toMatchObject({ step: 'cut', option: 'Read', canUndo: false })
  })

  test('undo reaches back into the previous round', () => {
    const round2 = decide(started('A', 'B', 'C', 'D', 'E', 'F'), ...Array<boolean>(6).fill(true))
    expect(currentScreen(round2)).toMatchObject({ round: 2, option: 'A', canUndo: true })
    expect(currentScreen(undoCut(round2))).toMatchObject({ round: 1, option: 'F' })
  })

  test('with 0 survivors ends on the "none" screen', () => {
    expect(currentScreen(decide(started('Read', 'Walk'), false, false))).toEqual({ step: 'none' })
  })
})

describe('crave', () => {
  const atCrave = decide(started('Read', 'Walk', 'Cook'), true, true, true)

  test('follows the cut and compares two needs', () => {
    expect(currentScreen(atCrave)).toEqual({
      step: 'crave', left: 'Rest', right: 'Excitement', canUndo: true,
    })
  })

  test('the last cut can be undone only until the first need is picked', () => {
    expect(currentScreen(undoCut(atCrave))).toMatchObject({ step: 'cut', option: 'Cook' })
    const picked = pickNeed(atCrave, 'left')
    expect(currentScreen(picked)).toMatchObject({ canUndo: false })
    expect(undoCut(picked)).toBe(picked)
  })

  test('takes 5 taps to find one craving', () => {
    let session = atCrave
    for (let tap = 1; tap <= 5; tap++) {
      expect(currentScreen(session).step).toBe('crave')
      session = pickNeed(session, 'right')
    }
    expect(currentScreen(session)).toMatchObject({ step: 'choose', craving: 'Excitement' })
  })
})

describe('choose', () => {
  test('compares only the kept options, in one fewer taps than options', () => {
    let session = craveRest(decide(started('Read', 'Nap', 'Walk', 'Cook'), true, false, true, true))
    expect(currentScreen(session)).toEqual({
      step: 'choose', craving: 'Rest', left: 'Read', right: 'Walk',
    })
    session = pickOption(session, 'right')
    expect(currentScreen(session)).toMatchObject({ step: 'choose', left: 'Cook', right: 'Walk' })
    session = pickOption(session, 'left')
    expect(currentScreen(session)).toEqual({ step: 'gut', choice: 'Cook' })
  })

  test('is skipped when 1 option survives, but crave is not', () => {
    const session = decide(started('Read', 'Walk'), false, true)
    expect(currentScreen(session).step).toBe('crave')
    expect(currentScreen(craveRest(session))).toEqual({ step: 'gut', choice: 'Walk' })
  })
})

describe('gut check', () => {
  const atGut = pickOption(craveRest(decide(started('Read', 'Walk'), true, true)), 'left')

  test('relieved confirms the winner', () => {
    expect(currentScreen(feel(atGut, 'relieved'))).toEqual({
      step: 'commit', choice: 'Read', craving: 'Rest',
    })
  })

  test('disappointed lists the other kept options', () => {
    expect(currentScreen(feel(atGut, 'disappointed'))).toEqual({ step: 'hoping', others: ['Walk'] })
  })

  test('disappointed then confirms the option they were hoping for', () => {
    expect(currentScreen(hopeFor(feel(atGut, 'disappointed'), 'Walk'))).toEqual({
      step: 'commit', choice: 'Walk', craving: 'Rest',
    })
  })

  test('disappointed with a sole survivor leaves nothing else to hope for', () => {
    const sole = craveRest(decide(started('Read', 'Walk'), true, false))
    expect(currentScreen(feel(sole, 'disappointed'))).toEqual({ step: 'hoping', others: [] })
  })
})

test('the first step can be edited while committing', () => {
  expect(setFirstStep(newSession(), 'Find my shoes').firstStep).toBe('Find my shoes')
})
