/**
 * planDateChange — one row per scenario in the Round 1 case matrix, plus the
 * extra pure cases (no activities, completed, times, travel legs, same day, unchanged).
 */
jest.mock('../../src/config/database', () => ({
  query: jest.fn(),
  getClient: jest.fn(),
  pool: { connect: jest.fn(), end: jest.fn() },
}));

const { planDateChange } = require('../../src/modules/trips/tripDates.service');

const D = (day) => `2026-01-${String(day).padStart(2, '0')}`;
const range = (start, end) => ({ start: D(start), end: D(end) });
const acts = (days, extra = {}) => days.map((day, index) => ({
  id: `a${day}-${index}`,
  title: `Act ${day}`,
  date: D(day),
  isCompleted: false,
  kind: 'activity',
  ...extra,
}));

const FIVE = [10, 11, 12, 13, 14];

describe('planDateChange case matrix', () => {
  const scenarios = [
    {
      name: '1 extend the end',
      old: [10, 14], next: [10, 17], days: FIVE,
      expect: { case: 'grow', needsChoice: false, defaultMode: 'none', variant: null, shiftDays: 0, stay: 5, outsideDays: [], options: [] },
    },
    {
      name: '2 start earlier',
      old: [10, 14], next: [8, 14], days: FIVE,
      expect: { case: 'grow', needsChoice: false, defaultMode: 'none', variant: null, shiftDays: -2, stay: 5, outsideDays: [], options: [] },
    },
    {
      name: '3 same length, trip moves later',
      old: [10, 14], next: [15, 19], days: FIVE,
      expect: {
        case: 'shift', needsChoice: true, defaultMode: 'shift', variant: 'once', shiftDays: 5,
        stay: 5, outsideDays: [], options: ['shift', 'keep'],
        shift: { moveCount: 5, outsideCount: 0, stay: 5 },
        keep: { moveCount: 0, outsideCount: 5, stay: 0 },
      },
    },
    {
      name: '4 shorten the end',
      old: [10, 14], next: [10, 12], days: FIVE,
      expect: {
        case: 'partial', needsChoice: true, defaultMode: 'keep', variant: 'count', shiftDays: 0,
        stay: 3, outsideDays: [13, 14], options: ['keep'],
        keep: { moveCount: 0, outsideCount: 2, stay: 3 },
      },
    },
    {
      name: '5 start later',
      old: [10, 14], next: [12, 14], days: FIVE,
      expect: {
        case: 'partial', needsChoice: true, defaultMode: 'keep', variant: 'count', shiftDays: 2,
        stay: 3, outsideDays: [10, 11], options: ['keep'],
      },
    },
    {
      name: '6 shrink both sides',
      old: [10, 14], next: [11, 13], days: FIVE,
      expect: {
        case: 'partial', needsChoice: true, defaultMode: 'keep', variant: 'count', shiftDays: 1,
        stay: 3, outsideDays: [10, 14], options: ['keep'],
      },
    },
    {
      name: '7 both dates, new length, overlap',
      old: [10, 14], next: [12, 20], days: FIVE,
      expect: {
        case: 'partial', needsChoice: true, defaultMode: 'keep', variant: 'two', shiftDays: 2,
        stay: 3, outsideDays: [10, 11], options: ['keep', 'shift'],
        keep: { stay: 3, outsideCount: 2, moveCount: 0 },
        shift: { stay: 5, outsideCount: 0, moveCount: 5, shiftDays: 2 },
      },
    },
    {
      name: '8 completely new dates',
      old: [10, 14], next: [18, 21], days: FIVE,
      expect: {
        case: 'disjoint', needsChoice: true, defaultMode: 'shift', variant: 'once', shiftDays: 8,
        stay: 4, outsideDays: [22], options: ['shift', 'keep'],
        shift: { moveCount: 5, outsideCount: 1, stay: 4 },
        keep: { moveCount: 0, outsideCount: 5 },
      },
    },
  ];

  it.each(scenarios)('$name', ({ old, next, days, expect: expected }) => {
    const plan = planDateChange(range(old[0], old[1]), range(next[0], next[1]), acts(days));
    expect(plan.case).toBe(expected.case);
    expect(plan.needsChoice).toBe(expected.needsChoice);
    expect(plan.defaultMode).toBe(expected.defaultMode);
    expect(plan.variant).toBe(expected.variant);
    expect(plan.shiftDays).toBe(expected.shiftDays);
    expect(plan.stay).toBe(expected.stay);
    expect(plan.blocked).toBeNull();
    expect(plan.outside.map((item) => item.date)).toEqual(expected.outsideDays.map(D));
    expect(plan.options.map((option) => option.mode)).toEqual(expected.options);
    if (expected.shift) {
      expect(plan.options.find((option) => option.mode === 'shift')).toMatchObject(expected.shift);
    }
    if (expected.keep) {
      expect(plan.options.find((option) => option.mode === 'keep')).toMatchObject(expected.keep);
    }
  });
});

describe('planDateChange extra cases', () => {
  const old = range(10, 14);

  it('no activities → none, no question', () => {
    const plan = planDateChange(old, range(15, 19), []);
    expect(plan).toMatchObject({ case: 'none', needsChoice: false, defaultMode: 'none', variant: null, blocked: null });
  });

  it('all completed and still inside → none, no question', () => {
    const plan = planDateChange(old, range(10, 16), acts(FIVE, { isCompleted: true }));
    expect(plan).toMatchObject({ case: 'none', needsChoice: false, blocked: null, stay: 0 });
  });

  it('a completed activity would fall outside → blocked, nothing to choose', () => {
    const activities = [
      ...acts([10], { isCompleted: true, title: 'Done breakfast' }),
      ...acts([12, 13]),
    ];
    const plan = planDateChange(old, range(12, 14), activities);
    expect(plan.needsChoice).toBe(false);
    expect(plan.blocked.code).toBe('DATES_CONFLICT_COMPLETED');
    expect(plan.blocked.activities.map((item) => item.date)).toEqual([D(10)]);
    expect(plan.options).toEqual([]);
  });

  it('an activity with a time and one without both move; the time is kept', () => {
    const activities = [
      { id: 'timed', title: 'Cruise', date: D(10), time: '10:00:00', isCompleted: false, kind: 'activity' },
      { id: 'open', title: 'Free afternoon', date: D(11), time: null, isCompleted: false, kind: 'activity' },
    ];
    const frozen = activities.map((activity) => ({ ...activity }));
    const plan = planDateChange(old, range(15, 19), activities);
    expect(plan.options.find((option) => option.mode === 'shift').moveCount).toBe(2);
    expect(activities).toEqual(frozen);
    expect(activities[0].time).toBe('10:00:00');
  });

  it('a travel leg is movable, the same as any other activity', () => {
    const plan = planDateChange(old, range(15, 19), [
      { id: 'leg', title: 'Flight', date: D(10), isCompleted: false, kind: 'travel' },
    ]);
    expect(plan.case).toBe('shift');
    expect(plan.options.find((option) => option.mode === 'shift').moveCount).toBe(1);
  });

  it('several activities on one day move together', () => {
    const plan = planDateChange(old, range(15, 19), [
      { id: 'm', title: 'Morning', date: D(10), isCompleted: false },
      { id: 'a', title: 'Afternoon', date: D(10), isCompleted: false },
      { id: 'e', title: 'Evening', date: D(12), isCompleted: false },
    ]);
    expect(plan.options.find((option) => option.mode === 'shift')).toMatchObject({ moveCount: 3, outsideCount: 0 });
  });

  it('dates unchanged → none, no question', () => {
    const plan = planDateChange(old, range(10, 14), acts(FIVE));
    expect(plan).toMatchObject({ case: 'none', needsChoice: false, defaultMode: 'none', shiftDays: 0, variant: null });
  });

  it('same length moved earlier asks once and defaults to shift', () => {
    const plan = planDateChange(range(15, 19), range(10, 14), acts([15, 16, 17, 18, 19]));
    expect(plan).toMatchObject({ case: 'shift', needsChoice: true, defaultMode: 'shift', variant: 'once', shiftDays: -5 });
    expect(plan.options.find((option) => option.mode === 'shift')).toMatchObject({ moveCount: 5, outsideCount: 0, shiftDays: -5 });
  });

  it('shorten that still covers every activity saves with no question (R5)', () => {
    const plan = planDateChange(old, range(10, 12), acts([10, 11, 12]));
    expect(plan).toMatchObject({ case: 'partial', needsChoice: false, defaultMode: 'none', variant: null, outside: [] });
  });

  it('a completed activity is not counted as outside and is not in the shift', () => {
    const plan = planDateChange(old, range(15, 19), [
      { id: 'done', title: 'Done', date: D(10), isCompleted: true },
      { id: 'open', title: 'Open', date: D(11), isCompleted: false },
    ]);
    expect(plan.blocked).toBeTruthy();
  });

  it('unchanged dates are not blocked when a completed activity is already outside', () => {
    const plan = planDateChange(old, range(10, 14), [
      { id: 'done', title: 'Done', date: D(9), isCompleted: true },
    ]);
    expect(plan).toMatchObject({ case: 'none', needsChoice: false, blocked: null });
  });

  it('a one-day trip that moves asks once and defaults to shift', () => {
    const plan = planDateChange(range(10, 10), range(11, 11), acts([10]));
    expect(plan).toMatchObject({
      case: 'shift', needsChoice: true, defaultMode: 'shift', variant: 'once', shiftDays: 1,
    });
    expect(plan.options.find((option) => option.mode === 'shift')).toMatchObject({ moveCount: 1, outsideCount: 0 });
  });

  it('ranges that share an endpoint still overlap, so a longer trip is two choices', () => {
    const plan = planDateChange(range(10, 14), range(14, 20), acts(FIVE));
    expect(plan.case).toBe('partial');
    expect(plan.variant).toBe('two');
    expect(plan.defaultMode).toBe('keep');
    expect(plan.options.map((option) => option.mode)).toEqual(['keep', 'shift']);
  });

  it('a different length that starts the day after the old end is disjoint', () => {
    const plan = planDateChange(range(10, 14), range(15, 16), acts(FIVE));
    expect(plan).toMatchObject({ case: 'disjoint', needsChoice: true, defaultMode: 'shift', variant: 'once', shiftDays: 5 });
    const shift = plan.options.find((option) => option.mode === 'shift');
    expect(shift.outsideCount).toBeGreaterThan(0);
    expect(shift.moveCount).toBe(5);
  });

  it('completed stays covered while the open activities are the ones that move', () => {
    const plan = planDateChange(range(10, 14), range(10, 12), [
      { id: 'done', title: 'Done', date: D(10), isCompleted: true },
      { id: 'open', title: 'Open', date: D(14), isCompleted: false },
    ]);
    expect(plan.blocked).toBeNull();
    expect(plan.variant).toBe('count');
    expect(plan.outside.map((item) => item.id)).toEqual(['open']);
    expect(plan.stay).toBe(0);
  });
});
