# Plan: spec-004-expo-sdk-58-upgrade

1. Install `expo@^58.0.0` with `pnpm exec expo install`.
2. Run `pnpm exec expo install --fix` to align Expo-managed packages.
3. Update dev tooling to TypeScript 6 / React 19.3 types.
4. Migrate `app.json`: remove `newArchEnabled`, `edgeToEdgeEnabled`, top-level
   `splash`; configure the splash plugin.
5. Migrate `app/+html.tsx` to `useServerDocumentContext()` and render head/body nodes.
6. Fix TypeScript 6 `baseUrl` deprecation and RN 0.88 strict ref types.
7. Add the scoped `@expo/fingerprint>minimatch` override and verify `pnpm audit`.
8. Run `pnpm check`, `npx expo-doctor@latest` and `pnpm test:e2e`.
9. Update README, AGENTS, docs, ADR and changelog.
10. Commit the upgrade.

## Verification

- `pnpm why glob inflight rimraf`
- `pnpm audit`
- `pnpm exec expo install --check`
- `npx expo-doctor@latest`
- `pnpm check`
- `pnpm test:e2e`
