import type { Page } from '@playwright/test'

export const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })

export const heading = (page: Page, name: string) => page.getByRole('heading', { name, exact: true })

export async function dump(page: Page, ...options: string[]) {
  await page.getByLabel("What's pulling at you?").fill(options.join('\n'))
  await button(page, 'Start clearing').click()
}

/** Goes through the current round, keeping only the named options. */
export async function keepOnly(page: Page, options: string[], kept: string[]) {
  for (const option of options) {
    await page.getByTestId('option').getByText(option, { exact: true }).waitFor()
    await button(page, kept.includes(option) ? 'Keep' : 'Let go').click()
  }
}

/** Rest is offered first, so tapping it every time makes it the craving. */
export async function craveRest(page: Page) {
  await heading(page, 'Right now, which do you want more?').waitFor()
  for (let tap = 0; tap < 5; tap++) await button(page, 'Rest').click()
}
