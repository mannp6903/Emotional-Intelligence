export type Side = 'left' | 'right'

export type KnockoutState<T> =
  | { done: false; left: T; right: T }
  | { done: true; winner: T }

/** Replays head-to-head picks. The winner stays where it is and the next item replaces the loser. */
export function replayKnockout<T>(items: readonly T[], picks: Side[]): KnockoutState<T> {
  const [first, ...challengers] = items
  if (first === undefined) throw new Error('A knockout needs at least one item')

  let left: T = first
  let right: T = first
  let winner: T = first
  for (const [i, challenger] of challengers.entries()) {
    const lastPick = picks[i - 1] ?? 'left'
    if (lastPick === 'left') right = challenger
    else left = challenger

    const pick = picks[i]
    if (pick === undefined) return { done: false, left, right }
    winner = pick === 'left' ? left : right
  }
  return { done: true, winner }
}
