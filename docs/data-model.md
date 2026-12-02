# Data Model

## 1. Entity

```ts
type DateString = string & { readonly __brand: 'DateString' };

type MoodEntry = {
  id: string; // "mood:YYYY-MM-DD"
  entryDate: DateString; // local calendar day
  dayRating: number; // integer 1..10
  dayDetails?: string; // optional, trimmed, max 2000 chars
  createdAt: string; // ISO-8601
  updatedAt: string; // ISO-8601
  schemaVersion: 1;
};
```

Rules:

- `entryDate` is the source of truth for the day.
- `id` is derived from `entryDate` and must equal `mood:${entryDate}`.
- `dayRating` must be an integer from 1 to 10.
- `dayDetails` is trimmed; empty strings become `undefined`.
- `updatedAt` changes on every write; `createdAt` never changes.
- `schemaVersion` is persisted for future migrations.

## 2. Storage layout

| Key                    | Value                           |
| ---------------------- | ------------------------------- |
| `mood:YYYY-MM-DD`      | `MoodEntry` JSON                |
| `mood-YYYYMMDD-random` | Legacy entry (migrated on read) |
| `mood-corrupt:...`     | Preserved unreadable payload    |
| `settings`             | `{ colorScheme, language }`     |

`mood:` and `mood-` are different prefixes on purpose: current records are
enumerated with `mood:`, while legacy records are matched by the legacy regex.

## 3. Uniqueness guarantee

Uniqueness is structural: one day maps to exactly one key. On top of that:

1. `createMoodEntry` reads the key and throws `DuplicateMoodEntryError` if a valid
   record already exists.
2. All repository operations run through a promise queue, so two concurrent creates
   cannot both observe "missing" and write.
3. The UI disables the save button while pending to avoid confusing feedback.

The screen-level duplicate check is only a UX improvement; the repository is the
authority.

## 4. Runtime validation

`parseStoredEntry` validates:

- `entryDate` is a real `YYYY-MM-DD` date (no 2026-02-30);
- `id` matches the key and the date;
- `dayRating` is an integer 1..10;
- `dayDetails` is a string when present;
- `createdAt` and `updatedAt` are strings;
- `schemaVersion` is `1`.

Invalid records are skipped. If a new entry is created for the same day as an
invalid record, the invalid payload is moved to `mood-corrupt:...` before writing,
so no data is silently destroyed.

## 5. Legacy migration

Legacy shape:

```json
{
  "id": "mood-20260724-ab12c",
  "dayRating": 8,
  "dayDetails": "text",
  "created_at": "2026-07-24T10:00:00.000Z",
  "updated_at": "2026-07-24T10:00:00.000Z"
}
```

On the first list/read:

1. Every key matching `^mood-\d{8}-[a-z0-9]+$` is parsed.
2. The date is extracted from the key (fallback: the legacy `id`).
3. If several records map to the same day, the one with the latest `updated_at`
   wins.
4. New records are written to `mood:YYYY-MM-DD` with `schemaVersion: 1`.
5. Legacy keys are removed only after the new records are written.
6. Unreadable legacy records stay in place and are reported once.

Migration is idempotent.

## 6. Statistics

Given `now` and entries:

- **Year average** — entries with `entryDate` in `now.getFullYear()`.
- **Month average** — entries in the current year and month.
- **Week average** — entries where `weekStart <= entryDate < weekEndExclusive`.
  This window is independent of the year/month filters.

Week start defaults to Monday (`weekStartsOn = 1`) and can be switched to Sunday
in Settings (`weekStartsOn = 0`). The helper is pure and uses the setting. See
ADR-002.

Averages return `null` when there are no entries in the window; the UI shows `-`.

## 7. Export format

```json
{
  "app": "mood-tracker",
  "schemaVersion": 1,
  "exportedAt": "2026-12-01T12:00:00.000Z",
  "entries": []
}
```

Export includes only valid entries. Import accepts this payload when `app` is
`mood-tracker` and `schemaVersion` is `1`.

### Import policy

- **Additive only.** An existing entry for a day always wins; import never
  overwrites or deletes local data.
- Entries are validated individually. Invalid rows are counted and skipped.
- The root shape is strict; a non-Mood-Tracker file is rejected with
  `InvalidMoodImportError`.
- Duplicate days inside the same file: the first valid occurrence is kept.
- Import invalidates the TanStack Query cache so calendar and statistics refresh.

A future "replace existing" mode needs an explicit confirmation and a conflict
policy; it is intentionally not implemented.

## 8. Migration policy for future schema changes

1. Bump `MOOD_SCHEMA_VERSION`.
2. Add a parser branch for the previous version inside `parseStoredEntry`.
3. Convert to the current shape and persist it during the read migration.
4. Add a test with a stored fixture of the old shape.
5. Document the change in `CHANGELOG.md` and this file.
