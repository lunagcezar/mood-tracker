# Plan: spec-002-tooling-docs-and-sdd

## Summary

Replace the template README, add an agent guide and a documentation set, adopt the
Ox toolchain with Vitest and Husky, and standardize on pnpm.

## Technical decisions

1. **Package manager** — keep `pnpm-lock.yaml`, delete `package-lock.json`, pin
   `packageManager` and document `--frozen-lockfile`.
2. **Formatting** — Oxfmt with single quotes, trailing commas, 100 columns, sorted
   imports and sorted package JSON. Remove Prettier and its Tailwind plugin.
3. **Linting** — Oxlint correctness rules, type-only imports, no `any`,
   `import/namespace` disabled for `@rn-primitives` false positives.
4. **Tests** — Vitest with a `lib/` coverage focus and an in-memory AsyncStorage
   mock. Config in `vitest.config.mts` to avoid the Vite CJS/ESM warning.
5. **Hooks** — Husky `prepare` script and `.husky/pre-commit` running lint-staged.
6. **Docs** — README as the entry point; `docs/` for deep topics; ADRs for
   irreversible decisions.
7. **Specs** — numbered `spec-NNN-*.md` plus `plan-spec-NNN-*.md`, with Given-When-Then
   acceptance criteria.
8. **Agent guide** — AGENTS.md with boundaries, rules, commands and docs maintenance.

## Order of implementation

1. package.json scripts and dependencies.
2. Oxfmt/Oxlint/Vitest configs.
3. Husky + lint-staged.
4. Quality gate verification.
5. README.
6. AGENTS.md.
7. docs/ and ADRs.
8. spec/ and plans.
9. CHANGELOG.

## Verification

- `pnpm format:check`
- `pnpm lint`
- `pnpm typecheck`
- `pnpm test`
- `pnpm check`
- Manual: stage a file and confirm the pre-commit hook runs.
