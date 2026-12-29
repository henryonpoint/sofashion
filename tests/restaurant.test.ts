import { expect, it } from 'vitest';
import { STARS, starred, starsOf } from '../src/game/restaurant';
import { fresh, openSave } from '../src/game/save';

it('gives stars for served tables and never takes one away', () => {
  let n = 0; for (let i = 0; i < 60; i++) { expect(starsOf(i)).toBeGreaterThanOrEqual(n); n = starsOf(i); } expect(n).toBe(3); expect(starsOf(0, true)).toBe(3);
  for (const s of STARS.slice(1)) { expect(starred(s.need - 1, s.need)).toBe(s); expect(starred(s.need, s.need + 1)).toBeNull(); }
});
it('opens worlds saved before the restaurant was there', () => {
  const old = JSON.parse(JSON.stringify(fresh())) as Record<string, unknown>; delete old.chef; expect(openSave(JSON.stringify(old)).chef).toBe(0);
});
