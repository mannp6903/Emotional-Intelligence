import { replayCut } from './cut'
import { replayKnockout, type Side } from './knockout'
import { optionsProblem, parseOptions } from './options'

export const NEEDS = ['Rest', 'Excitement', 'Connection', 'Progress', 'Comfort', 'Escape'] as const
export type Need = (typeof NEEDS)[number]
export type Feeling = 'relieved' | 'disappointed'

/** A log of what the person has done so far. The current screen is always derived from it. */
export interface Session {
  draft: string
  options: string[]
  cuts: boolean[]
  needPicks: Side[]
  optionPicks: Side[]
  feeling: Feeling | null
  hopedFor: string | null
  firstStep: string
}

export type Screen =
  | { step: 'dump' }
  | {
      step: 'cut'
      option: string
      leftAfterThis: number
      round: number
      roundSize: number
      canUndo: boolean
    }
  | { step: 'none' }
  | { step: 'crave'; left: Need; right: Need; canUndo: boolean }
  | { step: 'choose'; craving: Need; left: string; right: string }
  | { step: 'gut'; choice: string }
  | { step: 'hoping'; others: string[] }
  | { step: 'commit'; choice: string; craving: Need }

export const newSession = (): Session => ({
  draft: '',
  options: [],
  cuts: [],
  needPicks: [],
  optionPicks: [],
  feeling: null,
  hopedFor: null,
  firstStep: '',
})

export function currentScreen(session: Session): Screen {
  if (session.options.length === 0) return { step: 'dump' }

  const cutState = replayCut(session.options, session.cuts)
  if (!cutState.done) {
    const { done: _, ...rest } = cutState
    return { step: 'cut', ...rest, canUndo: session.cuts.length > 0 }
  }
  const { kept } = cutState
  if (kept.length === 0) return { step: 'none' }

  const needs = replayKnockout(NEEDS, session.needPicks)
  if (!needs.done) {
    const canUndo = session.needPicks.length === 0
    return { step: 'crave', left: needs.left, right: needs.right, canUndo }
  }
  const craving = needs.winner

  const choices = replayKnockout(kept, session.optionPicks)
  if (!choices.done) return { step: 'choose', craving, left: choices.left, right: choices.right }
  const choice = choices.winner

  if (session.feeling === null) return { step: 'gut', choice }
  if (session.feeling === 'relieved') return { step: 'commit', choice, craving }
  if (session.hopedFor !== null) return { step: 'commit', choice: session.hopedFor, craving }
  return { step: 'hoping', others: kept.filter((option) => option !== choice) }
}

export const setDraft = (session: Session, draft: string): Session => ({ ...session, draft })

export function beginCut(session: Session): Session {
  const options = parseOptions(session.draft)
  return optionsProblem(options) ? session : { ...session, options }
}

export const cut = (session: Session, keep: boolean): Session => ({
  ...session,
  cuts: [...session.cuts, keep],
})

/** Takes back the latest cut. Once a need has been picked, the cuts are settled. */
export const undoCut = (session: Session): Session =>
  session.needPicks.length > 0 ? session : { ...session, cuts: session.cuts.slice(0, -1) }

export const pickNeed = (session: Session, side: Side): Session => ({
  ...session,
  needPicks: [...session.needPicks, side],
})

export const pickOption = (session: Session, side: Side): Session => ({
  ...session,
  optionPicks: [...session.optionPicks, side],
})

export const feel = (session: Session, feeling: Feeling): Session => ({ ...session, feeling })

export const hopeFor = (session: Session, hopedFor: string): Session => ({ ...session, hopedFor })

export const setFirstStep = (session: Session, firstStep: string): Session => ({
  ...session,
  firstStep,
})
