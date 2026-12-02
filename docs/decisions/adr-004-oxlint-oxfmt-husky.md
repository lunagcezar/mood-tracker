# ADR-004: Oxlint, Oxfmt, Husky and lint-staged

- Status: accepted
- Date: 2026-12-01

## Context

The project previously had no lint, typecheck or test scripts, and Prettier was
the only quality tool. The maintainer standardizes on the Ox toolchain and
pre-commit formatting.

## Decision

- **Oxfmt** is the only formatter (`.oxfmtrc.json`), with import sorting and
  package sorting.
- **Oxlint** enforces correctness, type-only imports and no explicit `any`
  (`.oxlintrc.json`). `import/namespace` is disabled because it misreads
  `@rn-primitives/*` re-exports.
- **Vitest** covers pure and storage logic.
- **Husky + lint-staged** run on staged files in the pre-commit hook.
- `pnpm check` is the aggregate quality gate.

## Consequences

- One lockfile (pnpm) and one formatter remove drift.
- Commits stay formatted without a full-repo format on every commit.
- CI must run `pnpm check` (or its parts) because hooks can be bypassed.
- Prettier config and dependencies were removed.
