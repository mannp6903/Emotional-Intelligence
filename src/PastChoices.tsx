import { mostCraved, type PastChoice } from './engine/past'
import { Title } from './screens'

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' })

export function PastChoices(props: {
  past: PastChoice[]
  onDelete: (savedAt: string) => void
  onBack: () => void
}) {
  const craving = mostCraved(props.past)

  return (
    <>
      <div className="body fill">
        <Title>Past choices</Title>
        {craving && <p>You most often crave: {craving}</p>}
        {props.past.length === 0 && <p>Nothing here yet. The choices you finish will be kept here.</p>}
        <ul className="past">
          {props.past.map(({ savedAt, choice, craving, firstStep }) => (
            <li key={savedAt}>
              <div>
                <h2>{choice}</h2>
                <p>
                  Craving {craving}, <time dateTime={savedAt}>{formatDate(savedAt)}</time>
                </p>
                {firstStep && <p>First step: {firstStep}</p>}
              </div>
              <button
                type="button"
                className="quiet"
                aria-label={`Delete ${choice}`}
                onClick={() => props.onDelete(savedAt)}
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div className="actions">
        <button type="button" className="forward" onClick={props.onBack}>
          Back
        </button>
      </div>
    </>
  )
}
