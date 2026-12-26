import { describe, expect, it } from 'vitest';
import { addStem, EMPTY, has, inSeason, makeOrder, matches, MOST, pay, STEMS, undoStem, vaseColors } from '../src/game/bouquet';
import { SEASONS } from '../src/game/save';

describe('bouquets', () => {
  it('every season has enough flowers and leaves', () => { expect(new Set(STEMS.map((s) => s.id)).size).toBe(STEMS.length); for (const s of SEASONS) { const l = inSeason(s); expect(l.filter((q) => !q.green).length).toBeGreaterThanOrEqual(8); expect(l.filter((q) => q.green).length).toBeGreaterThanOrEqual(3); } });
  it('an order can always be filled, with room to spare', () => {
    for (const s of SEASONS) for (let i = 0; i < 60; i++) {
      const o = makeOrder(s); expect(new Set(o.want.map(([id]) => id)).size).toBe(3); expect(o.want.reduce((n, [, k]) => n + k, 0)).toBeLessThanOrEqual(MOST); for (const [id] of o.want) expect(inSeason(s).some((q) => q.id === id)).toBe(true);
      let b = { ...EMPTY, paper: o.paper, ribbon: o.ribbon }; expect(matches(b, o)).toBe(false); expect(pay(b, o).coins).toBeGreaterThan(0); for (const [id, n] of o.want) for (let k = 0; k < n; k++) b = { ...b, ...addStem(b, id) }; expect(matches(b, o)).toBe(true); expect(pay(b, o)).toEqual({ coins: 18, stars: 1 });
    }
  });
  it('stops when it is full, and undo takes the last one out', () => { let b = EMPTY; for (let i = 0; i < 30; i++) b = addStem(b, 'red'); expect(has(b, 'red')).toBe(MOST); expect(undoStem(b).stems.length).toBe(MOST - 1); expect(undoStem(EMPTY).stems).toEqual([]); expect(vaseColors(EMPTY).a).toMatch(/^#/); expect(vaseColors({ stems: ['red', 'mist', 'sun', 'sun'], paper: 0, ribbon: 0 }).a).toBe('#ffb81f'); });
});
