---
description: 'Use when writing or changing tests in this repo: Vitest, Testing Library, user-event, reducer unit tests, or test setup.'
applyTo: ['**/*.test.ts', '**/*.test.tsx', 'src/test/**']
---

# Test Conventions

Stack: Vitest 4 (jsdom) + Testing Library + `@testing-library/user-event` + `jest-dom` matchers (registered in `src/test/setup.ts`).

## Where tests go

- Match rules (points, deuce, set win, serve rotation, undo) → `src/game/matchReducer.test.ts` as pure input/output cases against `matchReducer`, `currentServer`, `matchWinner`. No rendering.
- User-visible behaviour → `src/App.test.tsx`. Test through the app, not through individual components.

## Rules

- Query by role and accessible name: `screen.getByRole('button', { name: 'Punkt für Spieler 1' })`. Do not add `data-testid` to make a test easier — fix the accessible name instead.
- Use `userEvent.setup()` and `await user.click(...)` / `await user.keyboard('{PageUp}')`. Do not use `fireEvent`.
- Never mock modules (`vi.mock`, `jest.mock`). Pass the dependency in or exercise the real seam. For browser APIs that jsdom lacks (Wake Lock, Fullscreen), assert the guarded fallback path instead of stubbing.
- Assert on rendered output, not on state or implementation details.
- Test names describe the behaviour in German, matching the existing suite: `it('zählt Punkte über die Panels und macht sie rückgängig', ...)`.
- Reducer tests build state from `INITIAL_MATCH` and `DEFAULT_SETTINGS`; assert the returned state is a new object when it changed and the same reference when the action is a no-op (e.g. undo with empty history, point below zero).

## Coverage expectations

Any change to `src/game/matchReducer.ts` needs a test. Cover at least: deuce (`10:10` with `pointsPerSet: 11`), set completion with `autoSets` on and off, serve rotation across the deuce boundary, undo across a set boundary, and `newMatch` preserving player names.
