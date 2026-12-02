# ADR-005: Expo SDK 58 / React Native 0.88 upgrade

- Status: accepted
- Date: 2026-12-01

## Context

The project was on Expo SDK 54 / React Native 0.81. `pnpm` reported deprecated
transitive packages (`glob@7`, `inflight`, `rimraf@3`) coming from the React Native
toolchain. Those cannot be removed by updating direct dependencies while staying on
SDK 54.

Expo SDK 58 ships React Native 0.88, React 19.3 and TypeScript 6-compatible
typings. It also changes the web static-rendering contract and the app config
schema.

## Decision

Upgrade the whole app to Expo SDK 58 with the official flow:

```bash
pnpm exec expo install expo@^58.0.0 --fix
pnpm exec expo install --fix
npx expo-doctor@latest
```

Keep majors that Expo SDK 58 intentionally pins (Tailwind 3, AsyncStorage 2,
Reanimated 4.7, TypeScript 6) instead of forcing the newest npm version.

## Consequences

- Deprecated `glob@7`, `inflight` and `rimraf@3` are gone; only `glob@14` (from
  `rimraf@6`) remains.
- `app/+html.tsx` must render `headNodes` and `bodyNodes` from
  `useServerDocumentContext()`, or static exports have no JavaScript and never
  hydrate.
- `newArchEnabled`, `android.edgeToEdgeEnabled` and top-level `splash` are no longer
  valid app-config fields; the splash config moved to the `expo-splash-screen` plugin.
- TypeScript 6 deprecates `baseUrl`; path aliases use relative `paths` entries.
- React Native 0.88's strict TypeScript API requires instance ref types; unused
  `RefAttributes` were removed from presentational components.
- Node 22.13 is the minimum.
- `@expo/fingerprint` still declares `minimatch@^10.2.6`, which is affected by two
  moderate advisories. A **scoped override** in `pnpm-workspace.yaml`
  (`@expo/fingerprint>minimatch: 11.0.10`) resolves both without touching unrelated
  `minimatch` versions. `pnpm audit` is clean and Expo Doctor/export/E2E still pass.
