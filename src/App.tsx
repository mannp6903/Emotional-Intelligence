import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { clarity } from './engine/clarity'
import { addChoice, removeChoice, type PastChoice } from './engine/past'
import {
  beginCut, currentScreen, cut, feel, hopeFor, newSession, pickNeed, pickOption, setDraft,
  setFirstStep, undoCut,
} from './engine/session'
import { PastChoices } from './PastChoices'
import { Commit, Cut, Dump, Duel, GutCheck, Hoping, NothingLeft } from './screens'
import { loadPast, loadSession, savePast, saveSession } from './storage'

export function App() {
  const [session, setSession] = useState(loadSession)
  const [past, setPast] = useState(loadPast)
  const [showPast, setShowPast] = useState(false)
  const [justSaved, setJustSaved] = useState(false)

  useEffect(() => saveSession(session), [session])
  useFocusRescue()

  const updatePast = (next: PastChoice[]) => {
    setPast(next)
    savePast(next)
  }

  const startOver = () => setSession(newSession())

  function renderScreen() {
    if (showPast) {
      return (
        <PastChoices
          past={past}
          onDelete={(savedAt) => updatePast(removeChoice(loadPast(), savedAt))}
          onBack={() => setShowPast(false)}
        />
      )
    }

    const screen = currentScreen(session)
    switch (screen.step) {
      case 'dump':
        return (
          <Dump
            draft={session.draft}
            justSaved={justSaved}
            onDraft={(draft) => {
              setSession(setDraft(session, draft))
              setJustSaved(false)
            }}
            onStart={() => setSession(beginCut(session))}
            onShowPast={() => setShowPast(true)}
          />
        )
      case 'cut':
        return (
          <Cut
            {...screen}
            onDecide={(keep) => setSession(cut(session, keep))}
            onUndo={() => setSession(undoCut(session))}
          />
        )
      case 'none':
        return (
          <NothingLeft
            title="None of these is what you want. That's an answer too."
            onUndo={() => setSession(undoCut(session))}
            onStartOver={startOver}
          />
        )
      case 'crave':
        return (
          <Duel
            key="crave"
            question="Right now, which do you want more?"
            left={screen.left}
            right={screen.right}
            onPick={(side) => setSession(pickNeed(session, side))}
            onUndo={screen.canUndo ? () => setSession(undoCut(session)) : undefined}
          />
        )
      case 'choose':
        return (
          <Duel
            key="choose"
            question={`Which gives you more ${screen.craving.toLowerCase()}?`}
            left={screen.left}
            right={screen.right}
            onPick={(side) => setSession(pickOption(session, side))}
          />
        )
      case 'gut':
        return (
          <GutCheck
            choice={screen.choice}
            onFeel={(feeling) => setSession(feel(session, feeling))}
          />
        )
      case 'hoping':
        return screen.others.length > 0 ? (
          <Hoping
            others={screen.others}
            onHope={(option) => setSession(hopeFor(session, option))}
          />
        ) : (
          <NothingLeft
            title="Then it isn't on your list yet. Good to know."
            onStartOver={startOver}
          />
        )
      case 'commit':
        return (
          <Commit
            choice={screen.choice}
            craving={screen.craving}
            firstStep={session.firstStep}
            onFirstStep={(firstStep) => setSession(setFirstStep(session, firstStep))}
            onDone={() => {
              const { choice, craving } = screen
              const savedAt = new Date().toISOString()
              const firstStep = session.firstStep.trim()
              updatePast(addChoice(loadPast(), { savedAt, choice, craving, firstStep }))
              setJustSaved(true)
              startOver()
            }}
          />
        )
    }
  }

  return (
    <div className="sky" style={{ '--clarity': clarity(session) } as CSSProperties}>
      <div className="sun" aria-hidden="true" />
      <main className="stage">{renderScreen()}</main>
    </div>
  )
}

/** When a tap removes the focused control, moves focus to the heading so the new screen is read out. */
function useFocusRescue() {
  const lastFocused = useRef<Element | null>(null)
  useEffect(() => {
    if (lastFocused.current && !lastFocused.current.isConnected) {
      document.querySelector('h1')?.focus()
    }
  })
  useEffect(() => {
    const remember = (event: FocusEvent) => {
      lastFocused.current = event.target as Element
    }
    document.addEventListener('focusin', remember)
    return () => document.removeEventListener('focusin', remember)
  }, [])
}
