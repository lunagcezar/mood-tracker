# Development

## 1. Prerequisites

- Node.js 22.13 or newer (tested with Node 26).
- pnpm 12 (`packageManager` is pinned in `package.json`).
- Expo Go or a platform simulator for native testing.

The project uses pnpm exclusively. `package-lock.json` was removed; `pnpm-lock.yaml`
is the single lockfile. `pnpm-workspace.yaml` sets `nodeLinker: hoisted`, which
keeps Expo/Metro resolution predictable (native modules must be visible from the
project root). The old `.npmrc` was removed because pnpm 12 reads linker settings
from `pnpm-workspace.yaml` and npm tools warned about the pnpm-only keys.

## 2. Install

```bash
corepack enable
pnpm install --frozen-lockfile
```

## 3. Run

```bash
pnpm dev        # Expo with cleared cache
pnpm start      # Expo normally
pnpm android
pnpm ios
pnpm web
```

## 4. Quality gates

```bash
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
```

Or all at once:

```bash
pnpm check
```

| Tool        | Config                 | Purpose                                      |
| ----------- | ---------------------- | -------------------------------------------- |
| Oxfmt       | `.oxfmtrc.json`        | Formatting, import sorting, package sorting. |
| Oxlint      | `.oxlintrc.json`       | Correctness rules, type imports, no `any`.   |
| Vitest      | `vitest.config.mts`    | Unit/integration tests for `lib/`.           |
| Playwright  | `playwright.config.ts` | Web E2E against the static export.           |
| Husky       | `.husky/pre-commit`    | Runs lint-staged on commit.                  |
| lint-staged | `package.json`         | Lints/formats only staged files.             |

### Oxfmt

Oxfmt is the only formatter. Prettier and `prettier-plugin-tailwindcss` were
removed. To format:

```bash
pnpm format
```

### Oxlint

Notable rules:

- `typescript/no-explicit-any` — use `unknown` plus narrowing or proper types.
- `typescript/consistent-type-imports` — type-only imports must use `import type`.
- `import/namespace` is disabled because `@rn-primitives/*` re-exports are not
  statically visible to the linter in this setup.
- `react-hooks/exhaustive-deps` is a warning.

### Git hooks

`pnpm install` runs `husky` via the `prepare` script. The pre-commit hook runs:

```text
pnpm exec lint-staged
```

Staged TypeScript/JavaScript files are linted and formatted; JSON/Markdown/CSS/YAML
are formatted. Hooks can be skipped with `git commit --no-verify`, but CI must
still pass.

## 5. Testing

```bash
pnpm test
pnpm test:watch
pnpm test:coverage
pnpm test:e2e
```

Tests live next to the modules in `lib/__tests__/`. The AsyncStorage native module
is replaced with an in-memory implementation in repository tests.

The Playwright suite builds the static web app and tests real flows in Chromium.
Install the browser once:

```bash
pnpm exec playwright install chromium
```

`pnpm test:e2e` starts `expo export` and `serve` automatically. The E2E suite is
separate from `pnpm check` because it needs a browser and a production build.

See [`testing.md`](testing.md) for the regression matrix.

## 6. Adding or upgrading a dependency

```bash
pnpm add <package>
pnpm add -D <package>
```

Expo-managed packages must use the SDK-aligned versions:

```bash
pnpm exec expo install <package>
pnpm exec expo install --fix
npx expo-doctor@latest
```

Do not force majors that Expo pins (for example Tailwind 4 with NativeWind 4,
AsyncStorage 3, or React 19.3.1 while SDK 58 expects 19.3.0). Update patch/minor
versions only when `expo install --check` stays clean.

Commit the updated `pnpm-lock.yaml`. Do not introduce a second lockfile.

## 7. CI suggestion

A minimal GitHub Actions workflow:

```yaml
name: ci
on: [push, pull_request]
jobs:
  quality:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v4
        with:
          version: 12
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: pnpm
      - run: pnpm install --frozen-lockfile
      - run: pnpm format:check
      - run: pnpm lint
      - run: pnpm typecheck
      - run: pnpm test
      # Optional in CI: install Chromium and run the web E2E suite.
      # - run: pnpm exec playwright install --with-deps chromium
      # - run: pnpm test:e2e
```

## 8. Troubleshooting

### Metro cache issues

```bash
pnpm dev
```

`pnpm dev` already uses `expo start -c`.

### Native module mismatch

```bash
pnpm install
npx expo-doctor
```

`@react-navigation/native` is excluded from Expo's version check in
`package.json` (`expo.install.exclude`). Expo Router currently installs 7.5.x
itself; pinning the direct dependency to 7.1.8 created duplicate native modules,
so the app follows Expo Router's version and documents the exception.

### TypeScript cannot find a path

Paths are configured in `tsconfig.json`:

```json
"paths": { "@/*": ["*"] }
```

Vitest mirrors this in `vitest.config.mts` with an alias to the repository root.

### Oxlint reports `import(namespace)` for `@rn-primitives`

The rule is intentionally disabled. It does not understand those package
re-exports and produces false positives.

### `pnpm audit` and the `minimatch` override

`@expo/fingerprint@0.22.0` declares `minimatch@^10.2.6`, which has two moderate
advisories. `pnpm-workspace.yaml` applies a **scoped** override:

```yaml
overrides:
  '@expo/fingerprint>minimatch': 11.0.10
```

Never replace this with a global `minimatch` override: `serve-handler` legitimately
uses `minimatch@3` and a global force would break unrelated packages. After changing
the override run `pnpm audit`, `npx expo-doctor@latest`, `pnpm build:web` and
`pnpm test:e2e` to confirm fingerprint/export still work.
