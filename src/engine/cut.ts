export const MAX_KEPT = 5

export type CutState =
  | { done: false; option: string; leftAfterThis: number; round: number; roundSize: number }
  | { done: true; kept: string[] }

/** Replays every keep (true) and let go (false) decision, across as many rounds as it takes. */
export function replayCut(options: string[], cuts: boolean[]): CutState {
  let pool = options
  let decided = 0
  for (let round = 1; ; round++) {
    const decisions = cuts.slice(decided, decided + pool.length)
    const next = pool[decisions.length]
    if (next !== undefined) {
      return {
        done: false,
        option: next,
        leftAfterThis: pool.length - decisions.length - 1,
        round,
        roundSize: pool.length,
      }
    }
    decided += pool.length
    pool = pool.filter((_, i) => decisions[i])
    if (pool.length <= MAX_KEPT) return { done: true, kept: pool }
  }
}
