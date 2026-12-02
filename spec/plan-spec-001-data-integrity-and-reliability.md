# Plan: spec-001-data-integrity-and-reliability

## Summary

Fix the audit findings without changing the app's architecture: make storage
authoritative, make failures visible, correct time-window math and align UI state
with the effective theme/language.

## Technical decisions

1. **Domain model** — replace `MoodData` with `MoodEntry` carrying `entryDate`,
   `createdAt`, `updatedAt` and `schemaVersion`. Convert `.d.ts` type files to `.ts`.
2. **Deterministic keys** — `mood:YYYY-MM-DD`; legacy `mood-YYYYMMDD-random` keys
   are migrated on read.
3. **Repository lock** — a module-level promise queue serializes every mood
   operation, closing the async interleaving window between duplicate checks and
   writes.
4. **Runtime validation** — hand-written guards validate each stored record; invalid
   records are skipped, and overwriting one quarantines it under `mood-corrupt:...`.
5. **TanStack Query** — replace generic CRUD hooks with mood-specific keys and
   mutations. Mutations invalidate the whole `mood` namespace.
6. **Submission guard** — use `mutateAsync` plus a synchronous ref so a second tap
   cannot start a second mutation. Navigation only on success.
7. **Edit loading** — remove the manual `refetch` loop; populate once per entry ID;
   derive missing-ID/not-found/error states from the query.
8. **Validation** — pure `lib/mood-validation.ts` returns typed reason + message key;
   alerts are replaced by inline localized errors.
9. **Statistics** — pure `computeMoodStatistics` with an independent week window and
   configurable week start (default Monday).
10. **Time refresh** — `useToday` listens to `AppState` and schedules one timeout for
    the next local midnight.
11. **Calendar state** — store `{ year, month }` in one state and update it with a
    pure function.
12. **Theme/language** — read `effectiveColorScheme`/`effectiveLanguage` from the
    settings context everywhere; localize month names with `Intl`.
13. **Settings hydration** — add `isHydrated` and `hasLoadError`; block writes before
    hydration; parse persisted settings with defaults.
14. **Data control** — add confirmed delete and JSON export (share sheet on native,
    download on web). Remove global `clear()` and debug storage dumpers.
15. **Accessibility/layout** — add labels/roles/states; make the editor screen
    scrollable and keyboard-safe.
16. **Tests** — Vitest with an in-memory AsyncStorage mock for repository tests.

## Order of implementation

1. **Types** — `MoodEntry`, `DateString`, settings types.
2. **Pure libs** — date helpers, mood validation, statistics, settings validation.
3. **Storage** — typed wrapper, repository, migration, export.
4. **Query layer** — mood-specific hooks and mutations.
5. **Hooks** — form, validation, entry loader, submission, editor, calendar, today.
6. **Components** — FAB, calendar day, calendar, editor, details card, settings row.
7. **Routes** — layout, stats, create, edit, calendar, settings, not-found.
8. **Tooling** — Oxlint, Oxfmt, Vitest, Husky, lint-staged, pnpm lock.
9. **Tests** — add regression tests for every storage/date rule.
10. **Docs** — README, AGENTS.md, docs/, specs, ADRs, CHANGELOG.

## Verification

- `pnpm format:check`
- `pnpm lint`
- `pnpm typecheck`
- `pnpm test`
- Manual: create twice quickly, edit a valid entry, open edit without ID, open a
  missing ID, delete, export, switch theme/language, check a week spanning a month
  and a year.

## Risks and mitigations

| Risk                                     | Mitigation                                                         |
| ---------------------------------------- | ------------------------------------------------------------------ |
| Migration corrupts existing data         | Migrate on read; keep the newer record; remove legacy keys last.   |
| Lock reduces parallelism                 | Mood data is tiny; correctness wins.                               |
| `Share` output is large                  | Entries are text; export remains user-initiated.                   |
| Theme provider race during hydration     | Settings screen blocks edits until hydrated.                       |
| New deterministic key conflicts with old | Prefixes differ (`mood:` vs `mood-`), migration merges explicitly. |
