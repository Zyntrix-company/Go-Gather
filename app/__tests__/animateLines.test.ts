import { animateLinesStream } from '../src/utils/animateTextStream';

describe('animateLinesStream', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('reveals one line per tick, ends exactly on the full text', () => {
    const calls: [string, boolean][] = [];
    animateLinesStream('a\nb\nc', (p, d) => calls.push([p, d]), 100);
    jest.advanceTimersByTime(1000);
    expect(calls.map(c => c[0])).toEqual(['a\n', 'a\nb\n', 'a\nb\nc']);
    expect(calls.map(c => c[1])).toEqual([false, false, true]);
  });
  it('can be cancelled', () => {
    const cb = jest.fn();
    const cancel = animateLinesStream('a\nb', cb, 100);
    cancel();
    jest.advanceTimersByTime(1000);
    expect(cb).not.toHaveBeenCalled();
  });
});
