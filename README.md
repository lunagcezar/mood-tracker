# Mood Tracker

A small, local-first mood diary for Android, iOS and the web. One entry per local
calendar day, with a 1–10 mood rating, an optional note, calendar history and
year/month/week averages.

The app is intentionally offline: entries are stored on the device with
AsyncStorage and are never sent to a server.

## Features

- **Daily check-in** — rate the day from 1 to 10 and add optional details.
- **One entry per day** — enforced in the UI and again at the storage boundary.
- **Calendar history** — month view with per-day ratings, entry details and edit/delete.
- **Empty-day shortcut** — selecting a non-future day without an entry offers a direct "Add entry" action for that date.
- **Averages** — independent year, month and week averages that survive month/year boundaries.
- **Edit safely** — the form waits for the entry to load and never falls back to "create".
- **Visible failures** — loading, saving, deleting, exporting and corrupted-record states are surfaced.
- **Bilingual UI** — English and Brazilian Portuguese, with a system-language default.
- **Theme control** — light, dark or system, applied consistently across screens.
- **Data ownership** — delete entries, export the full history as JSON and import a
  previous export additively (existing days always win).
- **Configurable week** — start weekly averages on Monday or Sunday.
- **Accessible controls** — labels, roles and states on the FAB, slider, calendar and editor.
- **Automated UI smoke tests** — Playwright covers create, delete, export, import and language switching on web.

## Preview

|                              Index                               |                                     Calendar view                                     |                               New entry                               |
| :--------------------------------------------------------------: | :-----------------------------------------------------------------------------------: | :-------------------------------------------------------------------: |
| <img src="docs/assets/index.png" alt="Index page" width="240" /> |        <img src="docs/assets/calendar.png" alt="Calendar view" width="240" />         | <img src="docs/assets/create.png" alt="New entry page" width="240" /> |
|     Year, month and week averages with the create-entry FAB.     | Month calendar with per-day ratings, selected-day details and the empty-day shortcut. |      Mood form with date, rating slider, notes and save action.       |

## Screens

| Route            | Purpose                                                   |
| ---------------- | --------------------------------------------------------- |
| `/`              | Year, month and week averages, plus the create-entry FAB. |
| `/create`        | New entry: date picker, mood slider and notes.            |
| `/edit?entryId=` | Edit an existing entry; blocks invalid or missing IDs.    |
| `/calendar`      | Month calendar, selected-day details, edit and delete.    |
| `/settings`      | Theme, language, JSON export and local-data notice.       |
| `/+not-found`    | Localized fallback route.                                 |

## Tech stack

| Layer           | Technology                                       |
| --------------- | ------------------------------------------------ |
| Runtime         | Expo SDK 58, React Native 0.88, React 19.3       |
| Routing         | Expo Router 58 (typed routes)                    |
| Language        | TypeScript 6.0, `strict: true`                   |
| Styling         | NativeWind 4 + Tailwind CSS 3                    |
| UI primitives   | React Native Reusables / `@rn-primitives`        |
| Server state    | TanStack Query 5                                 |
| Persistence     | `@react-native-async-storage/async-storage`      |
| Localization    | `expo-localization` + typed in-repo dictionaries |
| Tests           | Vitest 5 + Playwright                            |
| Formatting      | Oxfmt                                            |
| Linting         | Oxlint                                           |
| Git hooks       | Husky + lint-staged                              |
| Package manager | pnpm (lockfile committed)                        |

## Architecture

```text
app/                     Expo Router routes only
components/ui/core/      Reusable primitives (button, card, calendar day, ...)
components/ui/shared/    Feature components (mood editor, calendar, details card)
components/ui/features/  Settings-specific components
contexts/                Settings provider (theme + language hydration)
hooks/                   Screen/feature state and TanStack Query bindings
lib/                     Pure logic, validation, dates, statistics and persistence
constants/               Mood scale, configuration, i18n dictionaries
types/                   Domain types (MoodEntry, DateString, Settings)
spec/                    Spec-driven development artifacts
docs/                    Architecture, data model, testing, privacy and ADRs
```

Data flows in one direction:

```text
UI → hooks → TanStack Query → lib/mood-repository.ts → lib/async-storage.ts → AsyncStorage
```

The repository is the only module that knows storage keys, migration rules and
runtime validation. Components and hooks never touch AsyncStorage directly.

More detail: [`docs/architecture.md`](docs/architecture.md).

## Data model

```ts
type MoodEntry = {
  id: string; // "mood:YYYY-MM-DD"
  entryDate: DateString; // local calendar day, YYYY-MM-DD
  dayRating: number; // integer 1..10
  dayDetails?: string; // trimmed, max 2000 chars
  createdAt: string; // ISO timestamp
  updatedAt: string; // ISO timestamp
  schemaVersion: 1;
};
```

- The storage key is deterministic: `mood:YYYY-MM-DD`.
- Creating a second entry for the same day throws `DuplicateMoodEntryError`; the
  repository serializes concurrent writes so two quick taps cannot both succeed.
- Legacy `mood-YYYYMMDD-random` records are migrated on read. Duplicate legacy
  records keep the most recently updated one.
- A corrupt record is skipped (and quarantined when that day is rewritten) without
  taking down the rest of the history.

More detail: [`docs/data-model.md`](docs/data-model.md).

## Getting started

### Prerequisites

- Node.js 22.13+
- pnpm 12+
- Expo Go, an Android emulator, an iOS simulator (macOS) or a browser

`pnpm-workspace.yaml` sets `nodeLinker: hoisted` so Metro can resolve native
packages from the project root. `pnpm-lock.yaml` is the only committed lockfile.

### Install and run

```bash
pnpm install
pnpm dev
```

Then press `a` for Android, `i` for iOS or `w` for web in the Expo terminal.

```bash
pnpm android
pnpm ios
pnpm web
```

## Scripts

| Command                | Description                             |
| ---------------------- | --------------------------------------- |
| `pnpm dev`             | Start Expo with a cleared cache.        |
| `pnpm start`           | Start Expo normally.                    |
| `pnpm android/ios/web` | Start Expo targeting a platform.        |
| `pnpm typecheck`       | Run `tsc --noEmit`.                     |
| `pnpm lint`            | Run Oxlint.                             |
| `pnpm lint:fix`        | Run Oxlint with fixes.                  |
| `pnpm format`          | Format with Oxfmt.                      |
| `pnpm format:check`    | Verify formatting without writing.      |
| `pnpm test`            | Run the Vitest suite once.              |
| `pnpm test:watch`      | Run Vitest in watch mode.               |
| `pnpm test:coverage`   | Run Vitest with V8 coverage.            |
| `pnpm build:web`       | Export the static web build to `dist/`. |
| `pnpm serve:web`       | Serve `dist/` on port 4173.             |
| `pnpm test:e2e`        | Build, serve and run Playwright.        |
| `pnpm check`           | Format + lint + typecheck + unit tests. |
| `pnpm clean`           | Remove `.expo` and `node_modules`.      |

A pre-commit hook runs `oxlint --fix` and `oxfmt --write` on staged files through
lint-staged.

## Testing

The Vitest suite covers the pure and storage-facing rules most likely to lose or
corrupt data:

- date parsing, leap years, DST-safe serialization and week boundaries;
- duplicate/future/invalid mood validation;
- deterministic keys, concurrent creates, updates, deletes and legacy migration;
- corruption isolation and quarantine;
- weekly averages across month and year boundaries;
- settings validation.

```bash
pnpm test
pnpm test:coverage
pnpm test:e2e
```

The Playwright suite builds the static web app and tests the real user flows in
Chromium: create, calendar delete, JSON export, JSON import and language switch.
See [`docs/testing.md`](docs/testing.md) for the full matrix.

## Privacy

This app has no backend, no account and no analytics. Entries and settings live
in AsyncStorage on the device. Export a JSON copy before uninstalling the app.

See [`docs/privacy.md`](docs/privacy.md) for the threat model, retention and
deletion behavior. Mood notes are personal reflections, not clinical data or a
diagnosis.

## Localization and theming

- Translation keys are typed from `constants/i18n/en.ts`; a missing or misspelled
  key is a compile-time error.
- `pt-BR.ts` must satisfy the same key shape.
- Screens use `effectiveLanguage` and `effectiveColorScheme` from the settings
  context, so manual choices override the system without visual drift.
- Weekly averages start on Monday by default (ISO-8601) and can be switched to
  Sunday in Settings. See
  [`docs/decisions/adr-002-week-starts-monday.md`](docs/decisions/adr-002-week-starts-monday.md).

See [`docs/i18n-and-theming.md`](docs/i18n-and-theming.md).

## Spec-driven development

Work is planned as:

```text
Spec → Plan → Tasks → Code (test-first) → Verify → Commit
```

- Specs live in [`spec/`](spec/); see [`spec/README.md`](spec/README.md) for naming and
  the template.
- The audit that motivated this version is in
  [`spec/spec-001-data-integrity-and-reliability.md`](spec/spec-001-data-integrity-and-reliability.md).
- Tooling and documentation work is in
  [`spec/spec-002-tooling-docs-and-sdd.md`](spec/spec-002-tooling-docs-and-sdd.md).
- Agent guidelines are in [`AGENTS.md`](AGENTS.md).

## Documentation index

| Document                                               | Contents                                       |
| ------------------------------------------------------ | ---------------------------------------------- |
| [`docs/requirements.md`](docs/requirements.md)         | Functional and non-functional requirements.    |
| [`docs/architecture.md`](docs/architecture.md)         | Layers, data flow, error and concurrency.      |
| [`docs/data-model.md`](docs/data-model.md)             | Entry model, keys, migration, statistics.      |
| [`docs/development.md`](docs/development.md)           | Setup, tooling, hooks and CI suggestions.      |
| [`docs/testing.md`](docs/testing.md)                   | Test strategy and regression matrix.           |
| [`docs/privacy.md`](docs/privacy.md)                   | Local storage, export, deletion, threat model. |
| [`docs/i18n-and-theming.md`](docs/i18n-and-theming.md) | Typed translations and theme resolution.       |
| [`docs/accessibility.md`](docs/accessibility.md)       | Accessibility decisions and checklist.         |
| [`docs/decisions/`](docs/decisions/)                   | Architecture decision records (ADRs).          |
| [`CHANGELOG.md`](CHANGELOG.md)                         | Significant changes.                           |

## Known limitations

- No optional app lock or encryption at rest; AsyncStorage is not a secure vault.
- No cross-device sync or backup by design.
- E2E tests cover the web build; native UI component tests are still manual.
- Import is additive: it never overwrites an existing day. A conflict-resolution
  UI is not implemented.

## License

No license file is included in this repository. Add one before distributing the
app or its source.
