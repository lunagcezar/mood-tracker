# Architecture

## 1. Overview

Mood Tracker is a single-package Expo application with a layered structure:

```text
┌─────────────────────────────────────────────────────────────┐
│ app/          Expo Router routes (composition + screen opts)│
├─────────────────────────────────────────────────────────────┤
│ components/   Presentational and feature components         │
├─────────────────────────────────────────────────────────────┤
│ hooks/        Screen state, validation orchestration, query │
├─────────────────────────────────────────────────────────────┤
│ lib/          Pure domain logic, storage repository         │
├─────────────────────────────────────────────────────────────┤
│ AsyncStorage  Device persistence                            │
└─────────────────────────────────────────────────────────────┘
```

Rules:

- Routes do not contain business rules.
- Hooks coordinate state; they do not know storage keys.
- `lib/mood-repository.ts` is the only module allowed to construct mood storage
  keys or read/write mood records.
- `lib/async-storage.ts` is a thin typed wrapper; it contains no mood semantics.
- Pure modules (`date`, `statistics`, `mood-validation`, `settings-validation`)
  are independent of React and React Native.

## 2. Directory map

```text
app/
  _layout.tsx              Providers, navigation theme, header actions
  (main)/index.tsx         Statistics dashboard
  (main)/create.tsx        Create route
  (main)/edit.tsx          Edit route
  calendar/index.tsx       Calendar + selected-day details
  settings/index.tsx       Theme, language, export, privacy notice
  +not-found.tsx           Localized fallback
components/ui/core/        Generic UI primitives
components/ui/shared/      Mood editor, calendar, details card, empty-day card
components/ui/features/    Settings rows and radio group
contexts/settings.tsx      Settings hydration and effective theme/language
hooks/                     Feature state and TanStack Query wrappers
lib/
  async-storage.ts         Typed AsyncStorage wrapper
  mood-repository.ts       CRUD, locking, validation, migration, export
  mood-validation.ts       Form-level rules (rating, date, details)
  date.ts                  Local date math and formatting
  statistics.ts            Year/month/week averages
  settings-validation.ts   Persisted settings parsing
  settings.ts              Labels, system language, persistence
  theme.ts                 Navigation and shadcn-style tokens
constants/                 Mood scale, i18n, query client, settings options
types/                     Domain contracts
```

## 3. Key flows

### Create an entry

```text
MoodEditor
  → useMoodEditor
    → useMoodValidation (date not future, not duplicate; rating valid)
    → useSubmission
      → useCreateMoodEntry (TanStack mutation)
        → createMoodEntry (repository, serialized)
          → AsyncStorage.setItem("mood:YYYY-MM-DD", entry)
        → invalidate ["mood"] queries
      → router.back() only after success
```

### Edit an entry

```text
/edit?entryId=mood:YYYY-MM-DD
  → useMoodEditor
    → useEntryLoader (query; no manual refetch loop)
    → populate form once when the entry arrives
    → disable save while loading or when not found
    → updateMoodEntry verifies the record exists before writing
```

### Calendar and statistics

```text
useMoodEntries (one query key: ["mood", "entries"])
  ├─ useCalendarIndex → map entryDate → entry
  └─ useMoodStatistics → computeMoodStatistics(entries, today, weekStartsOn)
```

Both use `useToday()`, which refreshes on app foreground and schedules a single
timer for the next local midnight. The calendar screen scrolls as one page so the
selected-day card and its actions remain reachable.

### Export and import

```text
Settings
  ├─ Export → exportMoodEntries() → JSON file/share sheet
  └─ Import → DocumentPicker → parseMoodExport()
       → importMoodEntries() (repository lock, additive merge)
       → invalidate ["mood"] queries
```

Import never overwrites an existing day. Invalid rows are counted and skipped.

## 4. Error handling

| Failure                        | Behavior                                                             |
| ------------------------------ | -------------------------------------------------------------------- |
| Storage read fails for one key | That record is skipped; others load; warning logged once.            |
| Record JSON/schema is invalid  | Skipped; quarantined as `mood-corrupt:...` if that day is rewritten. |
| Create for an existing day     | `DuplicateMoodEntryError`; localized inline message.                 |
| Update/delete missing record   | `MoodEntryNotFoundError`; inline error.                              |
| Save fails                     | Form stays open, typed text preserved, retry available.              |
| Entry load fails in edit       | Error view with retry; saving impossible.                            |
| Settings read fails            | Defaults used, settings screen warns, hydration completes.           |
| Export fails                   | Inline localized error; no crash.                                    |

Errors are never represented as an empty list. Screens distinguish loading,
empty and error states.

## 5. Concurrency and integrity

- JavaScript is single-threaded, but `await` interleaves operations. The
  repository keeps a module-level promise queue (`withLock`) around every mood
  operation, so two creates for the same day cannot both pass the existence check.
- The UI also disables the save action while pending; that is a UX guard, not the
  integrity guarantee.
- Keys are deterministic, so the data model itself prevents duplicate days even
  after a restart.

## 6. Time handling

- Dates are local calendar days (`YYYY-MM-DD`), not UTC instants.
- `parseDateString` constructs dates at local noon to avoid DST shifts.
- Comparisons for "future", duplicates and week windows are string comparisons or
  explicit local boundaries.
- `useToday` updates on foreground and at the next local midnight.
- Week start is Monday (ISO-8601) for statistics. See ADR-002.

## 7. State management

- **Server/persisted state**: TanStack Query (`["mood", ...]`). Mutations invalidate
  the whole mood namespace.
- **Form state**: local `useState` in `useMoodForm`.
- **Settings**: React context with explicit hydration flag.
- **Navigation**: Expo Router; no global navigation store.

## 8. Theming and localization

- NativeWind applies the effective color scheme class; the settings provider sets
  it from the persisted choice or the system.
- Screens read `effectiveColorScheme` and `effectiveLanguage` from context instead
  of calling `useColorScheme` directly, avoiding drift between navigation colors,
  mood colors and NativeWind.
- Translation keys are a union generated from the English dictionary.

## 9. Extensibility

To add a feature:

1. Write or update a spec in `spec/`.
2. Add pure rules to `lib/` with tests.
3. Add repository operations only if persistence changes.
4. Add a hook for orchestration.
5. Keep components presentational; add a route only for a new screen.

Avoid:

- importing AsyncStorage outside `lib/async-storage.ts`;
- constructing mood keys outside `lib/mood-repository.ts`;
- adding a second cache layer over TanStack Query;
- adding user-facing strings outside `constants/i18n/`.
