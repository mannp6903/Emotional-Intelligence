import { optionsProblem } from './options'
import type { PastChoice } from './past'
import { NEEDS, newSession, type Session } from './session'

/** Turns stored text back into a session, or a clean one if the text can't be trusted. */
export function restoreSession(raw: string | null): Session {
  const value = parse(raw)
  return isSession(value) ? value : newSession()
}

/** Turns stored text back into past choices, dropping any damaged entries. */
export function restorePast(raw: string | null): PastChoice[] {
  const value = parse(raw)
  return Array.isArray(value) ? value.filter(isPastChoice) : []
}

function parse(raw: string | null): unknown {
  try {
    return JSON.parse(raw ?? 'null')
  } catch {
    return null
  }
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null

const isListOf = (value: unknown, matches: (item: unknown) => boolean) =>
  Array.isArray(value) && value.every(matches)

const isText = (value: unknown) => typeof value === 'string'
const isSide = (value: unknown) => value === 'left' || value === 'right'
const isNeed = (value: unknown) => NEEDS.some((need) => need === value)

function isSession(value: unknown): value is Session {
  if (!isRecord(value)) return false
  const { options } = value
  return (
    isText(value.draft) &&
    Array.isArray(options) &&
    options.every((option) => typeof option === 'string' && option !== '') &&
    (options.length === 0 || optionsProblem(options) === null) &&
    isListOf(value.cuts, (item) => typeof item === 'boolean') &&
    isListOf(value.needPicks, isSide) &&
    isListOf(value.optionPicks, isSide) &&
    [null, 'relieved', 'disappointed'].some((feeling) => feeling === value.feeling) &&
    (value.hopedFor === null || options.includes(value.hopedFor)) &&
    isText(value.firstStep)
  )
}

function isPastChoice(value: unknown): value is PastChoice {
  return (
    isRecord(value) &&
    typeof value.savedAt === 'string' &&
    !Number.isNaN(Date.parse(value.savedAt)) &&
    isText(value.choice) &&
    isNeed(value.craving) &&
    isText(value.firstStep)
  )
}
