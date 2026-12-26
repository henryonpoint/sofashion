import { describe, expect, it } from 'vitest';
import { along, ARENA, bumpers, COASTER, drive, FLUME, gondola, height, lean, near, pour, prizes, PEGS, rival, ringPrize, roll, side, spin, speed, STEPS, stir, strike, strikePrize, SWING, target, toss, track, turn, WHEEL, type Run } from '../src/game/rides';

const V = (a: number[], b: number[]): number => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);
describe.each([['coaster', COASTER], ['flume', FLUME]] as const)('%s', (name, def) => {
  const k = track(def);
  it('is one smooth closed line above the ground', () => { for (let i = 0; i < STEPS; i++) { const a = k.spots[i]!; const b = k.spots[(i + 1) % STEPS]!; expect(V(a.p, b.p)).toBeLessThan(k.step * 1.3); expect(V(a.t, b.t), `bend at ${i} ${a.p}`).toBeLessThan(0.3); expect(V(a.u, b.u), `lean at ${i} ${a.p}`).toBeLessThan(0.3); expect(a.p[1]).toBeGreaterThan(0.35); expect(Math.abs(a.t[0] * a.u[0] + a.t[1] * a.u[1] + a.t[2] * a.u[2])).toBeLessThan(1e-6); expect(Math.hypot(...side(a))).toBeCloseTo(1); } });
  it('climbs slowly, then runs, and comes home the same at any frame rate', () => {
    const time = (dt: number): [number, number] => { const r: Run = { s: 0, wait: 0, v: 0 }; let t = 0; let top = 0; while (!roll(k, r, dt) && t < 200) { t += dt; top = Math.max(top, r.v); } return [t, top]; };
    const [a, v] = time(1 / 60); const [b] = time(1 / 20); expect(Math.abs(a - b)).toBeLessThan(1.5); expect(a).toBeGreaterThan(20); expect(a).toBeLessThan(65); expect(v).toBeGreaterThan(name === 'coaster' ? 8 : 5); expect(speed(k, (k.lift[0] + k.lift[1]) / 2)).toBeLessThan(2); expect(k.drop).toBeGreaterThan(k.lift[1]);
  });
  it('never touches itself', () => { const gap = Math.round(3.5 / k.step); for (let i = 0; i < STEPS; i += 2) for (let j = i + gap; j < STEPS - Math.max(0, gap - i); j += 2) expect(V(k.spots[i]!.p, k.spots[j]!.p), `${k.spots[i]!.p} ${k.spots[j]!.p}`).toBeGreaterThan(0.95); });
});
describe('rides', () => {
  it('the loop turns her over once and sets her upright again', () => { const k = track(COASTER); const mid = (k.loop![0] + k.loop![1]) / 2; expect(along(k, mid).u[1]).toBeLessThan(-0.9); expect(along(k, k.loop![0] - 1.5).u[1]).toBeGreaterThan(0.6); expect(along(k, k.loop![1] + 1.5).u[1]).toBeGreaterThan(0.6); expect(along(k, 0).u[1]).toBeGreaterThan(0.97); });
  it('the wheel stops at the top when asked and goes on by itself', () => { const w = { a: 0, v: 0, ask: true, held: 0, mine: 3 }; let t = 0; while (!w.held && t < 60) { turn(w, 1 / 30); t += 1 / 30; } for (let i = 0; i < 40; i++) turn(w, 1 / 30); expect(height(gondola(w, 3))).toBeGreaterThan(0.995); for (let i = 0; i < 30 * 30; i++) turn(w, 1 / 30); expect(w.ask).toBe(false); expect(height(gondola(w, 3))).toBeLessThan(0.7); expect(WHEEL.r + 1).toBeLessThan(WHEEL.y); });
  it('chairs lean out with speed, never too far', () => { const s = { a: 0, w: 0, want: 1 }; for (let i = 0; i < 600; i++) spin(s, 1 / 30); expect(lean(0)).toBeCloseTo(0); expect(lean(s.w)).toBeGreaterThan(0.5); expect(lean(s.w)).toBeLessThan(0.9); expect(SWING.top - SWING.chain).toBeGreaterThan(1); });
  it('bumper cars stay in the ring and bump gently', () => { const l = bumpers(5); let n = 0; let r = 1; const chance = (): number => (r = r * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 3000; i++) { for (const h of drive(l, [Math.sin(i / 40), Math.cos(i / 55)], 1 / 30, chance)) { n++; expect(h.k).toBeLessThan(6); } for (const c of l) { expect(Math.abs(c.x)).toBeLessThan(ARENA.w / 2); expect(Math.abs(c.z)).toBeLessThan(ARENA.d / 2); } } expect(n).toBeGreaterThan(20); });
  it('the golden ring comes by once a turn', () => { expect(near(1, 0, 1)).toBe(1); expect(near(1 + Math.PI, 0, 1)).toBe(0); });
});
describe('fair games', () => {
  it('every try wins, and good ones win bigger', () => {
    const got = new Set<number>(); for (let dy = 20; dy < 260; dy += 15) for (const dx of [-90, -40, 0, 40, 90]) { const q = toss(0, dx, dy); got.add(q.peg); expect(Math.abs(q.x)).toBeLessThan(0.9); } expect(got.size).toBeGreaterThan(6); expect(ringPrize([-1, -1, -1])).toBe(0); expect(ringPrize([0, 1, PEGS.length - 1])).toBe(2);
    expect(strikePrize(strike(1))).toBe(2); expect(strikePrize(strike(0))).toBe(0); let k = 0; let t = 0; while (k < 1 && t < 60) { k += pour(target(t), t, 1 / 30); t += 1 / 30; } expect(t).toBeLessThan(10); expect(rival(0, t)).toBeLessThan(1); k = 0; t = 0; while (k < 1 && t < 90) { k += pour(3, t, 1 / 30); t += 1 / 30; } expect(t).toBeLessThan(40);
    const l = [['a', 'b'], ['c', 'd'], ['e', 'f']]; expect(prizes(l, 2, () => false)).toEqual(['e', 'f', 'c']); expect(prizes(l, 0, (i) => i === 'a')).toEqual(['b', 'c', 'd']); expect(prizes(l, 1, () => true)).toHaveLength(3);
  });
  it('turning the finger spins sugar either way', () => { expect(stir(null, 1, 0)[1]).toBe(0); expect(stir(3.1, -1, -0.05)[1]).toBeLessThan(0.2); expect(stir(0, 0, 1)[1]).toBeGreaterThan(0.8); });
});
