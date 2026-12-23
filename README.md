# Clear

Go from too many options to one choice you actually want, in under 3 minutes.

You bring the options. Clear never suggests any. It asks one small question per screen:

1. **Dump** every option, one per line (2 to 30).
2. **Cut** them one at a time until 5 or fewer are left.
3. **Crave**: find out what you need right now, such as rest or connection.
4. **Choose** between what's left, based on that craving.
5. **Gut check**: relieved or disappointed? Disappointment points to the real answer.
6. **Commit**, with an optional first tiny step.

Finished choices are listed under "Past choices". Everything stays in your browser's
localStorage: no account, no server, no tracking. A refresh picks up where you left off.

## Run it

Needs Node 22.

```sh
npm install
npm run dev
```

## Test it

```sh
npm test                          # decision logic
npx playwright install chromium   # once, for the browser tests
npm run test:e2e                  # full flow in a real browser
npm run build                     # type check and production build
```

## Where things are

- `src/engine/`: the decision logic, as pure functions
- `src/screens.tsx`, `src/PastChoices.tsx`: the screens
- `src/storage.ts`: reading and writing localStorage
