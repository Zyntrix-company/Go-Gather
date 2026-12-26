/** Whole calendar days from today to `iso`: 0 = today, negative = past. */
export function daysUntil(iso: string): number {
  if (!iso) return 0;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  // Read the calendar date as local: new Date('2026-12-26') is UTC midnight, which is a
  // different day (or part-day) in other timezones. Round absorbs 23h/25h DST days.
  const target = parseLocalDate(iso.split('T')[0]);
  return Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

export type DayStatus = { dayCount: number; dayLabel: string; statusOnly: boolean };

/**
 * Day counter for the trip / event detail hero card. Pass the end date for trips; events
 * are a single day. Blank while the dates are still loading.
 */
export function heroDayStatus(
  startISO: string | null | undefined,
  endISO?: string | null,
  duringLabel = 'Ongoing',
): DayStatus {
  if (!startISO) return { dayCount: 0, dayLabel: '', statusOnly: true };
  const toStart = daysUntil(startISO);
  if (toStart > 0) return { dayCount: toStart, dayLabel: 'Days to go', statusOnly: false };
  const sinceEnd = -daysUntil(endISO || startISO);
  if (sinceEnd <= 0) return { dayCount: 0, dayLabel: duringLabel, statusOnly: true };
  if (sinceEnd >= 365) {
    const years = Math.round(sinceEnd / 365);
    return { dayCount: years, dayLabel: years === 1 ? 'Year ago' : 'Years ago', statusOnly: false };
  }
  return { dayCount: sinceEnd, dayLabel: 'Days ago', statusOnly: false };
}

export function fmtDisplayDate(iso: string): string {
  if (!iso) return 'TBD';
  const clean = iso.includes('T') ? iso.split('T')[0] : iso;
  const parts = clean.split('-');
  if (parts.length !== 3) return 'TBD';
  const d = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]));
  if (isNaN(d.getTime())) return 'TBD';
  return `${d.toLocaleString('default', { month: 'short' })} ${d.getDate()}`;
}

export function fmtFullDate(iso: string): string {
  if (!iso) return 'TBD';
  const clean = iso.includes('T') ? iso.split('T')[0] : iso;
  const parts = clean.split('-');
  if (parts.length !== 3) return 'TBD';
  const d = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]));
  if (isNaN(d.getTime())) return 'TBD';
  return `${d.getDate()} ${d.toLocaleString('default', { month: 'short' })} ${d.getFullYear()}`;
}

export function parseLocalDate(iso: string): Date {
  if (!iso) return new Date(0);
  const parts = iso.split('-');
  if (parts.length !== 3) return new Date(0);
  // Use local time to avoid UTC offset shifting the date
  return new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]));
}
