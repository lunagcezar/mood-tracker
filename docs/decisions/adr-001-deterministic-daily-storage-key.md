# ADR-001: Deterministic daily storage keys

- Status: accepted
- Date: 2026-12-01

## Context

The previous model generated random IDs (`mood-YYYYMMDD-random`) and derived the
date by splitting the ID. Two quick saves could both pass a duplicate check and
create two records for the same day. The calendar showed one of them while
statistics could count both.

## Decision

A mood entry uses the deterministic key `mood:YYYY-MM-DD`. The record also stores
`entryDate` explicitly. The repository serializes create/update/delete operations
with an in-process queue and throws `DuplicateMoodEntryError` when the day is taken.

## Consequences

- One day maps to exactly one storage key; duplicates are structurally impossible.
- The date no longer depends on ID parsing.
- Legacy `mood-YYYYMMDD-random` records must be migrated on read (implemented).
- A future schema that allows multiple entries per day would need a new key scheme
  and a migration.
