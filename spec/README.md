# Specifications

This directory is the source of truth for planned and completed work.

## Naming

```text
spec/spec-NNN-purpose.md
spec/plan-spec-NNN-purpose.md
```

- `NNN` is sequential (`001`, `002`, ...).
- `purpose` is a short kebab-case phrase.
- Each spec has a matching plan written before implementation.

## Workflow

```text
Spec → Plan → Tasks → Code (test-first) → Verify → Commit
```

1. Copy `TEMPLATE.md` to `spec-NNN-purpose.md`.
2. Write requirements and Given-When-Then acceptance criteria.
3. Write `plan-spec-NNN-purpose.md` with technical decisions, order and verification.
4. Derive small tasks; write failing tests first for data/logic changes.
5. Implement and run `pnpm check`.
6. Update docs and `CHANGELOG.md`.
7. Commit with `type(scope): description` (e.g. `feat(data): implement spec-003`).

## Current specs

| Spec                                                                               | Status      | Scope                                                                                            |
| ---------------------------------------------------------------------------------- | ----------- | ------------------------------------------------------------------------------------------------ |
| [001 — Data integrity and reliability](spec-001-data-integrity-and-reliability.md) | Implemented | Storage model, duplicate protection, edit flow, errors, statistics, delete/export, accessibility |
| [002 — Tooling, docs and SDD](spec-002-tooling-docs-and-sdd.md)                    | Implemented | Oxfmt, Oxlint, Vitest, Husky, pnpm, README, AGENTS.md, docs and specs                            |
| [003 — Data portability and E2E](spec-003-data-portability-and-e2e.md)             | Implemented | JSON import, configurable week start, Playwright web E2E                                         |
| [004 - Expo SDK 58 upgrade](spec-004-expo-sdk-58-upgrade.md)                       | Implemented | Expo 58, RN 0.88, React 19.3, TypeScript 6, dependency cleanup                                   |
| [005 - Web theme consistency](spec-005-web-theme-consistency.md)                   | Implemented | Navigation theme provider, hydration sync, theme E2E                                             |
| [006 - Layout and empty day](spec-006-layout-and-empty-day.md)                     | Implemented | Shared screen padding, empty-day CTA, create date prefill                                        |

## Rules

- Do not invent business rules. Choose a coherent option, document it in an ADR
  when irreversible, and make it testable.
- Acceptance criteria must be verifiable by a command, a test or a clear manual step.
- Update the spec when behavior changes; code follows the spec, not the other way.
