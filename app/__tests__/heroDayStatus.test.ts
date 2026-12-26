import { daysUntil, heroDayStatus } from '../src/utils/date';

describe('heroDayStatus', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date(2026, 11, 26, 12, 0, 0));
  });
  afterEach(() => jest.useRealTimers());

  it('counts whole calendar days', () => {
    expect(daysUntil('2026-12-26')).toBe(0);
    expect(daysUntil('2026-12-27')).toBe(1);
    expect(daysUntil('2026-12-25')).toBe(-1);
    expect(daysUntil('2026-12-27T00:00:00.000Z')).toBe(1);
  });

  it('trip: ongoing only between start and end, inclusive', () => {
    expect(heroDayStatus('2026-12-27', '2026-12-30')).toEqual({ dayCount: 1, dayLabel: 'Days to go', statusOnly: false });
    expect(heroDayStatus('2026-12-26', '2026-12-30').dayLabel).toBe('Ongoing');
    expect(heroDayStatus('2026-12-20', '2026-12-26').dayLabel).toBe('Ongoing');
    expect(heroDayStatus('2026-12-20', '2026-12-25')).toEqual({ dayCount: 1, dayLabel: 'Days ago', statusOnly: false });
  });

  it('counts a past trip from its end, in years after a year', () => {
    expect(heroDayStatus('2025-06-01', '2026-12-16').dayCount).toBe(10);
    expect(heroDayStatus('2025-12-01', '2025-12-10')).toEqual({ dayCount: 1, dayLabel: 'Year ago', statusOnly: false });
    expect(heroDayStatus('2024-12-01', '2024-12-10').dayLabel).toBe('Years ago');
  });

  it('event: single day', () => {
    expect(heroDayStatus('2026-12-26', null, 'Today')).toEqual({ dayCount: 0, dayLabel: 'Today', statusOnly: true });
    expect(heroDayStatus('2026-12-23', null, 'Today')).toEqual({ dayCount: 3, dayLabel: 'Days ago', statusOnly: false });
  });

  it('is blank until the date is known', () => {
    expect(heroDayStatus(undefined)).toEqual({ dayCount: 0, dayLabel: '', statusOnly: true });
  });
});
