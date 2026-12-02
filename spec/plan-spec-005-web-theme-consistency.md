# Plan: spec-005-web-theme-consistency

1. Replace `ThemeProvider`/`Theme` imports from `@react-navigation/native` with
   `expo-router`.
2. Remove the now-unused `@react-navigation/native` dependency.
3. Keep the system scheme initialized to light, then sync it from `Appearance` in a
   mount effect and stay subscribed.
4. Add `e2e/theme.spec.ts` for system dark, manual light and manual dark.
5. Update AGENTS, docs, ADR and changelog.
6. Run `pnpm check`, `npx expo-doctor@latest` and `pnpm test:e2e`.
