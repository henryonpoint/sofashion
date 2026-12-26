import { expect, it } from 'vitest';
import { FOLDS, Milk, MILKS, praise, turns } from '../src/game/latte';

const at = (m: Milk, x: number, y: number): number[] => { const o = new Uint8Array(m.n * m.n * 4); m.paint(o); const k = (Math.floor((y + 1) / 2 * m.n) * m.n + Math.floor((x + 1) / 2 * m.n)) * 4; return [...o.slice(k, k + 3)]; };
it('pours where she draws and leaves the rest coffee', () => { const m = new Milk(64); m.stroke('pour', [-0.3, 0], [0.3, 0], 1, MILKS[0].c); expect(at(m, 0, 0)[2]).toBeGreaterThan(200); expect(at(m, 0, 0.8)[2]).toBeLessThan(120); expect(m.full).toBeGreaterThan(0.02); });
it('new milk pushes the old outwards', () => { const m = new Milk(96); m.drop(0, 0, 0.2, MILKS[0].c); m.drop(0, 0, 0.2, MILKS[1].c); expect(at(m, 0, 0)).toEqual([255, 157, 184]); expect(at(m, 0.25, 0)[2]).toBeGreaterThan(200); });
it('the stick pulls milk along', () => { const m = new Milk(96); m.drop(0, 0, 0.2, MILKS[0].c); const was = at(m, 0.3, 0)[2]!; for (let i = 0; i < 8; i++) m.pull(i * 0.05, 0, i * 0.05 + 0.05, 0); expect(at(m, 0.3, 0)[2]).toBeGreaterThan(was + 40); });
it('every repeat stays in the cup', () => { for (const f of FOLDS) { const t = turns(f); expect(t.length).toBe(f); for (const g of t) expect(Math.hypot(...g([0.3, 0.6]))).toBeCloseTo(Math.hypot(0.3, 0.6)); } });
it('always finds something nice to say', () => { for (const full of [0, 0.2, 1]) for (const kinds of [1, 4]) expect(praise({ full, kinds }).coins).toBeGreaterThanOrEqual(5); });
