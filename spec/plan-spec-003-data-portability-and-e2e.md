# Plan: spec-003-data-portability-and-e2e

## Technical decisions

1. **Import parser** — `parseMoodExport` validates the root `app`, `schemaVersion`
   and `entries` array; `InvalidMoodImportError` carries the reason.
2. **Additive merge** — inside the repository lock, read current entries, build a
   date set, write only dates that do not exist. Existing data always wins.
3. **Per-row validation** — reuse `parseStoredEntry` for imported entries; count
   invalid rows instead of rejecting the file.
4. **Document picker** — `expo-document-picker` selects the file; web uses
   `asset.file.text()`, native uses `expo-file-system`'s `File`.
5. **Cache refresh** — import invalidates `moodKeys.all`.
6. **Week setting** — add `weekStartsOn` to `Settings`, `parseSettings`,
   `SettingsContext`, `SettingsRadioGroup` (now supports numeric values) and
   `useMoodStatistics`.
7. **E2E** — Playwright builds and serves the static web export; tests run against
   Chromium and use accessibility names.
8. **Calendar layout fix** — the E2E delete flow exposed that the calendar screen
   did not scroll, so the details card could be clipped. The screen is now
   scrollable.
9. **Docs/process** — AGENTS gains commit permission and changelog rules;
   CHANGELOG follows the reference format with spec references.

## Order of implementation

1. Import types and repository functions.
2. Import tests.
3. Import UI and i18n.
4. Week setting type, validation, context, UI and statistics.
5. Playwright config, scripts and flows.
6. Fix layout issues exposed by E2E.
7. Update AGENTS, CHANGELOG, docs and specs.
8. Run `pnpm check`, `npx expo-doctor`, `pnpm test:e2e`.
9. Commit in logical units.

## Verification

- `pnpm check`
- `npx expo-doctor`
- `pnpm test:e2e`
- Manual: import valid/invalid file, switch week start, verify average window.
