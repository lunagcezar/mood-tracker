---
title: Dependency Upgrade to Expo SDK 58
version: 1.0
date_created: 2026-12-01
last_updated: 2026-12-01
owner: OpenCode
tags:
  - tooling
  - dependencies
  - expo
---

# Introduction

The app was on Expo SDK 54 / React Native 0.81. The toolchain pulled deprecated
`glob@7`, `inflight` and `rimraf@3` packages that could not be removed without
moving to a newer React Native line. This spec upgrades to Expo SDK 58 and migrates
the breaking changes.

## 1. Purpose & Scope

### Purpose

- Remove deprecated transitive packages.
- Align every Expo-managed dependency with SDK 58.
- Keep the quality gates and web E2E green after the upgrade.

### Scope

- Expo 58, React Native 0.88, React 19.3, TypeScript 6.
- App config schema migration.
- Root HTML hydration migration.
- TypeScript strict API fixes.
- Scoped `minimatch` security override for `@expo/fingerprint`.
- Documentation and changelog.

### Out of scope

- Forcing majors that Expo pins (Tailwind 4, AsyncStorage 3, Reanimated 4.8).
- Native store builds (no Android/iOS projects in this repository).

## 2. Requirements

- **REQ-001**: `expo` is `^58.1.0` and `react-native` is `0.88.1`.
- **REQ-002**: `pnpm exec expo install --fix` reports no package mismatches.
- **REQ-003**: `npx expo-doctor@latest` passes 20/20 checks.
- **REQ-004**: Static web export includes JavaScript bundles and hydrates.
- **REQ-005**: `pnpm check` and `pnpm test:e2e` pass.
- **REQ-006**: Deprecated `glob@7`, `inflight` and `rimraf@3` are absent.
- **REQ-007**: Node engine is `>=22.13`.
- **REQ-008**: `pnpm audit` reports no known vulnerabilities.

## 3. Acceptance Criteria

- **AC-001**: Given `pnpm why glob inflight rimraf`, then no deprecated versions
  (`glob@7`, `inflight`, `rimraf@3`) appear.
- **AC-002**: Given `pnpm exec expo install --check`, then no package is flagged.
- **AC-003**: Given `npx expo-doctor@latest`, then 20/20 checks pass.
- **AC-004**: Given `pnpm test:e2e`, then the 4 web flows pass and the page hydrates.
- **AC-005**: Given `pnpm check`, then format, lint, typecheck and 36 unit tests pass.
- **AC-006**: Given `pnpm audit`, then no known vulnerabilities are reported.

## 4. Migration notes

- `app/+html.tsx` renders `headNodes`/`bodyNodes` from `useServerDocumentContext()`.
- `baseUrl` removed from `tsconfig.json`; `paths` use `./*`.
- Unused `RefAttributes` removed from card, textarea and dropdown components.
- `newArchEnabled`, `edgeToEdgeEnabled` and top-level `splash` removed from `app.json`.
- Splash config moved into the `expo-splash-screen` plugin.
- `pnpm-workspace.yaml` overrides `@expo/fingerprint>minimatch` to 11.0.10. The
  override is scoped so `serve-handler` keeps its required `minimatch@3`.

## 5. Related

- `docs/decisions/adr-005-expo-sdk-58-upgrade.md`
- `docs/development.md`
- `CHANGELOG.md`
