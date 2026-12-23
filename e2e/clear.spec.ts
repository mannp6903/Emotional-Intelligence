import { expect, test } from '@playwright/test'
import { button, craveRest, dump, heading, keepOnly } from './steps'

const EIGHT = [
  'Watch a film', 'Call Sam', 'Cook ramen', 'Go for a run',
  'Read my novel', 'Learn chords', 'Tidy the desk', 'Early night',
]

test('goes from 8 options to one saved choice, surviving a refresh, using only its own files', async ({ page, baseURL }) => {
  const outside: string[] = []
  page.on('request', (request) => {
    if (!request.url().startsWith(baseURL!)) outside.push(request.url())
  })
  const problems: string[] = []
  page.on('console', (message) => message.type() === 'error' && problems.push(message.text()))
  page.on('pageerror', (error) => problems.push(error.message))

  await page.goto('/')
  await dump(page, ...EIGHT)

  // Keeping more than 5 leads to a second round with only those.
  const firstRound = EIGHT.slice(0, 6)
  await keepOnly(page, EIGHT, firstRound)
  await expect(heading(page, 'You kept 6. Go again, and keep 5 at most.')).toBeVisible()

  const kept = ['Cook ramen', 'Read my novel', 'Watch a film']
  await keepOnly(page, firstRound.slice(0, 2), kept)
  await expect(page.getByTestId('option')).toHaveText('Cook ramen')
  await page.reload()
  await expect(page.getByTestId('option')).toHaveText('Cook ramen')
  await keepOnly(page, firstRound.slice(2), kept)

  await craveRest(page)

  await expect(heading(page, 'Which gives you more rest?')).toBeVisible()
  await button(page, 'Cook ramen').click()
  await button(page, 'Read my novel').click()

  await expect(heading(page, 'How does this feel?')).toBeVisible()
  await expect(page.getByTestId('option')).toHaveText('Read my novel')
  await button(page, 'Relieved').click()

  await expect(heading(page, 'Read my novel')).toBeVisible()
  await page.getByLabel("What's the first tiny step?").fill('Put the kettle on')
  await button(page, 'Done').click()

  await expect(page.getByLabel("What's pulling at you?")).toHaveValue('')
  await page.reload()
  await button(page, 'Past choices').click()
  const saved = page.getByRole('listitem')
  await expect(saved).toHaveCount(1)
  await expect(saved).toContainText('Read my novel')
  await expect(saved).toContainText('Rest')
  await expect(saved).toContainText('Put the kettle on')

  expect(outside).toEqual([])
  expect(problems).toEqual([])
})

test('says what to fix when there are too few or too many options', async ({ page }) => {
  await page.goto('/')
  await dump(page, 'Read', ' read ')
  await expect(page.getByRole('alert')).toHaveText('Write at least 2 different options.')
  await dump(page, ...Array.from({ length: 31 }, (_, i) => `Option ${i}`))
  await expect(page.getByRole('alert')).toHaveText("That's 31 options. Trim it to 30 to begin.")
})

test('undo brings back an option that was let go, even the last one', async ({ page }) => {
  await page.goto('/')
  await dump(page, 'Read', 'Walk')
  await expect(button(page, 'Undo')).toHaveCount(0)
  await button(page, 'Let go').click()
  await button(page, 'Undo').click()
  await keepOnly(page, ['Read', 'Walk'], ['Read'])
  await expect(heading(page, 'Right now, which do you want more?')).toBeVisible()
  await button(page, 'Undo').click()
  await expect(page.getByTestId('option')).toHaveText('Walk')
})

test('letting everything go is an answer, and offers a fresh start', async ({ page }) => {
  await page.goto('/')
  await dump(page, 'Read', 'Walk')
  await keepOnly(page, ['Read', 'Walk'], [])
  await expect(heading(page, "None of these is what you want. That's an answer too.")).toBeVisible()
  await button(page, 'Start over').click()
  await expect(page.getByLabel("What's pulling at you?")).toHaveValue('')
})

test('disappointment reveals the option they were hoping for', async ({ page }) => {
  await page.goto('/')
  await dump(page, 'Read', 'Walk', 'Cook')
  await keepOnly(page, ['Read', 'Walk', 'Cook'], ['Read', 'Walk', 'Cook'])
  await craveRest(page)
  await button(page, 'Read').click()
  await button(page, 'Read').click()
  await button(page, 'Disappointed').click()
  await expect(heading(page, 'Which one were you hoping for?')).toBeVisible()
  await expect(button(page, 'Read')).toHaveCount(0)
  await button(page, 'Cook').click()
  await expect(heading(page, 'Cook')).toBeVisible()
})

test('a sole survivor skips the comparison, and disappointment offers a fresh start', async ({ page }) => {
  await page.goto('/')
  await dump(page, 'Read', 'Walk')
  await keepOnly(page, ['Read', 'Walk'], ['Walk'])
  await craveRest(page)
  await expect(heading(page, 'How does this feel?')).toBeVisible()
  await button(page, 'Disappointed').click()
  await button(page, 'Start over').click()
  await expect(page.getByLabel("What's pulling at you?")).toBeVisible()
})

test('past choices show the usual craving and can be deleted one by one', async ({ page }) => {
  await page.goto('/')
  await button(page, 'Past choices').click()
  await expect(page.getByText('Nothing here yet.')).toBeVisible()
  await button(page, 'Back').click()

  for (const choice of ['Nap', 'Bath', 'Tea']) {
    await dump(page, choice, 'Email')
    await keepOnly(page, [choice, 'Email'], [choice])
    await craveRest(page)
    await button(page, 'Relieved').click()
    await button(page, 'Done').click()
  }

  await button(page, 'Past choices').click()
  await expect(page.getByText('You most often crave: Rest')).toBeVisible()
  await button(page, 'Delete Bath').click()
  await expect(page.getByRole('listitem')).toHaveCount(2)
  await expect(page.getByText('You most often crave')).toHaveCount(0)
  await page.reload()
  await button(page, 'Past choices').click()
  await expect(page.getByRole('listitem')).toHaveCount(2)
})

test('damaged storage falls back to a clean start', async ({ page }) => {
  await page.goto('/')
  await page.evaluate(() => {
    localStorage.setItem('clear.session', '{"options":[1,2')
    localStorage.setItem('clear.past', '{"nope":true}')
  })
  await page.reload()
  await expect(page.getByLabel("What's pulling at you?")).toHaveValue('')
  await button(page, 'Past choices').click()
  await expect(page.getByText('Nothing here yet.')).toBeVisible()
})

test('works with the keyboard alone', async ({ page }) => {
  await page.goto('/')
  await page.getByLabel("What's pulling at you?").focus()
  await page.keyboard.type('Read\nWalk')
  await page.keyboard.press('Tab')
  await page.keyboard.press('Enter')
  // Focus lands on each new screen's heading, so Tab reaches the first answer.
  await expect(page.getByRole('heading', { level: 1 })).toBeFocused()
  await page.keyboard.press('Tab')
  await page.keyboard.press('Tab')
  await expect(button(page, 'Keep')).toBeFocused()
  await page.keyboard.press('Enter')
  await page.keyboard.press('Enter')
  await expect(heading(page, 'Right now, which do you want more?')).toBeFocused()
})
