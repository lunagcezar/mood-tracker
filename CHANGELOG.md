# Changelog

All notable changes to this project are documented in this file. The format
follows "Keep a Changelog" and the SDD cycle described in `AGENTS.md`:
spec → plan → tests (red) → code (green) → changelog → docs.

## [Unreleased]

### Added

- Spec: `spec/spec-001-data-integrity-and-reliability.md`; versioned `MoodEntry`
  model with `entryDate`, timestamps and `schemaVersion`.
- Deterministic storage keys (`mood:YYYY-MM-DD`), a serialized repository and
  runtime validation; legacy records migrate automatically.
- Corrupt-record isolation and quarantine (`mood-corrupt:...`).
- Confirmed per-entry deletion.
- Spec: `spec/spec-003-data-portability-and-e2e.md`; additive JSON import with
  per-row validation and localized result counts.
- Configurable week start (Monday or Sunday) in Settings.
- Empty-day calendar shortcut: selecting a day without an entry opens a prefilled
  create route for that date, with a disabled state for future days.
- Typed translation keys derived from the English dictionary.
- Accessible labels, roles and states for the FAB, slider, textarea, calendar and
  header links.
- Vitest suite for dates, validation, statistics, storage, settings and import.
- Playwright web E2E for create, calendar delete, export, import and language switch.
- Spec: `spec/spec-002-tooling-docs-and-sdd.md`; Oxfmt, Oxlint, Husky, lint-staged,
  pnpm lockfile, README, AGENTS.md, `docs/`, `spec/` and ADRs.
- CI-ready quality scripts and a documented workflow.

### Changed

- Spec: `spec/spec-004-expo-sdk-58-upgrade.md`; upgraded Expo SDK 54 → 58,
  React Native 0.81 → 0.88, React 19.1 → 19.3 and TypeScript 5.9 → 6.0.
- Migrated static web rendering to `useServerDocumentContext()` so exported HTML
  includes the JavaScript bundles and hydrates.
- Moved splash configuration to the `expo-splash-screen` plugin; removed
  `newArchEnabled`, `android.edgeToEdgeEnabled` and top-level `splash`.
- Removed `baseUrl` from `tsconfig.json` and unused `RefAttributes` from presentational
  components for TypeScript 6 / RN 0.88 strict types.
- Minimum Node version is now 22.13.
- Default mood rating is now 5 (neutral) instead of 1.
- Week averages use an independent window and default to Monday; users can switch
  to Sunday.
- Domain timestamps use `createdAt`/`updatedAt` instead of `created_at`/`updated_at`.
- Type files are `.ts` instead of `.d.ts` because they export application types.
- Prettier was replaced by Oxfmt; Oxlint and Vitest were added.
- The calendar screen is scrollable so selected-day actions are reachable on small
  screens.
- The editor uses an inline full-width save button instead of an absolute FAB.
- Settings screens expose hydration and persistence errors.

### Fixed

- Corrected the `DateString` import/export cycle that blocked `tsc`.
- Eliminated duplicate entries from repeated or concurrent saves.
- Blocked editing before the entry loads, missing edit IDs and non-existent records.
- Surfaced save, update, delete, load and export failures with localized messages.
- Fixed week averages at month/year boundaries.
- Refreshed "today", statistics and the selected calendar day on foreground and at
  local midnight.
- Applied the effective theme and language consistently, including mood colors and
  month names.
- Fixed the stale `disableDatesWithEntry` dependency in the calendar renderer.
- Replaced the nested `setState` month update with a pure `{ year, month }` updater.
- Removed the global storage `clear()` and debug helpers that printed entry content.
- Fixed the numeric settings radio group so week-start values work.
- Fixed inconsistent lateral padding on the home screen by moving padding off
  `SafeAreaView` into the shared screen content wrapper; added a Playwright guard.
- Fixed web dark mode mixing a light navigation shell with dark cards and invisible
  header icons: navigation now uses Expo Router's theme provider, and the system
  color scheme syncs after hydration. Added Playwright theme regression tests.
- Removed deprecated transitive `glob@7`, `inflight` and `rimraf@3` by upgrading
  the Expo/React Native toolchain.
- Added a scoped `@expo/fingerprint>minimatch` override to 11.0.10; `pnpm audit` now
  reports no known vulnerabilities without changing unrelated `minimatch` versions.
