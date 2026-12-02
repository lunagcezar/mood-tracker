---
title: Tooling, Documentation and Spec-Driven Development
version: 1.0
date_created: 2026-12-01
last_updated: 2026-12-01
owner: OpenCode
tags:
  - tooling
  - docs
  - process
---

# Introduction

The project had no lint, typecheck or test scripts, a template README, no agent
guidelines and two conflicting lockfiles. This spec establishes a reproducible
toolchain, real project documentation and a spec-driven workflow.

## 1. Purpose & Scope

### Purpose

Make the project verifiable by automation and understandable by a new contributor
or agent without reading every file.

### Scope

- Oxfmt, Oxlint, Vitest, Husky and lint-staged.
- pnpm as the single package manager.
- README, AGENTS.md, `docs/` and `spec/`.
- Quality scripts and a documented CI suggestion.
- Changelog and ADRs.

### Out of scope

- GitHub Actions workflow file creation (documented as a snippet).
- Release automation and EAS configuration.
- Native E2E infrastructure.

## 2. Definitions

- **SDD**: Spec-Driven Development — spec, plan, tasks, code, verify, commit.
- **Quality gate**: `pnpm check` (format, lint, typecheck, tests).
- **ADR**: Architecture Decision Record.

## 3. Requirements

- **REQ-001**: `package.json` exposes `typecheck`, `lint`, `lint:fix`, `format`,
  `format:check`, `test`, `test:watch`, `test:coverage` and `check`.
- **REQ-002**: Oxfmt is configured in `.oxfmtrc.json` and replaces Prettier.
- **REQ-003**: Oxlint is configured in `.oxlintrc.json` with correctness rules,
  type-only imports and no explicit `any`.
- **REQ-004**: pnpm is pinned via `packageManager`; only `pnpm-lock.yaml` is committed.
- **REQ-005**: Husky runs lint-staged on pre-commit.
- **REQ-006**: `README.md` describes the real app, not the template.
- **REQ-007**: `AGENTS.md` documents architecture, conventions, commands and the SDD
  workflow.
- **REQ-008**: `docs/` covers requirements, architecture, data model, development,
  testing, privacy, i18n/theme, accessibility and ADRs.
- **REQ-009**: `spec/` contains a numbered spec and plan for each unit of work.
- **REQ-010**: User-facing strings remain in the typed dictionaries.

## 4. Interfaces

### Scripts

```json
{
  "typecheck": "tsc --noEmit",
  "lint": "oxlint .",
  "format": "oxfmt --write .",
  "format:check": "oxfmt --check .",
  "test": "vitest run",
  "check": "pnpm format:check && pnpm lint && pnpm typecheck && pnpm test"
}
```

### Pre-commit

```text
pnpm exec lint-staged
```

## 5. Acceptance Criteria

- **AC-001**: Given a clean checkout, when `pnpm install --frozen-lockfile` runs,
  then it succeeds.
- **AC-002**: Given `pnpm check`, when it runs, then all four gates pass.
- **AC-003**: Given a staged TypeScript file with a formatting issue, when the user
  commits, then lint-staged formats it.
- **AC-004**: Given the README, when a new contributor reads it, then they can
  install, run, test and find the data/privacy rules.
- **AC-005**: Given `AGENTS.md`, when an agent starts work, then it knows the
  architecture boundaries, quality commands and documentation obligations.
- **AC-006**: Given `docs/`, when a behavior changes, then the relevant document has
  a clear place to be updated.
- **AC-007**: Given a new feature request, when work starts, then a spec and plan
  exist in `spec/` before implementation.

## 6. Test Automation Strategy

- The tooling itself is verified by running the gates.
- Documentation correctness is verified by review against the code and the
  acceptance criteria in the specs.
- The pre-commit hook is verified by staging a file and committing.

## 7. Rationale

Tools that are not wired into scripts are not used. Documentation that describes
a template is worse than no documentation because it hides real behavior. The
chosen toolchain (Oxlint/Oxfmt/Vitest/Husky) is fast, works on Windows, and matches
the maintainer's other repositories.

## 8. Dependencies

- pnpm 12
- Node 20+
- Oxlint 1.x, Oxfmt 0.x, Vitest 5.x, Husky 9.x, lint-staged 17.x

## 9. Related Specifications

- `spec-001-data-integrity-and-reliability.md`
- `docs/development.md`
- `docs/testing.md`
- `AGENTS.md`
