# ADR-006: Web theme consistency with Expo Router 58

- Status: accepted
- Date: 2026-12-01

## Context

On the web build, dark mode mixed two themes: the cards and body used the dark
CSS variables, while the navigation header stayed white. Header icons use
`text-foreground`, which became near-white in dark mode, so they disappeared.

Two independent causes:

1. `ThemeProvider` was imported from `@react-navigation/native`. Expo Router 58
   vendors its own navigation core, so this was a second theme context.
2. The system scheme was read only in a `useState` initializer. During static
   rendering there is no `matchMedia`, so the header state stayed light after
   hydration even though NativeWind had applied `.dark`.

## Decision

- Import `ThemeProvider`, `Theme`, `DefaultTheme` and `DarkTheme` from
  `expo-router`.
- Remove the standalone `@react-navigation/native` dependency.
- Start the system scheme as light to match the exported HTML, then sync it from
  `Appearance.getColorScheme()` in an effect and keep the `Appearance` listener.
- Add Playwright tests for system-dark, manual-light-over-dark and
  manual-dark-over-light, asserting root background, header background and icon
  color.

## Consequences

- Navigation, cards, text and icons always share one effective theme.
- Manual theme choices still override the system.
- Static HTML and the first client render agree, avoiding hydration mismatch.
- Theme regressions are now covered in `pnpm test:e2e`.
