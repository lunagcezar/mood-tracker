# ADR-003: Local-only storage, explicit export

- Status: accepted
- Date: 2026-12-01

## Context

Mood notes are sensitive personal reflections. The app has no backend, account or
analytics. Adding cloud sync would create consent, security and deletion work that
is outside this version's scope.

## Decision

- Persist entries and settings only in device AsyncStorage.
- Provide explicit JSON export and per-entry deletion.
- Do not log entry content.
- Do not add analytics or crash reporting that captures user text.

## Consequences

- No account, onboarding friction or server cost.
- Uninstalling the app deletes the history; export is the backup path.
- No cross-device sync.
- Any future cloud feature requires a new spec, privacy review and remote deletion.
