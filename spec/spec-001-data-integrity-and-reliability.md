---
title: Data Integrity and Reliability Remediation
version: 1.0
date_created: 2026-12-01
last_updated: 2026-12-01
owner: OpenCode
tags:
  - data
  - reliability
  - storage
  - statistics
  - ux
---

# Introduction

A technical audit found several issues that made the app unsafe as a personal
diary: inconsistent dependency locks and a type error, possible duplicate entries,
unsafe edit flows, silent persistence failures, fragile reads, incorrect weekly
averages, and theme/language drift. This spec defines the remediation of those
issues without rewriting the working architecture.

## 1. Purpose & Scope

### Purpose

Make every saved record trustworthy, make failures visible, and make computed
averages correct at calendar boundaries.

### Scope

- Fix the `DateString` import/export error and standardize on pnpm.
- Introduce a versioned `MoodEntry` model with `entryDate` and deterministic keys.
- Enforce one entry per day at the repository boundary, including concurrent saves.
- Make edit loading, missing IDs, not-found records and save errors explicit.
- Isolate corrupt records and migrate legacy records.
- Recompute week averages independently from month/year filters.
- Refresh "today"-derived data on foreground and at midnight.
- Apply the effective theme/language everywhere.
- Add delete and JSON export.
- Add accessibility labels and keyboard-safe layouts for the editor.

### Out of scope

- Cloud sync, accounts, encryption at rest, JSON import, native E2E tests.
- Visual redesign.

## 2. Definitions

- **Entry**: one mood record for one local calendar day.
- **Deterministic key**: `mood:YYYY-MM-DD`; the key and the date cannot diverge.
- **Repository**: `lib/mood-repository.ts`, the only module allowed to construct
  mood keys or read/write mood records.
- **Effective theme/language**: the resolved value after applying the user's
  `system` choice.
- **Week window**: `[weekStart, weekStart + 7 days)`.

## 3. Requirements, Constraints & Guidelines

### Build and dependency integrity

- **REQ-001**: `tsc --noEmit` must pass; no module may import `DateString` from `lib/date`.
- **REQ-002**: pnpm is the only package manager; `package-lock.json` is removed and
  `packageManager` is declared in `package.json`.
- **REQ-003**: `pnpm install --frozen-lockfile` must succeed.

### Data model and uniqueness

- **REQ-004**: `MoodEntry` contains `id`, `entryDate`, `dayRating`, `dayDetails?`,
  `createdAt`, `updatedAt`, `schemaVersion: 1`.
- **REQ-005**: The storage key is `mood:${entryDate}`.
- **REQ-006**: Creating an entry for a day that already has a valid entry throws
  `DuplicateMoodEntryError`.
- **REQ-007**: Concurrent create calls for the same day result in exactly one
  success.
- **REQ-008**: `updateMoodEntry` and `deleteMoodEntry` throw
  `MoodEntryNotFoundError` for missing/invalid IDs.
- **REQ-009**: `entryDate` must be a real calendar date; `dayRating` must be an
  integer from 1 to 10.
- **REQ-010**: `dayDetails` is trimmed, empty becomes `undefined`, and the maximum
  length is 2000 characters.
- **REQ-011**: Legacy `mood-YYYYMMDD-random` records are migrated on read; the most
  recently updated record wins for a duplicated day.

### Error handling

- **REQ-012**: A single corrupt record must not prevent valid records from loading.
- **REQ-013**: A corrupt record overwritten by a new entry is preserved under
  `mood-corrupt:...`.
- **REQ-014**: Save failures keep the form open with the typed values and show a
  localized message.
- **REQ-015**: Navigation back happens only after a successful save.
- **REQ-016**: Loading and error states are distinguished from an empty history.
- **REQ-017**: Debug helpers that print entry content are removed.

### Edit flow

- **REQ-018**: The editor is disabled while an existing entry loads.
- **REQ-019**: An edit route without `entryId` never creates an entry and shows a
  missing-ID message.
- **REQ-020**: An edit route whose ID is absent shows "entry not found" and cannot save.
- **REQ-021**: The form is populated once per loaded entry ID.

### Statistics and time

- **REQ-022**: `computeMoodStatistics` computes year, month and week averages
  independently.
- **REQ-023**: The week window includes days from adjacent months and years.
- **REQ-024**: Week start defaults to Monday and is parameterized.
- **REQ-025**: `useToday` refreshes on app foreground and at the next local midnight.
- **REQ-026**: Calendar month change uses one pure `{ year, month }` updater.
- **REQ-027**: Month names use the effective app language.

### Theme, language and accessibility

- **REQ-028**: Screens use `effectiveColorScheme` and `effectiveLanguage` from the
  settings context.
- **REQ-029**: Translation keys are typed; a missing key is a compile error.
- **REQ-030**: The FAB, slider, textarea, calendar arrows and calendar days expose
  labels, roles and selected/disabled states.
- **REQ-031**: The editor is scrollable and keeps the save action reachable with
  the keyboard open.

### Data control

- **REQ-032**: The user can delete an entry with explicit confirmation.
- **REQ-033**: The user can export all valid entries as versioned JSON.
- **REQ-034**: Export works on web (download) and native (share sheet).
- **REQ-035**: The app documents that storage is local and unencrypted.

## 4. Interfaces & Data Contracts

### Domain types

```ts
export type DateString = string & { readonly __brand: 'DateString' };

export type MoodEntry = {
  id: string;
  entryDate: DateString;
  dayRating: number;
  dayDetails?: string;
  createdAt: string;
  updatedAt: string;
  schemaVersion: 1;
};

export type MoodEntryInput = {
  entryDate: DateString;
  dayRating: number;
  dayDetails?: string;
};
```

### Repository API

```ts
getMoodEntries(): Promise<MoodEntry[]>;
getMoodEntry(id: string): Promise<MoodEntry | null>;
createMoodEntry(input: MoodEntryInput): Promise<MoodEntry>;
updateMoodEntry(id: string, changes: MoodEntryUpdate): Promise<MoodEntry>;
deleteMoodEntry(id: string): Promise<void>;
exportMoodEntries(): Promise<MoodExportPayload>;
```

### Statistics API

```ts
computeMoodStatistics(
  entries: readonly MoodEntry[],
  now?: Date,
  weekStartsOn?: 0 | 1,
): MoodStatistics;
```

### Query keys

```ts
const moodKeys = {
  all: ['mood'],
  entries: ['mood', 'entries'],
  entry: (id: string) => ['mood', 'entry', id],
};
```

## 5. Acceptance Criteria

- **AC-001**: Given `pnpm typecheck`, when it finishes, then it exits 0.
- **AC-002**: Given `pnpm install --frozen-lockfile`, when it finishes, then it exits 0.
- **AC-003**: Given two concurrent `createMoodEntry` calls for `2026-07-24`, when
  both settle, then one fulfills, one rejects with `DuplicateMoodEntryError`, and
  storage contains one `mood:2026-07-24` key.
- **AC-004**: Given an edit route without `entryId`, when it opens, then no write
  occurs and a missing-ID message is shown.
- **AC-005**: Given an edit route with a non-existent ID, when loading finishes,
  then "entry not found" is shown and save is unavailable.
- **AC-006**: Given a storage write failure, when the user saves, then the form
  remains populated and a localized error is shown.
- **AC-007**: Given one corrupt stored record and one valid record, when entries
  load, then only the valid record is returned and a warning is logged once.
- **AC-008**: Given a legacy `mood-20260720-ab12c` record, when entries load, then
  it is returned as `mood:2026-07-20` and the legacy key is removed.
- **AC-009**: Given entries on 2026-12-31 and 2027-01-01 and `now = 2026-12-31`,
  when statistics are computed, then the week average includes both.
- **AC-010**: Given a manual light theme on a dark device, when the editor and
  calendar open, then mood colors follow the light palette.
- **AC-011**: Given an app language different from the system, when the calendar
  opens, then the month name uses the app language.
- **AC-012**: Given a screen reader on the calendar, when a day is focused, then
  its full date and rating are announced.
- **AC-013**: Given an entry, when the user confirms deletion, then it disappears
  from calendar and statistics and settings remain untouched.
- **AC-014**: Given at least one entry, when the user exports, then the JSON has
  `app: 'mood-tracker'`, `schemaVersion: 1` and the entries.

## 6. Test Automation Strategy

- **Unit tests**: dates, validation, statistics, settings parsing.
- **Integration tests**: repository with an in-memory AsyncStorage mock, covering
  uniqueness, concurrency, migration, corruption and export.
- **Type tests**: `tsc --noEmit`.
- **Lint/format**: Oxlint and Oxfmt in `pnpm check`.
- **Manual regression**: the matrix in `docs/testing.md`.

## 7. Rationale & Context

The existing architecture was a reasonable MVP. Rewriting it would add risk
without improving correctness. The highest-value change was to make the storage
boundary authoritative: deterministic keys, serialized writes, runtime validation
and explicit errors. The second was to stop deriving the date from the ID. Once
the data is trustworthy, the UI can safely expose edit, delete and export.

## 8. Dependencies & External Integrations

- **EXT-001**: AsyncStorage — device persistence.
- **EXT-002**: TanStack Query — cache and invalidation.
- **EXT-003**: Expo Router — routes and navigation.
- **EXT-004**: expo-localization — system language detection.
- **EXT-005**: React Native Share / browser download — export delivery.

## 9. Examples & Edge Cases

### Duplicate save

Two rapid taps call `handleSubmit`. The UI disables the FAB, the submission ref
ignores the second call, and the repository queue would still reject a second
create if both reached storage.

### Week at year boundary

`now = 2026-12-31` (Thursday), Monday start → window `2026-12-28` to `2027-01-04`.
The month average only uses December, the year average only 2026, and the week
average uses both.

### Corrupt record

`mood:2026-07-23` contains invalid JSON. Listing skips it and loads the others. If
the user creates an entry for 2026-07-23, the payload is moved to
`mood-corrupt:...` and the new entry is written.

### Timezone

Dates are parsed at local noon, so a DST transition at midnight does not move the
calendar day.

## 10. Validation Criteria

- All acceptance criteria pass.
- `pnpm check` exits 0.
- No `any` in production code.
- No direct AsyncStorage import outside `lib/async-storage.ts`.
- No mood key construction outside `lib/mood-repository.ts`.
- No user-facing string outside `constants/i18n/`.

## 11. Related Specifications / Further Reading

- `spec-002-tooling-docs-and-sdd.md`
- `docs/architecture.md`
- `docs/data-model.md`
- `docs/testing.md`
- `docs/decisions/adr-001-deterministic-daily-storage-key.md`
- `docs/decisions/adr-002-week-starts-monday.md`
