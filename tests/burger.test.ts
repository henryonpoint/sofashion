import { describe, expect, it } from 'vitest';
import { GUESTS, love, right, TALLEST, wage, wish, type Layer } from '../src/game/burger';

describe('burger counter', () => {
  it('asks for one layer more each time, never the same twice in a row', () => { for (let k = 0; k < 200; k++) for (let r = 0; r < GUESTS; r++) { const l = wish(r); expect(l.length).toBe(2 + r); expect(l.length).toBeLessThanOrEqual(TALLEST); expect(['patty', 'egg']).toContain(l[0]); l.forEach((q, i) => { if (i) expect(q).not.toBe(l[i - 1]); }); } });
  it('likes every burger, and the one in the picture most', () => { const want: Layer[] = ['patty', 'cheese', 'tomato']; expect(love(want, want)).toBe(3); expect(love([...want, 'egg'], want)).toBe(2); expect(love(['patty', 'cheese'], want)).toBe(2); expect(love([], want)).toBe(1); expect(right(['egg', 'cheese'], want)).toBe(1); });
  it('pays between 5 and 20 coins', () => { expect(wage([1, 1, 1]).coins).toBe(8); expect(wage([3, 3, 3]).coins).toBe(17); });
});
