# PongPoint

**Keep score. Keep playing.** An offline-first table tennis scoreboard with touch, keyboard and presenter controls.

Built for a tablet or laptop sitting next to the table. No account, no server, no connection required.

## Features

- **Score by tapping** either half of the screen; each half has its own decrement button
- **Sets** are awarded automatically (can be turned off), including deuce extension
- **Serve** is derived from the score and marked on the serving player
- **Undo** across the full match history, including across set boundaries
- **Rename players** by tapping their name on the scoreboard
- **Result overlay** on match point, offering a rematch or a fresh game
- **Learn presenter keys** for any remote
- **Screen stays awake** while playing (Screen Wake Lock)
- **Works offline** and installs as an app

The score, the settings and the key bindings all survive a reload — everything lives in `localStorage`.

## Usage

The interface ships in English and German and can be switched in the settings; the choice is persisted. Strings live in [`src/texts.ts`](src/texts.ts), keyed by language, so a third one is a matter of adding an entry.

### Keyboard and presenter

These keys are always active, in addition to any you assign yourself:

| Action           | Keys                           |
| ---------------- | ------------------------------ |
| Point player 1   | `←` `A` `Page Up` `Numpad 1`   |
| Subtract from p1 | `Q` `Numpad 4`                 |
| Point player 2   | `→` `L` `Page Down` `Numpad 3` |
| Subtract from p2 | `P` `Numpad 6`                 |
| Undo             | `Backspace` `↓`                |
| New set          | `N` `↑`                        |

Most presenters send `Page Up` and `Page Down`, so scoring works with no setup at all. For anything else, the settings dialog has one assignment per action: tap the button, press the key, done. The most recently received key is shown live, which helps when identifying an unfamiliar remote.

Key input is ignored while a text field has focus or the settings dialog is open. `Escape` and `Tab` cannot be bound.

### Settings

| Option                                                                                                                            | Values   | Default |
| --------------------------------------------------------------------------------------------------------------------------------- | -------- | ------- |
| Points per set                                                                                                                    | 11, 21   | 11      |
| Sets to win                                                                                                                       | 2, 3, 4  | 3       |
| Win by                                                                                                                            | 1, 2     | 2       |
| Change serve every                                                                                                                | 1, 2, 5  | 5       |
| End set early                                                                                                                     | off, 7:0 | off     |
| Count sets automatically                                                                                                          | on, off  | on      |
| Keep screen awake                                                                                                                 | on, off  | on      |     | Language | English, Deutsch | English |
| From deuce onwards — both players one point below the set target — the serve changes after every point regardless of the setting. |

The default of five points per serve change deliberately departs from the ITTF rule (every two at 11 points) because it is more pleasant in casual play. Set it to 2 for tournament rules.

## Development

Requires Node.js `^22.22.2` or `>=24.15.0`.

```bash
npm install
npm run dev
```

The dev server listens on all interfaces so an iPad or iPhone on the same network can reach it directly.

| Command              | Purpose                         |
| -------------------- | ------------------------------- |
| `npm run dev`        | Development server              |
| `npm run build`      | Type check and production build |
| `npm run preview`    | Serve the production build      |
| `npm run lint`       | ESLint                          |
| `npm run test`       | Run tests once                  |
| `npm run test:watch` | Run tests in watch mode         |
| `npm run format`     | Prettier                        |

Run `npm run lint` and `npm run test` before every commit.

## Architecture

```
src/
  game/matchReducer.ts   Every match rule, as a pure reducer
  components/            Presentation, each with its own CSS module
  hooks/                 localStorage, key control, fullscreen, wake lock
  types.ts               Shared types, including RuleSet
  constants.ts           Defaults, storage keys, selectable rule values
  texts.ts               Every visible string, grouped by language  storage.ts             Type guards for persisted data
```

Three design decisions shape the code:

**The rules live in exactly one place.** [`matchReducer`](src/game/matchReducer.ts) is a pure function with no React and no side effects. Components carry presentation only, never rule logic.

**Rules are data, not literals.** The reducer reads a `RuleSet` (`pointsPerSet`, `setsToWin`, `winBy`, `serveEvery`, `skunkAt`, `autoSets`). The selectable values are declared once in `RULE_OPTIONS` and feed both the settings dialog and the validation.

**Persisted data is untrusted.** Everything read from `localStorage` passes a type guard in [`storage.ts`](src/storage.ts) and falls back to the defaults when it fails, instead of taking the app down.

Serve is deliberately not stored but derived from the score. That makes undo correct for free — there is no second piece of state that could drift.

### Storage keys

| Key              | Contents                                   |
| ---------------- | ------------------------------------------ |
| `tt.match.v1`    | Points, sets, names, first server, history |
| `tt.settings.v1` | Rules and display options                  |
| `tt.bindings.v1` | Learned presenter keys                     |

## Deployment

A push to `main` builds the app and publishes it to GitHub Pages via [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml). The workflow fails if lint or tests fail.

Before the first deployment:

1. In the repository under _Settings → Pages_, select **GitHub Actions** as the source.
2. `base` in [`vite.config.ts`](vite.config.ts) has to match the repository name. The value is reused for the manifest `scope` and `start_url` — if it is wrong, neither the assets nor the service worker will load.

### Installing on a device

On Android via _Add to home screen_, on iOS via _Share → Add to Home Screen_. The installed app starts without browser chrome, which on iPhone and iPad also makes up for the missing fullscreen: Safari does not implement the Fullscreen API, so the fullscreen button has no effect there in the browser.

Icons live at the root of `public/`, because everything in there is copied to the site root verbatim: `icon-192.png` and `icon-512.png` for the manifest, plus the favicon set and `apple-touch-icon.png` referenced from [`index.html`](index.html). The sources they were generated from are kept in `design/`, outside the build.

## Built with

React 19, TypeScript 5.9 in strict mode, Vite 8, Vitest with Testing Library, CSS Modules. No UI library, no router, no backend. React is the only runtime dependency.
