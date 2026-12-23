import type { Need } from './session'

export interface PastChoice {
  /** ISO timestamp; also identifies the entry. */
  savedAt: string
  choice: string
  craving: Need
  firstStep: string
}

const ENOUGH_TO_NOTICE = 3

/** Past choices are kept newest first. */
export const addChoice = (past: PastChoice[], choice: PastChoice): PastChoice[] => [choice, ...past]

export const removeChoice = (past: PastChoice[], savedAt: string): PastChoice[] =>
  past.filter((item) => item.savedAt !== savedAt)

export function mostCraved(past: PastChoice[]): Need | null {
  if (past.length < ENOUGH_TO_NOTICE) return null
  const counts = new Map<Need, number>()
  for (const { craving } of past) counts.set(craving, (counts.get(craving) ?? 0) + 1)
  const highest = Math.max(...counts.values())
  return past.find(({ craving }) => counts.get(craving) === highest)?.craving ?? null
}
