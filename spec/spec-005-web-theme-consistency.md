---
title: Web Theme Consistency
version: 1.0
date_created: 2026-12-01
last_updated: 2026-12-01
owner: OpenCode
tags:
  - ui
  - theme
  - web
  - regression
---

# Introduction

The web build mixed a light navigation shell with dark cards. Header icons used
the dark `text-foreground` value on a white header and became invisible. This spec
defines the fix and the regression coverage.

## 1. Purpose & Scope

### Purpose

Guarantee that every surface uses the same effective color scheme on web, native
and in static-rendered HTML.

### Scope

- Navigation theme provider source.
- System color-scheme hydration.
- Header/icon contrast.
- Playwright theme tests.
- Documentation and ADR.

### Out of scope

- Redesigning the palette.
- Native screenshot tests.

## 2. Requirements

- **REQ-001**: Navigation uses the `ThemeProvider` exported by `expo-router`.
- **REQ-002**: The app does not depend on `@react-navigation/native` directly.
- **REQ-003**: The first client render matches light static HTML; system dark is
  applied in an effect after mount.
- **REQ-004**: Manual light/dark choices override the system and persist.
- **REQ-005**: Header background and header icon color always contrast.
- **REQ-006**: Theme behavior is covered by Playwright.

## 3. Acceptance Criteria

- **AC-001**: Given system dark, when the home page loads, then root and header are
  `rgb(10, 10, 10)` and the header icon color is `rgb(250, 250, 250)`.
- **AC-002**: Given system dark and a manual light choice, when the app reloads,
  then the root/header are white and icons are dark.
- **AC-003**: Given system light and a manual dark choice, when the app reloads,
  then the root/header are dark and icons are light.
- **AC-004**: Given `pnpm test:e2e`, then the theme and mood-flow suites pass.
- **AC-005**: Given `pnpm check` and `expo-doctor`, then both pass.

## 4. Root causes

1. `ThemeProvider` came from a separate `@react-navigation/native` copy, not the
   navigation core vendored by Expo Router 58.
2. `Appearance.getColorScheme()` was read in a state initializer; server rendering
   has no `matchMedia`, so the light value survived hydration.

## 5. Related

- `docs/decisions/adr-006-web-theme-consistency.md`
- `docs/i18n-and-theming.md`
- `e2e/theme.spec.ts`
