# Testing

## 1. Strategy

- **Pure logic** is tested directly with Vitest: dates, validation, statistics,
  settings parsing.
- **Storage behavior** is tested through the real repository with an in-memory
  AsyncStorage mock: uniqueness, concurrency, migration, corruption, export.
- **Web behavior** is covered end to end by Playwright against the static export.
- **Native rendering** is still verified manually; native component tests are the
  next planned layer (see section 5).

## 2. Commands

```bash
pnpm test
pnpm test:watch
pnpm test:coverage
pnpm test:e2e
```

Coverage focuses on `lib/` because that is where data loss and wrong averages
originate. The Playwright suite covers the real web user flows end to end.

## 3. Current automated coverage

| Area         | File                                    | Scenarios                                                                                                                                                            |
| ------------ | --------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Date parsing | `lib/__tests__/date.test.ts`            | leap years, invalid dates, noon parsing, add days, week start, calendar cells, localized month, legacy id                                                            |
| Validation   | `lib/__tests__/mood-validation.test.ts` | rating range/integer, future date, invalid date, duplicate, details trim/cap                                                                                         |
| Statistics   | `lib/__tests__/statistics.test.ts`      | empty, week across month/year, year boundary, Sunday/Monday starts                                                                                                   |
| Repository   | `lib/__tests__/mood-repository.test.ts` | deterministic key, duplicate, concurrent create, update, missing update, delete, legacy migration, duplicate legacy, corrupt isolation, quarantine, ordering, export |
| Settings     | `lib/__tests__/settings.test.ts`        | valid values, malformed fallback, extra keys, week start                                                                                                             |
| Web E2E      | `e2e/mood-flow.spec.ts`                 | create, calendar delete, export, import, language switch                                                                                                             |

## 4. Regression matrix

Run these manually before a release. Automated rows are marked.

| Area        | Scenario                                   | Expected                                                    | Automated |
| ----------- | ------------------------------------------ | ----------------------------------------------------------- | --------- |
| Build       | `pnpm typecheck`                           | No errors.                                                  | ✅        |
| Install     | `pnpm install --frozen-lockfile`           | Reproducible install.                                       | —         |
| Create      | Save today's entry                         | One record with the local date.                             | ✅ E2E    |
| Uniqueness  | Tap save repeatedly                        | One entry, one navigation.                                  | ✅ repo   |
| Uniqueness  | Create on an occupied day                  | Blocked with duplicate message.                             | ✅ repo   |
| Edit        | Open a valid entry                         | Form populated before save is enabled.                      | —         |
| Edit        | Open `/edit` without `entryId`             | Missing-ID message; no write.                               | —         |
| Edit        | Open a non-existent ID                     | "Not found" message; no write.                              | —         |
| Persistence | Simulate write failure                     | Form preserved; localized error.                            | —         |
| Read        | One corrupt record                         | Other entries still load.                                   | ✅        |
| Migration   | Legacy record on disk                      | Converted to `mood:YYYY-MM-DD`.                             | ✅        |
| Statistics  | Week crosses end of month                  | Both months included in week average.                       | ✅        |
| Statistics  | Week crosses 31 Dec / 1 Jan                | Both years included in week average.                        | ✅        |
| Dates       | Leap-year February                         | 29 days, correct grid.                                      | ✅        |
| Timezone    | Device timezone / DST change               | Selected day does not shift.                                | ✅ noon   |
| Theme       | Manual light on dark device and vice versa | All screens follow the manual theme.                        | —         |
| Language    | App language differs from system           | Month names, labels and alerts follow app language.         | ✅ E2E    |
| A11y        | Screen reader on editor/calendar           | Controls announce name, value and state.                    | —         |
| Layout      | Small screen with keyboard open            | Save action remains reachable; form scrolls.                | —         |
| Data        | Delete an entry                            | Entry disappears from calendar/statistics; settings remain. | ✅ E2E    |
| Export      | Export on web/native                       | Valid JSON with all entries.                                | ✅ E2E    |
| Import      | Import a valid export                      | New days added; existing days kept.                         | ✅ E2E    |
| Import      | Import an invalid file                     | Localized error; no write.                                  | ✅ repo   |

## 5. Remaining gap

Playwright covers web flows, not native rendering. The next layer is native
component testing with `@testing-library/react-native` + `jest-expo`:

1. `MoodEditor` loading/not-found/submit-error states.
2. Repeated save taps with a mocked mutation.
3. Calendar day accessibility labels.
4. Settings hydration and week-start selection.
5. Native share-sheet export and document-picker import.

Keep the manual rows in section 4 in the release checklist until then.
