# Plan: spec-006-layout-and-empty-day

1. Move non-scroll padding from `SafeAreaView` to an inner content `View` in
   `ScreenContainer`; align it with the scrollable content wrapper.
2. Add `MoodEmptyDayCard` (Card + description + shared Button/Icon) and reuse it on
   the calendar.
3. Add `initialDate` to `MoodEditor`/`useMoodEditor`/`useMoodForm`.
4. Read `date` in the create route, validate it with `isValidDateString`, and pass
   it to the editor.
5. Disable the empty-day CTA for future dates with a localized explanation.
6. Add Playwright checks for home padding and the empty-day CTA.
7. Update AGENTS, README, docs, spec index and changelog.
8. Run `pnpm check`, `npx expo-doctor@latest` and `pnpm test:e2e`.
