import { describe, expect, it } from 'vitest';

import { DEFAULT_SETTINGS } from '@/constants/settings';
import { isColorScheme, isLanguage, parseSettings } from '@/lib/settings-validation';

describe('settings validation', () => {
  it('accepts known values', () => {
    expect(isColorScheme('dark')).toBe(true);
    expect(isLanguage('pt-BR')).toBe(true);
  });

  it('falls back to defaults for malformed data', () => {
    expect(parseSettings(null)).toEqual(DEFAULT_SETTINGS);
    expect(parseSettings('nope')).toEqual(DEFAULT_SETTINGS);
    expect(parseSettings({ colorScheme: 'neon', language: 'fr' })).toEqual(DEFAULT_SETTINGS);
  });

  it('keeps valid fields and discards extra keys', () => {
    expect(
      parseSettings({ colorScheme: 'light', language: 'en', weekStartsOn: 0, extra: true }),
    ).toEqual({
      colorScheme: 'light',
      language: 'en',
      weekStartsOn: 0,
    });
  });

  it('validates the week start value', () => {
    expect(parseSettings({ weekStartsOn: 0 }).weekStartsOn).toBe(0);
    expect(parseSettings({ weekStartsOn: 2 }).weekStartsOn).toBe(1);
    expect(parseSettings({ weekStartsOn: 'monday' }).weekStartsOn).toBe(1);
  });
});
