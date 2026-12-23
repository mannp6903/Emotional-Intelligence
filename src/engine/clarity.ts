import { currentScreen, NEEDS, type Session } from './session'

/** How far the fog has lifted: 0 with the whole pile ahead, 1 once there is a single choice. */
export function clarity(session: Session): number {
  switch (currentScreen(session).step) {
    case 'dump':
      return 0
    case 'cut':
    case 'none':
      return 0.05 + 0.4 * share(session.cuts.length, session.options.length)
    case 'crave':
      return 0.5 + (0.2 * session.needPicks.length) / (NEEDS.length - 1)
    case 'choose':
      return 0.7 + 0.2 * share(session.optionPicks.length, 1)
    case 'gut':
      return 0.9
    case 'hoping':
      return 0.95
    case 'commit':
      return 1
  }
}

/** Always grows with `count` but never reaches 1, since the number of rounds isn't known ahead. */
const share = (count: number, halfway: number) => count / (count + halfway)
