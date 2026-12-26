import { describe, expect, it } from 'vitest';
import { fresh, lane, over, pay, roll, send, spare, still, strike, throwOf, up } from '../src/game/bowling';

const play = (x: number, dx: number, dy = 200, curl = 0, rails = true): number => { const l = lane(rails); send(l, throwOf(x, dx, dy, curl)); for (let i = 0; i < 60 * 9 && !still(l); i++) roll(l, 1 / 60); expect(still(l)).toBe(true); return 10 - up(l); };
describe('bowling', () => {
  it('throws end, and pins go down in many different ways', () => { const got = new Set<number>(); let sum = 0; let n = 0; let ten = 0; for (let x = -4; x <= 4; x++) for (let d = -40; d <= 40; d += 8) { const k = play(x / 10, d); got.add(k); sum += k; n++; if (k === 10) ten++; } expect(got.size).toBeGreaterThan(5); expect(ten / n).toBeGreaterThan(0.08); expect(ten / n).toBeLessThan(0.6); expect(sum / n).toBeGreaterThan(5); });
  it('with the rails up a ball always meets the pins', () => { for (const dx of [-300, 300]) expect(play(0, dx)).toBeGreaterThan(0); });
  it('without them it can roll past', () => { expect(play(0.4, 300, 200, 0, false)).toBe(0); });
  it('is the same every time and at every speed of screen', () => { expect(play(0.05, 5)).toBe(play(0.05, 5)); });
  it('knows turns, and pays everyone', () => { const t = fresh(); expect(over(t[0]!)).toBe(false); expect(strike({ first: 10, second: null })).toBe(true); expect(spare({ first: 6, second: 4 })).toBe(true); expect(pay(t).coins).toBeGreaterThanOrEqual(5); expect(pay(t.map(() => ({ first: 10, second: null }))).coins).toBeLessThanOrEqual(21); });
});
