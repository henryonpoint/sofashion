import { describe, expect, it } from 'vitest';
import { GAP, into, lay, type Laid, type Thing, type Top } from '../src/game/tabletop';

const isle: Top = { x: 0, z: 0, hw: 0.6, hd: 0.35, oval: false }; const loft: Thing[] = [{ id: 'bowl', x: -0.3, z: 0, a: 0.19, b: 0.18 }, { id: 'books', x: 0.25, z: 0, a: 0.17, b: 0.135 }];
/** Everything as it stands after the plate is there: nothing in anything, nothing over the edge. */
const sound = (t: Top, l: Laid, things: Thing[]): void => {
  const now = things.flatMap((k) => { const m = l.moves.get(k.id); return m === null ? [] : [m ?? k]; }); for (const k of now) expect(into(l.at, k), k.id).toBeLessThanOrEqual(-GAP + 1e-9);
  for (const [id, m] of l.moves) if (m) { expect(Math.abs(m.x - t.x) + m.a, id).toBeLessThanOrEqual(t.hw + 1e-6); expect(Math.abs(m.z - t.z) + m.b, id).toBeLessThanOrEqual(t.hd + 1e-6); }
  for (const a of now) for (const b of now) if (a !== b && l.moves.has(a.id)) expect(Math.abs(a.x - b.x) >= a.a + b.a || Math.abs(a.z - b.z) >= a.b + b.b, `${a.id} ${b.id}`).toBe(true);
};
describe('laying the table', () => {
  it('takes a free place close by and moves nothing', () => { const l = lay({ ...isle, hw: 1.2 }, { x: 0.8, z: 0.1 }, 0.17, loft)!; expect(l.moves.size).toBe(0); expect(l.at.x).toBeCloseTo(0.8, 1); sound({ ...isle, hw: 1.2 }, l, loft); });
  it('makes room on a full little island', () => { for (const r of [0.15, 0.2, 0.24, 0.28]) { const l = lay(isle, { x: -0.33, z: 0.18 }, r, loft)!; expect(l, String(r)).toBeTruthy(); sound(isle, l, loft); } });
  it('lays a second plate beside the first', () => { const a = lay(isle, { x: -0.33, z: 0.18 }, 0.17, loft)!; const left = loft.flatMap((k) => { const m = a.moves.get(k.id); return m === null ? [] : [m ?? k]; }); const b = lay(isle, { x: 0.33, z: 0.18 }, 0.14, left, [a.at])!; expect(Math.hypot(a.at.x - b.at.x, a.at.z - b.at.z)).toBeGreaterThan(0.31); sound(isle, b, left); });
  it('keeps a plate on a round table', () => { const t: Top = { x: 1, z: 1, hw: 0.6, hd: 0.6, oval: true }; const l = lay(t, { x: 1.5, z: 1.5 }, 0.2, [])!; expect(Math.hypot(l.at.x - 1, l.at.z - 1) + 0.2).toBeLessThan(0.61); });
  it('says so when there is no room beside another plate', () => { expect(lay({ ...isle, hw: 0.2, hd: 0.2 }, { x: 0, z: 0 }, 0.17, [], [{ x: 0, z: 0, r: 0.17 }])).toBeNull(); });
});
