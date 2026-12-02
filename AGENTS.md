# AGENTS.md — Mood Tracker

## 1. Project overview

Mood Tracker is a local-first mood diary built with Expo and React Native. One
entry per local calendar day, a 1–10 rating, optional notes, a calendar and
year/month/week averages. It runs on Android, iOS and the web.

No backend, account, analytics or network requests carry user content.

## 2. Tech stack

| Layer           | Technology                                 |
| --------------- | ------------------------------------------ |
| Runtime         | Expo SDK 58, React Native 0.88, React 19.3 |
| Routing         | Expo Router 58                             |
| Language        | TypeScript 6.0, `strict: true`             |
| Styling         | NativeWind 4 + Tailwind CSS 3              |
| UI primitives   | React Native Reusables / `@rn-primitives`  |
| Persisted state | TanStack Query 5                           |
| Device storage  | AsyncStorage                               |
| Localization    | expo-localization + typed dictionaries     |
| Tests           | Vitest 5                                   |
| Format/lint     | Oxfmt + Oxlint                             |
| Hooks           | Husky + lint-staged                        |
| Package manager | pnpm                                       |

## 3. Commands

| Command                | Purpose                            |
| ---------------------- | ---------------------------------- |
| `pnpm dev`             | Expo with cleared cache.           |
| `pnpm start`           | Expo normally.                     |
| `pnpm android/ios/web` | Run a target platform.             |
| `pnpm typecheck`       | `tsc --noEmit`.                    |
| `pnpm lint`            | Oxlint.                            |
| `pnpm lint:fix`        | Oxlint with fixes.                 |
| `pnpm format`          | Oxfmt write.                       |
| `pnpm format:check`    | Oxfmt check.                       |
| `pnpm test`            | Vitest run.                        |
| `pnpm test:watch`      | Vitest watch.                      |
| `pnpm test:coverage`   | V8 coverage.                       |
| `pnpm build:web`       | Static web export to `dist/`.      |
| `pnpm serve:web`       | Serve `dist/` on port 4173.        |
| `pnpm test:e2e`        | Build, serve and run Playwright.   |
| `pnpm check`           | Format + lint + typecheck + tests. |

Run `pnpm check` before reporting work as complete.

## 4. Spec-driven development

Workflow:

```text
Spec → Plan → Tasks → Code (test-first) → Verify → Commit
```

1. **Spec** — copy `spec/TEMPLATE.md` to `spec/spec-NNN-purpose.md` with
   frontmatter, requirements and Given-When-Then acceptance criteria. See
   `spec/README.md` for numbering and status.
2. **Plan** — `spec/plan-spec-NNN-purpose.md` mapping requirements to decisions,
   order and verification.
3. **Tasks** — derive small steps from the plan.
4. **Code** — test-first for logic and storage; keep changes scoped.
5. **Verify** — `pnpm check` plus the manual matrix in `docs/testing.md`.
6. **Commit** — conventional commit scoped to the spec. Agents may and should
   create commits when a unit of work is complete and verified.

When behavior changes, update the spec/plan and the relevant `docs/*.md` in the
same change. Do not invent business rules; choose a coherent option, document it
(ADR if irreversible) and make it testable.

## 5. Architecture boundaries

```text
app/                     Routes and screen composition only
components/ui/core/      Generic primitives
components/ui/shared/    Feature components
components/ui/features/  Settings-specific components
contexts/                Settings hydration/theme/language
hooks/                   Orchestration and TanStack Query bindings
lib/                     Pure logic and persistence
constants/               Mood scale, i18n, config
types/                   Domain contracts
```

Hard rules:

- **Never import AsyncStorage outside `lib/async-storage.ts`.**
- **Never construct a mood storage key outside `lib/mood-repository.ts`.**
- **Never derive an entry date from its ID.** Use `entryDate`.
- Screens do not contain business rules; hooks coordinate, `lib/` decides.
- Pure modules must not import React or React Native.
- Do not add a second cache over TanStack Query.

## 6. Data integrity rules

- One entry per local day. Key: `mood:YYYY-MM-DD`.
- `createMoodEntry` is authoritative: it validates and throws
  `DuplicateMoodEntryError` when the day exists.
- Repository operations are serialized with the module-level `withLock` queue. Do
  not remove it without replacing the concurrency guarantee.
- Validate every stored record with `parseStoredEntry`; skip invalid records
  individually.
- Quarantine invalid records under `mood-corrupt:...` before overwriting them.
- Migrate legacy `mood-YYYYMMDD-random` keys on read; keep the newest record when
  duplicates exist.
- Bump `schemaVersion` and add a parser/migration branch for any shape change.
- Never delete a legacy key before its replacement is written.
- `dayRating` is an integer 1..10. `dayDetails` is trimmed, empty → `undefined`,
  max 2000 characters.
- Import is **additive**: an existing day always wins. Never overwrite or delete
  local data during import without an explicit confirmation and a new spec.
- Invalid import rows are counted and skipped; the file root shape is strict.

## 7. Error handling

- Storage failures are rethrown and converted to visible UI state.
- Save failures keep the form content and do not navigate.
- Loading, empty and error are distinct states.
- Never show an empty history when the real problem is a read error.
- Use typed error classes (`DuplicateMoodEntryError`, `MoodEntryNotFoundError`,
  `InvalidMoodEntryError`) rather than string matching.
- Do not log `dayDetails` or full entry payloads.

## 8. State and queries

- Query keys live in `moodKeys` in `hooks/use-tanstack.ts`.
- Mutations invalidate `moodKeys.all`; do not hand-patch cached arrays.
- `useSubmission` guards double submits with a synchronous ref and `mutateAsync`.
- `useToday` refreshes on foreground and at local midnight; do not add a permanent
  polling interval.
- Calendar view state is one `{ year, month }` object updated purely.
- Settings context exposes `isHydrated`; block writes before hydration.
- `settings.weekStartsOn` (`0` Sunday, `1` Monday) drives weekly averages; default is Monday.

## 9. UI, theme and language

- Page padding belongs to `ScreenContainer`'s inner wrapper, never to
  `SafeAreaView` (it writes inline padding on web and overrides `p-*` classes).
- Compose screens from core primitives (`ScreenContainer`, `Card`, `Button`, `Text`,
  `Icon`) and shared feature cards (`MoodDetailsCard`, `MoodEmptyDayCard`). Do not
  reimplement card padding or CTA markup inline.
- `Icon` inherits `TextClassContext`, so icons inside a `Button` use the button text
  color automatically. Do not hardcode a button icon color unless it is intentional.
- Read `effectiveColorScheme` and `effectiveLanguage` from `useSettings()`.
- Do not use React Native's or NativeWind's `useColorScheme` directly in screens.
- Import `ThemeProvider`, `Theme`, `DefaultTheme` and `DarkTheme` from `expo-router`.
  Never import them from `@react-navigation/native`: SDK 58 vendors navigation, and a
  second copy leaves the header light while the rest of the app is dark.
- The system scheme must be read in an effect after mount, not only in a state
  initializer: static web HTML has no `matchMedia`, so the first client render must
  match light HTML and then sync to the real preference.
- Mood colors come from `getMoodColor(rating, effectiveColorScheme)`.
- Month names use `getMonthName(year, month, effectiveLanguage)`.
- Never call `toLocaleString('default')` for UI copy.
- Dates are local calendar days at noon internally to avoid DST shifts.

## 10. Internationalization

- Dictionaries: `constants/i18n/en.ts`, `constants/i18n/pt-BR.ts`.
- `TranslationKey` is generated from the English dictionary. A missing key is a
  compile error.
- `pt-BR.ts` uses `satisfies TranslationDictionary`: every key must exist.
- Add the key to both files before using `t('...')`.
- No user-facing string literals in components.

## 11. Accessibility

- Icon-only controls need `accessibilityLabel`.
- Toggles/days need `accessibilityRole` and `accessibilityState`.
- Calendar days announce the full localized date and rating.
- Slider exposes label, min/max/current value.
- Inline errors use `accessibilityLiveRegion="polite"`.
- Keep the editor scrollable and the save action reachable with the keyboard open.

Checklist: `docs/accessibility.md`.

## 12. Testing

- Test pure rules in `lib/**/__tests__` with Vitest.
- Test the repository through its public API with an in-memory AsyncStorage mock.
- Add a regression test before fixing a data bug.
- Playwright (`e2e/`) covers web create, delete, export, import and language flows.
- No native component tests yet; use the manual matrix in `docs/testing.md`.
- Coverage focus is `lib/`, where data loss and wrong averages originate.

## 13. Tooling conventions

- Oxfmt is the only formatter. Do not add Prettier.
- Oxlint enforces no `any` and type-only imports.
- `import/namespace` is disabled because it misreads `@rn-primitives/*`
  re-exports; do not re-enable without checking those packages.
- Husky + lint-staged run on staged files. CI must run `pnpm check` because hooks
  can be bypassed.
- pnpm is the only package manager. Commit `pnpm-lock.yaml`; never add another
  lockfile.
- Expo-managed packages follow SDK 58. Use `pnpm exec expo install --fix` and
  `npx expo-doctor@latest`; do not force majors Expo pins (Tailwind 4, AsyncStorage 3,
  React 19.3.1, Reanimated 4.8).
- Security overrides live in `pnpm-workspace.yaml`. Keep the scoped
  `@expo/fingerprint>minimatch` override; never globalize it.

## 14. Documentation maintenance

| Change                       | Update                                       |
| ---------------------------- | -------------------------------------------- |
| New screen/route             | `README.md`, `docs/architecture.md`          |
| Data shape or key            | `docs/data-model.md`, `docs/requirements.md` |
| Storage/migration behavior   | `docs/data-model.md`, ADR if irreversible    |
| New user-facing behavior     | `docs/requirements.md`, `CHANGELOG.md`       |
| Tooling/toolchain change     | `docs/development.md`, ADR                   |
| Privacy/export/import/delete | `docs/privacy.md`, `docs/data-model.md`      |
| Accessibility change         | `docs/accessibility.md`                      |
| New language/theme behavior  | `docs/i18n-and-theming.md`                   |

Keep docs in sync with the code in the same commit.

### Changelog

`CHANGELOG.md` is mandatory for user-visible changes. Follow the format used by the
reference repositories:

```markdown
## [Unreleased]

### Added

- Spec: `spec/spec-NNN-purpose.md`; short outcome.

### Changed

- ...

### Fixed

- ...
```

- Use `[Unreleased]` until a release; then `## [x.y.z] — YYYY-MM-DD`.
- Categories: `Added`, `Changed`, `Fixed`, `Removed`, `Security`.
- One bullet per logical change; mention the spec when applicable.
- Update it in the same commit as the behavior change.

## 15. Git and commits

Agents **may create commits**; this is expected when a scoped, verified unit of work
is complete. Do not wait for a separate request to commit.

Rules:

- Run `pnpm check` (and `pnpm test:e2e` when UI behavior changed) before committing.
- Commit one logical change at a time; do not mix unrelated fixes.
- Never commit `node_modules`, `dist`, `coverage`, `test-results` or secrets.
- Do not amend, rebase, force-push or tag a release unless the user explicitly asks.
- Never discard someone else's uncommitted work.
- Include the spec reference in the body when the change implements a spec.

Convention:

```text
type(scope): description
```

- Types: `feat`, `fix`, `docs`, `refactor`, `test`, `chore`, `spec`.
- Scopes: `data`, `ui`, `tooling`, `docs`, `spec`.

Examples:

```text
fix(data): enforce one entry per day
feat(ui): add confirmed delete and JSON export
chore(tooling): adopt oxlint and oxfmt
docs(spec): add audit remediation specs
```

## 16. External documentation

Fetch current docs when using an API you are unsure about:

- Expo: https://docs.expo.dev/
- Expo Router: https://docs.expo.dev/router/introduction/
- React Native: https://reactnative.dev/docs/getting-started
- NativeWind: https://www.nativewind.dev/
- TanStack Query: https://tanstack.com/query/latest/docs/framework/react/overview
- AsyncStorage: https://react-native-async-storage.github.io/async-storage/
- Vitest: https://vitest.dev/guide/
- Oxlint: https://oxc.rs/docs/guide/usage/linter
- Oxfmt: https://oxc.rs/docs/guide/usage/formatter

## 17. Known decisions

- Week starts Monday by default, configurable to Sunday (ADR-002).
- Default mood rating is 5 (neutral) to avoid accidental worst-mood saves.
- Storage is local and unencrypted; export is the backup path (ADR-003).
- JSON import is additive: existing days always win (spec-003).
- Deterministic keys and repository locking (ADR-001).
- Ox toolchain and pnpm (ADR-004).

## 18. Quick file map

```text
lib/mood-repository.ts   CRUD, locking, validation, migration, export
lib/mood-validation.ts   Form rules and typed errors
lib/date.ts              Local date math and formatting
lib/statistics.ts        Year/month/week averages
hooks/use-mood-editor.ts Create/edit orchestration
hooks/use-tanstack.ts    Query keys and mutations
components/ui/shared/mood-editor.tsx  Editor UI and states
app/calendar/index.tsx   Calendar and details
app/settings/index.tsx   Theme, language, export
```
