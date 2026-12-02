# ADR-002: Week starts on Monday by default

- Status: accepted
- Date: 2026-12-01
- Updated: 2026-12-01 — week start became a user setting.

## Context

The previous weekly average reused the month filter, so days from the previous
month/year were dropped. The app also never defined which day starts a week.

## Decision

- The week window is `[weekStart, weekStart + 7 days)`.
- The default is **Monday** (ISO-8601).
- The user can switch to **Sunday** in Settings (`weekStartsOn: 0`).
- `computeMoodStatistics` accepts `weekStartsOn` (`0 | 1`) and stays pure/testable.

## Consequences

- Weekly averages include every day in the window, regardless of month or year.
- The rule is explicit, configurable and tested.
- Stored settings include `weekStartsOn`; older settings without it migrate to
  Monday through `parseSettings`.
- Changing the setting changes the week average immediately; historical notes are
  not modified.
