# Internationalization and Theming

## 1. Languages

- `en` — English.
- `pt-BR` — Portuguese (Brazil).
- `system` — resolves through `expo-localization`; anything starting with `pt`
  becomes `pt-BR`, everything else becomes `en`.

Dictionaries live in `constants/i18n/en.ts` and `constants/i18n/pt-BR.ts`.

## 2. Typed translation keys

`constants/i18n/index.ts` derives a union of dot-separated leaf keys from the
English dictionary:

```ts
type TranslationKey = 'screens.moodTracker' | 'editor.howAreYouFeeling' | ...;
```

`useTranslation()` returns `t(key: TranslationKey)`. Consequences:

- A misspelled key fails at compile time.
- `pt-BR.ts` uses `satisfies TranslationDictionary`, so a missing or extra key
  fails typecheck.
- Dynamic keys such as `weekdays.${d}` are valid because `d` is the `Weekday`
  enum.

To add a string:

1. Add it to `en.ts`.
2. Add the same key to `pt-BR.ts`.
3. Use `t('path.to.key')`.

Do not hard-code user-facing text in components.

## 3. Date and month names

- `formatDateString(date, options, locale)` uses the effective app language.
- `getMonthName(year, month, locale)` uses `Intl` with the effective language.
- Never call `toLocaleString('default')`; that follows the OS locale and ignores
  the in-app choice.

## 4. Theme resolution

`contexts/settings.tsx` computes:

```ts
effectiveColorScheme = settings.colorScheme === 'system' ? systemColorScheme : settings.colorScheme;
```

- The provider sets NativeWind's color scheme from `effectiveColorScheme`.
- Navigation uses `NAV_THEME[effectiveColorScheme]`.
- Screens and mood colors read `effectiveColorScheme` from context.
- Do not use `useColorScheme` from React Native or NativeWind directly in screens.

This prevents the previous drift where the editor used the system scheme while
the rest of the app used the manual choice.

## 5. Week start

`settings.weekStartsOn` is a number (`0` Sunday, `1` Monday), not a localized
string. The settings radio group stringifies radio values and converts them back,
so the same component serves theme, language and week start. Statistics read the
setting directly; changing it never mutates entries.

## 6. Settings hydration

Persisted settings are read once at startup:

- Before hydration, the settings screen shows a loading state and updates are
  ignored.
- Invalid or partial data is normalized by `parseSettings`.
- A read failure keeps defaults and sets `hasLoadError`, which the settings screen
  displays.
- Writes merge from the latest ref, so a stale closure cannot overwrite a newer
  choice.

## 7. Accessibility labels

Accessibility strings are also translated (`accessibility.*`). Components must
provide:

- a label for icon-only buttons;
- role and disabled/selected state for interactive elements;
- a full date label for calendar days, including the rating when present;
- slider value bounds.

See [`accessibility.md`](accessibility.md).
