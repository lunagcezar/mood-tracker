# Requirements

Status: implemented unless marked otherwise. Last updated: 2026-12-01.

## 1. Product goal

A private, offline mood diary that makes a daily check-in faster than opening a
notes app, while keeping the history trustworthy and portable.

## 2. Personas

- **Diary user** — records one mood per day and reviews patterns over time.
- **Privacy-conscious user** — wants no account, no server and a way to export data.
- **Maintainer/agent** — changes the app safely using the repository rules and specs.

## 3. Functional requirements

### Entries

| ID     | Requirement                                                                |
| ------ | -------------------------------------------------------------------------- |
| FR-001 | The user can create one entry per local calendar day.                      |
| FR-002 | An entry has a rating from 1 to 10 and optional details.                   |
| FR-003 | Future dates cannot receive entries.                                       |
| FR-004 | The date picker disables future dates and days that already have an entry. |
| FR-005 | The user can edit an existing entry without changing its date.             |
| FR-006 | The user can delete an entry after an explicit confirmation.               |
| FR-007 | A missing or invalid edit route never creates a new entry.                 |
| FR-008 | Repeated taps on save produce at most one entry and one navigation.        |

### Calendar and statistics

| ID     | Requirement                                                                                                    |
| ------ | -------------------------------------------------------------------------------------------------------------- |
| FR-009 | The calendar shows the current month with ratings for days that have entries.                                  |
| FR-010 | Selecting a day shows its details and edit/delete actions.                                                     |
| FR-011 | The home screen shows year, month and week averages.                                                           |
| FR-012 | Averages are computed independently and include the full week window, even across month/year boundaries.       |
| FR-013 | "Today", statistics and the selected day refresh when the app returns to the foreground and at local midnight. |

### Data control

| ID     | Requirement                                                                      |
| ------ | -------------------------------------------------------------------------------- |
| FR-014 | The user can export the full history as a JSON document.                         |
| FR-015 | Export works on native (share sheet) and web (download).                         |
| FR-016 | Corrupted records do not prevent other entries from loading.                     |
| FR-017 | Legacy records are migrated without user action.                                 |
| FR-022 | The user can import a previous JSON export; existing days are never overwritten. |
| FR-023 | Invalid import files show a localized error and write nothing.                   |

### Settings

| ID     | Requirement                                                                                       |
| ------ | ------------------------------------------------------------------------------------------------- |
| FR-018 | The user can choose light, dark or system theme.                                                  |
| FR-019 | The user can choose English, Portuguese (Brazil) or system language.                              |
| FR-020 | Settings survive restarts and are validated on read.                                              |
| FR-021 | Settings are not editable before hydration finishes.                                              |
| FR-024 | The user can choose Monday or Sunday as the first day of the week.                                |
| FR-025 | Selecting an empty non-future calendar day offers an "Add entry" action prefilled with that date. |
| FR-026 | Future empty days do not show the empty-day action.                                               |

## 4. Non-functional requirements

| ID      | Requirement                                                                          |
| ------- | ------------------------------------------------------------------------------------ |
| NFR-001 | TypeScript `strict` passes with `pnpm typecheck`.                                    |
| NFR-002 | `pnpm lint` reports no errors.                                                       |
| NFR-003 | `pnpm format:check` passes.                                                          |
| NFR-004 | `pnpm test` passes.                                                                  |
| NFR-005 | No user content is written to production logs.                                       |
| NFR-006 | All user-facing strings come from the typed dictionaries.                            |
| NFR-007 | All screens respect the effective theme and language.                                |
| NFR-008 | Core controls expose accessible labels, roles and states.                            |
| NFR-009 | The editor remains usable on small screens with the keyboard open.                   |
| NFR-010 | Storage failures leave typed input intact and show a localized error.                |
| NFR-011 | `pnpm test:e2e` covers create, delete, export, import and language switching on web. |

## 5. Business rules and decisions

1. **One entry per day.** Enforced by deterministic key `mood:YYYY-MM-DD` and a
   serialized create operation.
2. **Default rating is 5 (neutral).** Starting at 1 risked saving the worst mood
   by accident. The user can still keep 5 intentionally.
3. **Week starts on Monday by default (ISO-8601), configurable to Sunday.** Documented
   in ADR-002.
4. **No cloud sync.** Local-only is the product promise for this version.
5. **Import is additive.** Existing days always win, so restoring a backup cannot
   destroy newer local notes. Invalid rows are skipped and reported.
6. **Date is a first-class field.** `entryDate` is persisted; the ID is not the
   source of truth for the date.

## 6. Out of scope for this version

- Accounts, cloud sync, push notifications and analytics.
- Encryption at rest or biometric app lock.
- Clinical insights, diagnosis or therapeutic recommendations.
- JSON import and merge conflict resolution.
- Native UI E2E automation.

## 7. Acceptance criteria

- Given a day with no entry, when the user saves twice quickly, then exactly one
  entry exists and navigation happens once.
- Given an edit route without `entryId`, when the screen opens, then no entry is
  created and a clear message is shown.
- Given an entry ID that does not exist, when the screen opens, then "entry not
  found" is shown and saving is impossible.
- Given a storage write failure, when the user saves, then the form keeps its
  content and a localized error is displayed.
- Given one corrupt stored record, when the calendar loads, then all valid
  entries still appear.
- Given a week crossing 31 December and 1 January, when averages are computed,
  then both days are included in the week average.
- Given a manual light theme on a dark device, when any screen opens, then mood
  colors and navigation match the light theme.
- Given an unsupported language, when the app starts, then it falls back to English.
- Given a screen reader on the calendar, when a day is focused, then its full date
  and rating are announced.
