import { describe, expect, it } from 'vitest';
import { raised, rankOf, TITLES } from '../src/game/doctor';

describe('her work at the hospital', () => {
  it('moves her up with the people she has helped', () => { for (const [i, t] of TITLES.entries()) { expect(rankOf(t.need)).toBe(i); if (i) { expect(rankOf(t.need - 1)).toBe(i - 1); expect(raised(t.need - 1, t.need)).toBe(t); expect(raised(t.need, t.need + 1)).toBeNull(); } } });
  it('opens everything in Free Play', () => { expect(rankOf(0, true)).toBe(TITLES.length - 1); });
});
