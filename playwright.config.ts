import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  timeout: 15_000,
  expect: { timeout: 3_000 },
  use: {
    baseURL: 'http://localhost:4173',
    viewport: { width: 375, height: 667 },
    actionTimeout: 3_000,
  },
  webServer: {
    command: 'npm run build && npm run preview -- --port 4173 --strictPort',
    url: 'http://localhost:4173',
  },
})
