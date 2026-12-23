import type { PastChoice } from './engine/past'
import { restorePast, restoreSession } from './engine/restore'
import type { Session } from './engine/session'

const SESSION_KEY = 'clear.session'
const PAST_KEY = 'clear.past'

// Browsers can block or fill up localStorage. The app still works then; it just won't remember.
function read(key: string): string | null {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Nothing useful to do.
  }
}

export const loadSession = () => restoreSession(read(SESSION_KEY))
export const saveSession = (session: Session) => write(SESSION_KEY, session)

export const loadPast = () => restorePast(read(PAST_KEY))
export const savePast = (past: PastChoice[]) => write(PAST_KEY, past)
