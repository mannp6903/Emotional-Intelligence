import { expect, test } from 'vitest'
import { clarity } from './clarity'
import { beginCut, cut, feel, newSession, pickNeed, pickOption, setDraft } from './session'

test('clarity rises with every decision, from 0 at the start to 1 at the commitment', () => {
  const options = ['A', 'B', 'C', 'D', 'E', 'F', 'G']
  let session = setDraft(newSession(), options.join('\n'))
  const seen = [clarity(session)]
  const advance = (next: typeof session) => {
    session = next
    seen.push(clarity(session))
  }

  advance(beginCut(session))
  for (const _ of options) advance(cut(session, true))
  for (let i = 0; i < options.length; i++) advance(cut(session, i < 3))
  for (let i = 0; i < 5; i++) advance(pickNeed(session, 'left'))
  for (let i = 0; i < 2; i++) advance(pickOption(session, 'left'))
  advance(feel(session, 'relieved'))

  expect(seen[0]).toBe(0)
  expect(seen.at(-1)).toBe(1)
  for (let i = 1; i < seen.length; i++) expect(seen[i]).toBeGreaterThan(seen[i - 1]!)
})
