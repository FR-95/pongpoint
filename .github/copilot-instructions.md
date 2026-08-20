# PongPoint

A fullscreen table tennis scoreboard for React 19 + TypeScript 5.9 (strict) + Vite 8, driven by a presenter remote / keyboard. No UI library, no router, no backend.

## Commands

- `npm run dev` — dev server
- `npm run lint` — ESLint
- `npm run test` — Vitest (jsdom), `npm run test:watch` for watch mode
- `npm run build` — `tsc -b && vite build`
- `npm run format` — Prettier

Run `npm run lint` and `npm run test` before considering a change done.

Shipped as a PWA to GitHub Pages via `.github/workflows/deploy.yml`. The `base` in `vite.config.ts` must match the repo name and is reused for the manifest `scope` and `start_url`.

## Architecture

- `src/game/matchReducer.ts` — **all** match rules: points, set wins, deuce, serve rotation, undo history. Pure reducer, no React, no side effects. Do not put rule logic in components.
- `src/App.tsx` — wires reducer, settings, key bindings, and persistence together.
- `src/components/` — presentational components (`PlayerPanel`, `ControlBar`, `SettingsPanel`, `SegmentedControl`).
- `src/hooks/` — `useLocalStorage`, `useKeyControl`, `useFullscreen`, `useWakeLock`.
- `src/types.ts` — shared types. `src/constants.ts` — defaults, storage keys, rule options, key fallbacks.
- `src/texts.ts` — every user-facing string, keyed by language.

## Conventions

- Constants and magic numbers go in `src/constants.ts`; shared types in `src/types.ts`.
- Match rules are data, not literals: the reducer reads `RuleSet` (`pointsPerSet`, `setsToWin`, `winBy`, `serveEvery`, `skunkAt`, `autoSets`). Selectable values live once in `RULE_OPTIONS` and feed both the settings dialog and the storage guard.
- Reducer actions are a discriminated union (`MatchAction`); state is treated as immutable — always return new objects.
- Player-indexed values use `Pair<T>` / `PlayerId` (`0 | 1`), never string keys.
- Styling only through `*.module.css` next to the component. No inline styles; global rules only in `src/index.css`.
- Persistence goes through `useLocalStorage` with keys from `STORAGE_KEYS` and a type guard from `src/storage.ts`; stored data is untrusted and falls back to the defaults when it fails validation.
- Browser APIs (Fullscreen, Wake Lock) need feature guards and must clean up in `useEffect`.
- User-facing strings live in `src/texts.ts`, one entry per `Language`. Components read them through `useTexts()`, never as a module import and never inline. Code comments are German; identifiers and this documentation are English.
- `INITIAL_MATCH.names` is bound to `DEFAULT_LANGUAGE` because the reducer is pure — default names do not follow a language switch until the match is reset.

## Type safety

- No `any`. No `unknown` in parameters, return types, or type aliases (error `cause` is the exception).
- No `object` params and no `Record<string, unknown>` dictionaries — model the real shape.
- Prefer `satisfies` over broad annotations that discard known keys.
- Every non-`const` type assertion needs a `// SAFETY:` comment naming the invariant that was checked.
- Validate external input at the boundary (localStorage, keyboard events) instead of ad hoc `typeof` checks spread through the code.
- Type guards in `src/storage.ts` are the one place that may take `unknown` and use `typeof` — that is what makes the rules above possible everywhere else.

## Accessibility

Scores are announced via `aria-live` regions and every control has an accessible name — tests query by role and name, so keep those names stable and meaningful.
