# Accessibility

## 1. Implemented

| Control             | Label / state                                                               |
| ------------------- | --------------------------------------------------------------------------- |
| FAB                 | `accessibilityRole="button"`, label prop, `disabled` state.                 |
| Calendar arrows     | Localized previous/next month labels, button role.                          |
| Calendar day        | Button role, full localized date, rating appended, selected/disabled state. |
| Mood slider         | Localized label, min/max/current value.                                     |
| Details textarea    | Localized label.                                                            |
| Date picker trigger | Localized label.                                                            |
| Edit/delete actions | Localized labels.                                                           |
| Save/loading errors | `accessibilityLiveRegion="polite"` on inline messages.                      |
| Header links        | Calendar/settings labels.                                                   |

## 2. Layout and keyboard

- `ScreenContainer` supports a scrollable mode used by create, edit and settings.
- The editor uses `keyboardShouldPersistTaps="handled"` and
  `keyboardDismissMode="interactive"`.
- The editor uses an inline, full-width save button instead of an absolute FAB, so
  the action is always reachable while scrolling with the keyboard open.
- The calendar screen scrolls as one page, so the selected-day card and its
  edit/delete actions are reachable on short screens.

## 3. Manual checklist

- [ ] VoiceOver/TalkBack announces the mood value and label on the editor.
- [ ] Calendar days announce full date and rating.
- [ ] All icon-only controls have a meaningful name.
- [ ] Disabled days are announced as disabled.
- [ ] Text contrast meets WCAG AA in light and dark themes.
- [ ] Dynamic Type / font scaling does not clip the slider labels or cards.
- [ ] The save action is reachable with the keyboard open on a small screen.
- [ ] Focus order in dialogs is logical and escape/cancel works.

## 4. Known gaps

- No automated accessibility tests yet.
- Slider step markers are visual only; the native slider value is the accessible
  source of truth.
- Web keyboard navigation inside the dialog has not been audited with a screen
  reader.

Add a component test and a manual audit entry when a gap is closed.
