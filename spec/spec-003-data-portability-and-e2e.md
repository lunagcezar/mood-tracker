---
title: Data Portability, Configurable Week and Web E2E
version: 1.0
date_created: 2026-12-01
last_updated: 2026-12-01
owner: OpenCode
tags:
  - data
  - settings
  - testing
---

# Introduction

The first remediation made entries trustworthy and documented the product. Three
limitations remained: export had no matching import, the week start was fixed to
Monday, and UI behavior had no automated coverage. This spec closes those gaps and
adds the project conventions requested after the audit.

## 1. Purpose & Scope

### Purpose

- Let users restore a backup without risking newer data.
- Let users choose the first day of the week.
- Automate the main web user flows.
- Make commit and changelog conventions explicit for agents.

### Scope

- JSON import with an additive merge policy.
- `weekStartsOn` setting, persistence and statistics wiring.
- Playwright web E2E for create, delete, export, import and language.
- AGENTS commit permission and changelog guideline.
- Documentation and changelog updates.

### Out of scope

- Replace/overwrite import mode and conflict UI.
- Native component tests.
- Encryption at rest and app lock.
- Cloud sync.

## 2. Definitions

- **Additive import**: new days are written; existing days are left untouched.
- **Week start**: first local day of the statistics week (`0` Sunday, `1` Monday).
- **E2E**: Playwright test against the static web export.

## 3. Requirements

- **REQ-001**: `importMoodEntries` accepts a JSON string exported by this app.
- **REQ-002**: Import rejects non-Mood-Tracker files and unsupported schema versions
  with `InvalidMoodImportError`.
- **REQ-003**: Import validates each entry and skips invalid rows with a count.
- **REQ-004**: Import never overwrites or deletes an existing day.
- **REQ-005**: The settings screen exposes Import data, shows the result counts and
  a localized error for invalid files.
- **REQ-006**: Import invalidates the mood query cache.
- **REQ-007**: `Settings.weekStartsOn` is persisted, validated and defaults to Monday.
- **REQ-008**: The settings screen exposes Monday/Sunday selection.
- **REQ-009**: Statistics use `settings.weekStartsOn`.
- **REQ-010**: Playwright covers create, calendar delete, export, import and
  language switching against the web build.
- **REQ-011**: `AGENTS.md` states that agents may create commits and when.
- **REQ-012**: `CHANGELOG.md` follows the reference format: `[Unreleased]` or
  `[version] — date`, categories, spec references.

## 4. Interfaces

```ts
type MoodImportResult = {
  imported: number;
  skippedExisting: number;
  skippedInvalid: number;
};

importMoodEntries(raw: string): Promise<MoodImportResult>;

type WeekStart = 0 | 1;
type Settings = {
  colorScheme: ColorScheme;
  language: Language;
  weekStartsOn: WeekStart;
};
```

## 5. Acceptance Criteria

- **AC-001**: Given a valid export and an empty store, when imported, then all valid
  entries are written and the result reports `imported`.
- **AC-002**: Given an existing day with a newer note, when an older export is
  imported, then the existing note is unchanged and `skippedExisting` increases.
- **AC-003**: Given a file with one invalid row, when imported, then valid rows are
  written and `skippedInvalid` is 1.
- **AC-004**: Given a non-Mood-Tracker JSON, when imported, then the UI shows the
  invalid-file error and no entry is written.
- **AC-005**: Given Monday is selected, when statistics are computed, then the week
  starts Monday; selecting Sunday changes the window.
- **AC-006**: Given `pnpm test:e2e`, when it completes, then 4 Playwright flows pass.
- **AC-007**: Given `AGENTS.md`, when an agent reads it, then commit permission and
  changelog rules are explicit.

## 6. Test Strategy

- Vitest: import parsing, additive behavior, invalid rows, week setting parsing,
  statistics with both week starts.
- Playwright: real web flows described in AC-006.
- `pnpm check` and `npx expo-doctor`.

## 7. Rationale

Additive import is the only merge policy that cannot destroy data without a
conflict UI. A configurable week start removes a locale assumption. Playwright
gives real coverage of the storage, navigation and export/import paths that unit
tests cannot exercise.

## 8. Related

- `spec-001-data-integrity-and-reliability.md`
- `spec-002-tooling-docs-and-sdd.md`
- `docs/data-model.md`
- `docs/testing.md`
- `docs/decisions/adr-002-week-starts-monday.md`
