import { beforeEach, describe, expect, it, vi } from 'vitest';

import {
  createMoodEntry,
  deleteMoodEntry,
  DuplicateMoodEntryError,
  exportMoodEntries,
  getMoodEntries,
  getMoodEntry,
  importMoodEntries,
  InvalidMoodImportError,
  MoodEntryNotFoundError,
  serializeMoodExport,
  updateMoodEntry,
} from '@/lib/mood-repository';
import type { DateString } from '@/types/date';

const { memory } = vi.hoisted(() => ({ memory: new Map<string, string>() }));

vi.mock('@react-native-async-storage/async-storage', () => ({
  default: {
    getItem: async (key: string) => memory.get(key) ?? null,
    setItem: async (key: string, value: string) => {
      memory.set(key, value);
    },
    removeItem: async (key: string) => {
      memory.delete(key);
    },
    getAllKeys: async () => [...memory.keys()],
    multiSet: async (pairs: [string, string][]) => {
      for (const [key, value] of pairs) memory.set(key, value);
    },
    multiRemove: async (keys: string[]) => {
      for (const key of keys) memory.delete(key);
    },
    clear: async () => memory.clear(),
  },
}));

function date(value: string): DateString {
  return value as DateString;
}

describe('mood repository', () => {
  beforeEach(() => {
    memory.clear();
  });

  it('creates one deterministic entry per day', async () => {
    const created = await createMoodEntry({
      entryDate: date('2026-07-24'),
      dayRating: 8,
      dayDetails: '  A good day  ',
    });

    expect(created.id).toBe('mood:2026-07-24');
    expect(created.dayDetails).toBe('A good day');
    expect(memory.has('mood:2026-07-24')).toBe(true);

    const entries = await getMoodEntries();
    expect(entries).toHaveLength(1);
    expect(entries[0].entryDate).toBe('2026-07-24');
  });

  it('rejects a duplicate day at the repository boundary', async () => {
    await createMoodEntry({ entryDate: date('2026-07-24'), dayRating: 5 });

    await expect(
      createMoodEntry({ entryDate: date('2026-07-24'), dayRating: 9 }),
    ).rejects.toBeInstanceOf(DuplicateMoodEntryError);

    expect([...memory.keys()].filter((key) => key.startsWith('mood:'))).toHaveLength(1);
  });

  it('serializes concurrent creates so only one wins', async () => {
    const results = await Promise.allSettled([
      createMoodEntry({ entryDate: date('2026-07-24'), dayRating: 3 }),
      createMoodEntry({ entryDate: date('2026-07-24'), dayRating: 7 }),
    ]);

    expect(results.filter((result) => result.status === 'fulfilled')).toHaveLength(1);
    expect(results.filter((result) => result.status === 'rejected')).toHaveLength(1);
    expect(await getMoodEntries()).toHaveLength(1);
  });

  it('updates an existing entry and preserves createdAt', async () => {
    const created = await createMoodEntry({
      entryDate: date('2026-07-24'),
      dayRating: 5,
      dayDetails: 'Before',
    });

    const updated = await updateMoodEntry(created.id, {
      dayRating: 9,
      dayDetails: 'After',
    });

    expect(updated.createdAt).toBe(created.createdAt);
    expect(updated.dayRating).toBe(9);
    expect(updated.dayDetails).toBe('After');
    expect(updated.updatedAt >= created.updatedAt).toBe(true);
  });

  it('throws when updating a missing entry', async () => {
    await expect(updateMoodEntry('mood:2026-07-24', { dayRating: 4 })).rejects.toBeInstanceOf(
      MoodEntryNotFoundError,
    );
  });

  it('deletes an entry by id', async () => {
    const created = await createMoodEntry({ entryDate: date('2026-07-24'), dayRating: 5 });

    await deleteMoodEntry(created.id);

    expect(await getMoodEntry(created.id)).toBeNull();
    expect(await getMoodEntries()).toHaveLength(0);
  });

  it('migrates legacy records to the deterministic key', async () => {
    memory.set(
      'mood-20260720-ab12c',
      JSON.stringify({
        id: 'mood-20260720-ab12c',
        dayRating: 6,
        dayDetails: 'legacy',
        created_at: '2026-07-20T10:00:00.000Z',
        updated_at: '2026-07-20T10:00:00.000Z',
      }),
    );

    const entries = await getMoodEntries();

    expect(entries).toHaveLength(1);
    expect(entries[0].id).toBe('mood:2026-07-20');
    expect(entries[0].dayDetails).toBe('legacy');
    expect(memory.has('mood-20260720-ab12c')).toBe(false);
  });

  it('keeps the most recently updated duplicate legacy record regardless of key order', async () => {
    // Insert the newest record first so the test fails if iteration order decides.
    memory.set(
      'mood-20260720-bbbbb',
      JSON.stringify({
        id: 'mood-20260720-bbbbb',
        dayRating: 9,
        updated_at: '2026-07-20T12:00:00.000Z',
      }),
    );
    memory.set(
      'mood-20260720-aaaaa',
      JSON.stringify({
        id: 'mood-20260720-aaaaa',
        dayRating: 2,
        updated_at: '2026-07-20T10:00:00.000Z',
      }),
    );

    const entries = await getMoodEntries();

    expect(entries).toHaveLength(1);
    expect(entries[0].dayRating).toBe(9);
  });

  it('skips one corrupt record without dropping the others', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    memory.set('mood:2026-07-23', '{not-json');
    await createMoodEntry({ entryDate: date('2026-07-24'), dayRating: 7 });

    const entries = await getMoodEntries();

    expect(entries).toHaveLength(1);
    expect(entries[0].entryDate).toBe('2026-07-24');
    expect(warn).toHaveBeenCalled();
    warn.mockRestore();
  });

  it('quarantines a corrupt record when the same day is recreated', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    memory.set('mood:2026-07-25', '{not-json');

    const created = await createMoodEntry({ entryDate: date('2026-07-25'), dayRating: 4 });

    expect(created.entryDate).toBe('2026-07-25');
    expect([...memory.keys()].some((key) => key.startsWith('mood-corrupt:'))).toBe(true);
    warn.mockRestore();
  });

  it('returns entries sorted from newest to oldest', async () => {
    await createMoodEntry({ entryDate: date('2026-07-20'), dayRating: 5 });
    await createMoodEntry({ entryDate: date('2026-07-24'), dayRating: 6 });

    const entries = await getMoodEntries();

    expect(entries.map((entry) => entry.entryDate)).toEqual(['2026-07-24', '2026-07-20']);
  });

  it('exports a versioned payload', async () => {
    await createMoodEntry({ entryDate: date('2026-07-24'), dayRating: 5 });

    const payload = await exportMoodEntries();

    expect(payload.app).toBe('mood-tracker');
    expect(payload.schemaVersion).toBe(1);
    expect(payload.entries).toHaveLength(1);
  });

  it('imports new entries additively', async () => {
    await createMoodEntry({ entryDate: date('2026-07-20'), dayRating: 3 });
    const exported = await exportMoodEntries();
    memory.clear();

    const result = await importMoodEntries(serializeMoodExport(exported));

    expect(result).toEqual({ imported: 1, skippedExisting: 0, skippedInvalid: 0 });
    expect(await getMoodEntries()).toHaveLength(1);
  });

  it('never overwrites an existing day during import', async () => {
    await createMoodEntry({ entryDate: date('2026-07-20'), dayRating: 3 });
    const exported = await exportMoodEntries();
    await updateMoodEntry('mood:2026-07-20', { dayRating: 9 });

    const result = await importMoodEntries(serializeMoodExport(exported));

    expect(result.skippedExisting).toBe(1);
    expect((await getMoodEntry('mood:2026-07-20'))?.dayRating).toBe(9);
  });

  it('skips invalid rows but imports valid ones', async () => {
    const payload = {
      app: 'mood-tracker',
      schemaVersion: 1,
      exportedAt: '2026-07-24T00:00:00.000Z',
      entries: [
        {
          id: 'mood:2026-07-21',
          entryDate: '2026-07-21',
          dayRating: 7,
          createdAt: '2026-07-21T00:00:00.000Z',
          updatedAt: '2026-07-21T00:00:00.000Z',
          schemaVersion: 1,
        },
        {
          id: 'mood:2026-07-22',
          entryDate: '2026-07-22',
          dayRating: 99,
          createdAt: '2026-07-22T00:00:00.000Z',
          updatedAt: '2026-07-22T00:00:00.000Z',
          schemaVersion: 1,
        },
      ],
    };

    const result = await importMoodEntries(JSON.stringify(payload));

    expect(result).toEqual({ imported: 1, skippedExisting: 0, skippedInvalid: 1 });
    expect(await getMoodEntries()).toHaveLength(1);
  });

  it('rejects files that are not Mood Tracker exports', async () => {
    await expect(importMoodEntries('{}')).rejects.toBeInstanceOf(InvalidMoodImportError);
    await expect(importMoodEntries('not-json')).rejects.toBeInstanceOf(InvalidMoodImportError);
  });
});
