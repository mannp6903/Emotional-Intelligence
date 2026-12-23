import { useState, type ReactNode } from 'react'
import type { Side } from './engine/knockout'
import { MAX_KEPT } from './engine/cut'
import { MAX_OPTIONS, MIN_OPTIONS, optionsProblem, parseOptions } from './engine/options'
import type { Feeling, Need } from './engine/session'

export function Title({ children, id }: { children: ReactNode; id?: string }) {
  return (
    <h1 id={id} tabIndex={-1}>
      {children}
    </h1>
  )
}

/** Long options step down in size so they still fit. */
function sizeOf(text: string) {
  if (text.length > 70) return 'small'
  if (text.length > 24) return 'medium'
  return 'large'
}

function OptionText({ children }: { children: string }) {
  return (
    <p className="option" data-size={sizeOf(children)} data-testid="option" aria-live="polite">
      {children}
    </p>
  )
}

function Answer({ children, onClick }: { children: string; onClick: () => void }) {
  return (
    <button type="button" className="answer" data-size={sizeOf(children)} onClick={onClick}>
      {children}
    </button>
  )
}

function Undo({ onUndo }: { onUndo: () => void }) {
  return (
    <button type="button" className="quiet" onClick={onUndo}>
      Undo
    </button>
  )
}

export function Dump(props: {
  draft: string
  justSaved: boolean
  onDraft: (draft: string) => void
  onStart: () => void
  onShowPast: () => void
}) {
  const [error, setError] = useState('')

  const start = () => {
    const options = parseOptions(props.draft)
    const problem = optionsProblem(options)
    if (problem === 'too-few') setError(`Write at least ${MIN_OPTIONS} different options.`)
    else if (problem === 'too-many') {
      setError(`That's ${options.length} options. Trim it to ${MAX_OPTIONS} to begin.`)
    } else props.onStart()
  }

  return (
    <>
      <div className="body fill">
        <Title>
          <label htmlFor="pile">What's pulling at you?</label>
        </Title>
        <p id="pile-hint">
          {props.justSaved ? 'Saved. Come back when the next pile builds up.' : 'Write down every option, one per line.'}
        </p>
        <textarea
          id="pile"
          aria-describedby="pile-hint pile-error"
          aria-invalid={error !== ''}
          value={props.draft}
          onChange={(event) => {
            props.onDraft(event.target.value)
            setError('')
          }}
        />
        <p id="pile-error" className="error" role="alert">
          {error}
        </p>
      </div>
      <div className="actions">
        <button type="button" className="forward" onClick={start}>
          Start clearing
        </button>
        <button type="button" className="quiet" onClick={props.onShowPast}>
          Past choices
        </button>
      </div>
    </>
  )
}

export function Cut(props: {
  option: string
  leftAfterThis: number
  round: number
  roundSize: number
  canUndo: boolean
  onDecide: (keep: boolean) => void
  onUndo: () => void
}) {
  return (
    <>
      <div className="body">
        <Title>
          {props.round === 1
            ? 'Keep it, or let it go?'
            : `You kept ${props.roundSize}. Go again, and keep ${MAX_KEPT} at most.`}
        </Title>
        <OptionText>{props.option}</OptionText>
      </div>
      <div className="actions">
        <div className="pair">
          <Answer onClick={() => props.onDecide(false)}>Let go</Answer>
          <Answer onClick={() => props.onDecide(true)}>Keep</Answer>
        </div>
        <div className="footnote">
          <span>{props.leftAfterThis === 0 ? 'Last one' : `${props.leftAfterThis} more after this`}</span>
          {props.canUndo && <Undo onUndo={props.onUndo} />}
        </div>
      </div>
    </>
  )
}

export function NothingLeft(props: { title: string; onUndo?: () => void; onStartOver: () => void }) {
  return (
    <>
      <div className="body">
        <Title>{props.title}</Title>
      </div>
      <div className="actions">
        <button type="button" className="forward" onClick={props.onStartOver}>
          Start over
        </button>
        {props.onUndo && <Undo onUndo={props.onUndo} />}
      </div>
    </>
  )
}

export function Duel(props: {
  question: string
  left: string
  right: string
  onPick: (side: Side) => void
  onUndo?: (() => void) | undefined
}) {
  return (
    <>
      <div className="body">
        <Title id="question">{props.question}</Title>
        <p className="unseen" aria-live="polite">
          {props.left} or {props.right}
        </p>
        <div className="duel" role="group" aria-labelledby="question">
          <Answer onClick={() => props.onPick('left')}>{props.left}</Answer>
          <Answer onClick={() => props.onPick('right')}>{props.right}</Answer>
        </div>
      </div>
      <div className="actions">{props.onUndo && <Undo onUndo={props.onUndo} />}</div>
    </>
  )
}

export function GutCheck(props: { choice: string; onFeel: (feeling: Feeling) => void }) {
  return (
    <>
      <div className="body">
        <Title>How does this feel?</Title>
        <OptionText>{props.choice}</OptionText>
      </div>
      <div className="actions">
        <div className="pair">
          <Answer onClick={() => props.onFeel('disappointed')}>Disappointed</Answer>
          <Answer onClick={() => props.onFeel('relieved')}>Relieved</Answer>
        </div>
      </div>
    </>
  )
}

export function Hoping(props: { others: string[]; onHope: (option: string) => void }) {
  return (
    <div className="body">
      <Title id="question">Which one were you hoping for?</Title>
      <div className="list" role="group" aria-labelledby="question">
        {props.others.map((option) => (
          <Answer key={option} onClick={() => props.onHope(option)}>
            {option}
          </Answer>
        ))}
      </div>
    </div>
  )
}

export function Commit(props: {
  choice: string
  craving: Need
  firstStep: string
  onFirstStep: (firstStep: string) => void
  onDone: () => void
}) {
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        props.onDone()
      }}
    >
      <div className="body">
        <h1 className="option" data-size={sizeOf(props.choice)} tabIndex={-1}>
          {props.choice}
        </h1>
        <p>Because you're craving {props.craving.toLowerCase()}.</p>
      </div>
      <div className="actions">
        <label htmlFor="first-step">What's the first tiny step?</label>
        <input
          id="first-step"
          autoComplete="off"
          placeholder="Optional"
          value={props.firstStep}
          onChange={(event) => props.onFirstStep(event.target.value)}
        />
        <button type="submit" className="forward">
          Done
        </button>
      </div>
    </form>
  )
}
