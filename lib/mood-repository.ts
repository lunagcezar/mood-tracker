import {
  getAllKeys,
  getRawItem,
  multiRemove,
  multiSet,
  removeItem,
  setItem,
  setRawItem,
} from '@/lib/async-storage';
import { extractDateFromLegacyId, isValidDateString } from '@/lib/date';
import { isValidMoodRating, normalizeMoodDetails } from '@/lib/mood-validation';
import type { DateString } from '@/types/date';
import type { MoodEntry, MoodEntryInput } from '@/types/mood';
import { MOOD_SCHEMA_VERSION } from '@/types/mood';

/** Storage key prefix for current entries: `mood:YYYY-MM-DD`. */
export const MOOD_KEY_PREFIX = 'mood:';
/** Legacy key prefix: `mood-YYYYMMDD-random`. */
export const MOOD_LEGACY_KEY_PREFIX = 'mood-';
/** Where unreadable records are preserved instead of being silently dropped. */
export const MOOD_CORRUPT_KEY_PREFIX = 'mood-corrupt:';

const LEGACY_KEY_PATTERN = /^mood-\d{8}-[a-z0-9]+$/i;

export class DuplicateMoodEntryError extends Error {
  readonly entryDate: DateString;

  constructor(entryDate: DateString) {
    super(`A mood entry already exists for ${entryDate}.`);
    this.name = 'DuplicateMoodEntryError';
    this.entryDate = entryDate;
  }
}

export class MoodEntryNotFoundError extends Error {
  readonly id: string;

  constructor(id: string) {
    super(`Mood entry "${id}" was not found.`);
    this.name = 'MoodEntryNotFoundError';
    this.id = id;
  }
}

export class InvalidMoodEntryError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'InvalidMoodEntryError';
  }
}

export class InvalidMoodImportError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'InvalidMoodImportError';
  }
}

export type MoodExportPayload = {
  app: 'mood-tracker';
  schemaVersion: typeof MOOD_SCHEMA_VERSION;
  exportedAt: string;
  entries: MoodEntry[];
};

export type MoodImportResult = {
  imported: number;
  skippedExisting: number;
  skippedInvalid: number;
};

export function moodStorageKey(entryDate: DateString): string {
  return `${MOOD_KEY_PREFIX}${entryDate}`;
}

export function isMoodEntryId(value: string): boolean {
  return value.startsWith(MOOD_KEY_PREFIX);
}

/**
 * Serializes repository operations so two concurrent creates for the same day
 * cannot both pass the "already exists" check. JS is single-threaded, but
 * async storage reads interleave; the queue removes that interleaving window.
 */
let operationQueue: Promise<unknown> = Promise.resolve();

function withLock<T>(task: () => Promise<T>): Promise<T> {
  const result = operationQueue.then(task, task);
  operationQueue = result.then(
    () => undefined,
    () => undefined,
  );
  return result;
}

function parseJson(raw: string): unknown {
  try {
    return JSON.parse(raw);
  } catch {
    return undefined;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function parseStoredEntry(value: unknown, key: string): MoodEntry | null {
  if (!isRecord(value)) return null;
  if (!isValidDateString(value.entryDate)) return null;
  if (value.id !== key || value.id !== moodStorageKey(value.entryDate)) return null;
  if (!isValidMoodRating(value.dayRating)) return null;
  if (value.dayDetails !== undefined && typeof value.dayDetails !== 'string') return null;
  if (typeof value.createdAt !== 'string' || typeof value.updatedAt !== 'string') return null;
  if (value.schemaVersion !== MOOD_SCHEMA_VERSION) return null;

  return {
    id: key,
    entryDate: value.entryDate,
    dayRating: value.dayRating,
    dayDetails: value.dayDetails,
    createdAt: value.createdAt,
    updatedAt: value.updatedAt,
    schemaVersion: MOOD_SCHEMA_VERSION,
  };
}

function parseLegacyEntry(value: unknown, key: string): MoodEntry | null {
  if (!isRecord(value)) return null;

  const legacyId = typeof value.id === 'string' ? value.id : key;
  const entryDate = extractDateFromLegacyId(key) ?? extractDateFromLegacyId(legacyId);
  if (!entryDate) return null;
  if (!isValidMoodRating(value.dayRating)) return null;
  if (value.dayDetails !== undefined && typeof value.dayDetails !== 'string') return null;

  const createdAt =
    typeof value.created_at === 'string' ? value.created_at : new Date().toISOString();
  const updatedAt = typeof value.updated_at === 'string' ? value.updated_at : createdAt;

  return {
    id: moodStorageKey(entryDate),
    entryDate,
    dayRating: value.dayRating,
    dayDetails: value.dayDetails,
    createdAt,
    updatedAt,
    schemaVersion: MOOD_SCHEMA_VERSION,
  };
}

const warnedKeys = new Set<string>();

function warnOnce(key: string, message: string): void {
  if (warnedKeys.has(key)) return;
  warnedKeys.add(key);
  console.warn(`[mood-storage] ${message} (key: ${key})`);
}

async function quarantineCorruptEntry(key: string, raw: string): Promise<void> {
  const quarantineKey = `${MOOD_CORRUPT_KEY_PREFIX}${key}:${Date.now()}`;
  try {
    await setRawItem(quarantineKey, raw);
    await removeItem(key);
    console.warn(`[mood-storage] Moved unreadable entry to "${quarantineKey}".`);
  } catch (error) {
    console.error(`[mood-storage] Failed to quarantine "${key}".`, error);
    throw error;
  }
}

/**
 * Converts legacy `mood-YYYYMMDD-random` records to the deterministic model.
 *
 * - Keeps the most recently updated record when several exist for one day.
 * - Removes legacy keys only after the new record has been written.
 * - Leaves unreadable legacy records in place and reports them once.
 */
async function migrateLegacyEntries(): Promise<void> {
  const keys = await getAllKeys();
  const legacyKeys = keys.filter((key) => LEGACY_KEY_PATTERN.test(key));
  if (legacyKeys.length === 0) return;

  const winners = new Map<string, MoodEntry>();
  const migratedKeys: string[] = [];

  for (const key of legacyKeys) {
    try {
      const raw = await getRawItem(key);
      if (raw === null) continue;

      const legacyEntry = parseLegacyEntry(parseJson(raw), key);
      if (!legacyEntry) {
        warnOnce(key, 'Unreadable legacy entry left untouched.');
        continue;
      }

      const currentKey = moodStorageKey(legacyEntry.entryDate);
      const currentRaw = await getRawItem(currentKey);
      const currentEntry =
        currentRaw === null ? null : parseStoredEntry(parseJson(currentRaw), currentKey);
      const previousWinner = winners.get(currentKey);

      // Compare against both the current-format record and any legacy record
      // already seen for this day; key iteration order must not decide the winner.
      const candidate = [currentEntry, previousWinner, legacyEntry]
        .filter((entry): entry is MoodEntry => entry !== null && entry !== undefined)
        .reduce((newest, entry) => (entry.updatedAt > newest.updatedAt ? entry : newest));

      winners.set(currentKey, candidate);
      migratedKeys.push(key);
    } catch (error) {
      warnOnce(key, `Failed to migrate legacy entry: ${String(error)}`);
    }
  }

  if (winners.size > 0) {
    await multiSet(Object.fromEntries(winners));
  }
  if (migratedKeys.length > 0) {
    await multiRemove(migratedKeys);
  }
}

async function readEntriesUnlocked(): Promise<MoodEntry[]> {
  await migrateLegacyEntries();

  const keys = await getAllKeys();
  const entryKeys = keys.filter((key) => key.startsWith(MOOD_KEY_PREFIX));
  const entries: MoodEntry[] = [];

  for (const key of entryKeys) {
    try {
      const raw = await getRawItem(key);
      if (raw === null) continue;

      const entry = parseStoredEntry(parseJson(raw), key);
      if (!entry) {
        warnOnce(key, 'Unreadable entry skipped.');
        continue;
      }
      entries.push(entry);
    } catch (error) {
      warnOnce(key, `Failed to read entry: ${String(error)}`);
    }
  }

  return entries.sort((a, b) => b.entryDate.localeCompare(a.entryDate));
}

export async function getMoodEntries(): Promise<MoodEntry[]> {
  return withLock(readEntriesUnlocked);
}

export async function getMoodEntry(id: string): Promise<MoodEntry | null> {
  if (!isMoodEntryId(id)) return null;

  return withLock(async () => {
    const raw = await getRawItem(id);
    if (raw === null) return null;

    const entry = parseStoredEntry(parseJson(raw), id);
    if (!entry) {
      warnOnce(id, 'Unreadable entry requested by id.');
      return null;
    }
    return entry;
  });
}

export async function createMoodEntry(input: MoodEntryInput): Promise<MoodEntry> {
  if (!isValidDateString(input.entryDate)) {
    throw new InvalidMoodEntryError('entryDate must be a valid YYYY-MM-DD date.');
  }
  if (!isValidMoodRating(input.dayRating)) {
    throw new InvalidMoodEntryError('dayRating must be an integer between 1 and 10.');
  }

  return withLock(async () => {
    const key = moodStorageKey(input.entryDate);
    const raw = await getRawItem(key);

    if (raw !== null) {
      const existing = parseStoredEntry(parseJson(raw), key);
      if (existing) {
        throw new DuplicateMoodEntryError(input.entryDate);
      }
      await quarantineCorruptEntry(key, raw);
    }

    const now = new Date().toISOString();
    const entry: MoodEntry = {
      id: key,
      entryDate: input.entryDate,
      dayRating: input.dayRating,
      dayDetails: normalizeMoodDetails(input.dayDetails),
      createdAt: now,
      updatedAt: now,
      schemaVersion: MOOD_SCHEMA_VERSION,
    };

    await setItem(key, entry);
    return entry;
  });
}

export type MoodEntryUpdate = {
  dayRating?: number;
  dayDetails?: string;
};

export async function updateMoodEntry(id: string, changes: MoodEntryUpdate): Promise<MoodEntry> {
  if (!isMoodEntryId(id)) {
    throw new MoodEntryNotFoundError(id);
  }
  if (changes.dayRating !== undefined && !isValidMoodRating(changes.dayRating)) {
    throw new InvalidMoodEntryError('dayRating must be an integer between 1 and 10.');
  }

  return withLock(async () => {
    const raw = await getRawItem(id);
    if (raw === null) {
      throw new MoodEntryNotFoundError(id);
    }

    const existing = parseStoredEntry(parseJson(raw), id);
    if (!existing) {
      throw new MoodEntryNotFoundError(id);
    }

    const updated: MoodEntry = {
      ...existing,
      dayRating: changes.dayRating ?? existing.dayRating,
      dayDetails:
        changes.dayDetails === undefined
          ? existing.dayDetails
          : normalizeMoodDetails(changes.dayDetails),
      updatedAt: new Date().toISOString(),
    };

    await setItem(id, updated);
    return updated;
  });
}

export async function deleteMoodEntry(id: string): Promise<void> {
  if (!isMoodEntryId(id)) {
    throw new MoodEntryNotFoundError(id);
  }

  return withLock(async () => {
    const raw = await getRawItem(id);
    if (raw === null) {
      throw new MoodEntryNotFoundError(id);
    }
    await removeItem(id);
  });
}

export async function exportMoodEntries(): Promise<MoodExportPayload> {
  const entries = await withLock(readEntriesUnlocked);
  return {
    app: 'mood-tracker',
    schemaVersion: MOOD_SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    entries,
  };
}

export function serializeMoodExport(payload: MoodExportPayload): string {
  return JSON.stringify(payload, null, 2);
}

/**
 * Parses a previously exported file. The root shape is strict; individual
 * entries are validated later so one bad row does not reject the whole file.
 */
export function parseMoodExport(raw: string): MoodExportPayload {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new InvalidMoodImportError('The selected file is not valid JSON.');
  }

  if (!isRecord(parsed)) {
    throw new InvalidMoodImportError('The selected file does not contain an export object.');
  }
  if (parsed.app !== 'mood-tracker') {
    throw new InvalidMoodImportError('The selected file is not a Mood Tracker export.');
  }
  if (parsed.schemaVersion !== MOOD_SCHEMA_VERSION) {
    throw new InvalidMoodImportError('This export uses an unsupported schema version.');
  }
  if (!Array.isArray(parsed.entries)) {
    throw new InvalidMoodImportError('The export does not contain an entries list.');
  }

  return {
    app: 'mood-tracker',
    schemaVersion: MOOD_SCHEMA_VERSION,
    exportedAt: typeof parsed.exportedAt === 'string' ? parsed.exportedAt : '',
    entries: parsed.entries as MoodEntry[],
  };
}

/**
 * Imports an export additively.
 *
 * Merge policy: an existing entry for a day always wins. Import never deletes or
 * overwrites data, so a restored backup cannot destroy newer local notes. Invalid
 * rows are counted and skipped.
 */
export async function importMoodEntries(raw: string): Promise<MoodImportResult> {
  const payload = parseMoodExport(raw);

  return withLock(async () => {
    const existingEntries = await readEntriesUnlocked();
    const existingDates = new Set(existingEntries.map((entry) => entry.entryDate));
    const toWrite: Record<string, MoodEntry> = {};
    let skippedExisting = 0;
    let skippedInvalid = 0;

    for (const candidate of payload.entries) {
      if (!isRecord(candidate) || typeof candidate.id !== 'string') {
        skippedInvalid += 1;
        continue;
      }

      const entry = parseStoredEntry(candidate, candidate.id);
      if (!entry) {
        skippedInvalid += 1;
        continue;
      }
      if (existingDates.has(entry.entryDate)) {
        skippedExisting += 1;
        continue;
      }

      existingDates.add(entry.entryDate);
      toWrite[entry.id] = entry;
    }

    if (Object.keys(toWrite).length > 0) {
      await multiSet(toWrite);
    }

    return {
      imported: Object.keys(toWrite).length,
      skippedExisting,
      skippedInvalid,
    };
  });
}
