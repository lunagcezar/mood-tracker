---
title: Consistent Screen Padding and Empty-Day Shortcut
version: 1.0
date_created: 2026-12-01
last_updated: 2026-12-01
owner: OpenCode
tags:
  - ui
  - layout
  - calendar
  - components
---

# Introduction

The home screen cards touched the viewport edges while other routes had lateral
padding, and an empty selected calendar day had no direct action to create an
entry. This spec fixes the shared screen shell and adds a reusable empty-day card.

## 1. Purpose & Scope

### Purpose

- Make every route share the same lateral padding and content rhythm.
- Let the user create an entry for the selected empty calendar day.
- Keep the UI composed from reusable primitives instead of screen-specific wrappers.

### Scope

- `ScreenContainer` padding ownership.
- `MoodEmptyDayCard` shared component.
- Create route date prefill.
- Calendar selected-day states.
- Playwright layout/calendar coverage.
- Documentation.

### Out of scope

- Redesigning the calendar grid.
- Changing the create/edit form fields.

## 2. Requirements

- **REQ-001**: Page padding lives on an inner content wrapper, never on
  `SafeAreaView` (which writes inline padding on web).
- **REQ-002**: Home, calendar, create, edit and settings use the same horizontal
  padding.
- **REQ-003**: Selecting an empty non-future day shows a localized card with an
  **Add entry** action.
- **REQ-004**: The action opens `/create?date=YYYY-MM-DD` and the form starts on
  that date.
- **REQ-005**: Future empty days show the action disabled and the future-date
  explanation.
- **REQ-006**: The empty-day UI is a reusable `MoodEmptyDayCard`, not inline markup.
- **REQ-007**: Layout and shortcut are covered by Playwright.

## 3. Acceptance Criteria

- **AC-001**: Given `/`, when the page loads, then the card wrapper has at least
  12 CSS pixels of left padding.
- **AC-002**: Given `/calendar` with an empty selected day, when the page loads,
  then "No entry for this day" and "Add entry" are visible.
- **AC-003**: Given the empty-day CTA, when clicked, then the URL contains
  `/create?date=<selected date>` and the editor is visible.
- **AC-004**: Given a future selected day, when it is empty, then "Add entry" is
  disabled and the future-date message is shown.
- **AC-005**: Given `pnpm test:e2e`, then all layout, theme and mood flows pass.

## 4. Component rules

- `ScreenContainer` owns page padding, scroll behavior and keyboard behavior.
- Feature cards (`MoodDetailsCard`, `MoodEmptyDayCard`) own their title, content
  and actions.
- Screens compose cards; they do not reimplement card padding or CTA styles.
- Buttons use the shared `Button` and `Icon` components with a localized
  accessibility label.

## 5. Related

- `spec-005-web-theme-consistency.md`
- `components/ui/shared/mood-empty-day-card.tsx`
- `e2e/layout.spec.ts`
