/**
 * Branded type for local calendar dates in `YYYY-MM-DD` format.
 *
 * The brand prevents accidentally passing arbitrary strings where a validated
 * local date is expected. Use `dateToString` or `parseDateString` to create one.
 */
export type DateString = string & { readonly __brand: 'DateString' };

export type CalendarDay = {
  day: number | null;
  dateString: DateString | null;
};
