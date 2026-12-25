import { describe, expect, it } from 'vitest';
import { shelfOf } from '../src/game/catalog';
import { addItem, copyItem, nudgeItem, removeItem, swapItem, turnItem } from '../src/game/commands';
import { autoPlace, footprint } from '../src/game/placement';
import { cozyOf, facing, measured, nooks, settleRest, takesRest } from '../src/game/rest';
import type { ItemDef, Placed, RoomDef, RoomState } from '../src/game/types';
import { items } from './data';

const defs: Record<string, ItemDef> = Object.fromEntries(items.map((d) => [d.id, d])); const seats = items.filter(takesRest); const soft = items.filter((d) => cozyOf(d) === 'lean' || cozyOf(d) === 'lie');
const face = { id: 'x', col: 0 }; const empty: RoomState = { wall: face, floor: face, window: face, curtain: face, door: face, mood: face, items: [] }; const room = { id: 't', w: 7, d: 6, h: 3, window: { x: 0, y: 1.5, w: 0, h: 0 }, door: { x: 0, w: 0, h: 0 }, start: empty, spawn: [0, 0] } as unknown as RoomDef;
const put = (id: string, item: string, o: Partial<Placed> = {}): Placed => ({ id, item, col: 0, rot: 0, x: 0, y: 0, z: 0, ...o }); const drop = (r: RoomState, id: string, item: string): RoomState => addItem(r, put(id, item, autoPlace(room, r, defs, defs[item]!)!)); const get = (r: RoomState, id: string): Placed => r.items.find((i) => i.id === id)!;

describe('pillows and throws', () => {
  it('every seat and bed was measured (else run node tools/rests.cjs)', () => { for (const d of seats) expect(measured(d.id), d.id).toBe(true); expect(seats.length).toBeGreaterThan(130); });
  it('every sofa and bed takes a pillow, and stays the thing it lies on', () => {
    const big = seats.filter((d) => ['sofa', 'bed'].includes(shelfOf(d)[1] || shelfOf(d)[0])); expect(big.length).toBeGreaterThan(50);
    for (const d of big) { const l = nooks(d, defs['pillow-linen']!, 0); expect(l.length, d.id).toBeGreaterThan(0); for (const n of l) { expect(Math.abs(n.x), d.id).toBeLessThan(d.size[0] / 2); expect(Math.abs(n.y - d.seats![0]!.p[1]), d.id).toBeLessThan(0.2); } }
  });
  it('a tapped pillow goes to the sofa, one after another, each in its own place', () => {
    for (const s of ['coast-sofa', 'mid-sofa', 'velvet-sofa', 'dune-sofa']) { let r = addItem(empty, put('s', s)); for (let i = 0; i < 4; i++) r = drop(r, `p${i}`, 'pillow-velvet'); const l = r.items.filter((i) => i.on === 's'); expect(l.length, s).toBeGreaterThanOrEqual(3); expect(new Set(l.map((i) => `${i.x} ${i.z}`)).size).toBe(l.length); if (s !== 'mid-sofa') expect(Math.sign(l[0]!.x), s).not.toBe(Math.sign(l[1]!.x)); }
  });
  it('a bed throw lies over the foot of the bed', () => { for (const b of ['paris-bed', 'quiet-bed', 'cloud-bed', 'mid-bed']) { const r = drop(addItem(empty, put('b', b)), 't', 'throw-bed-knit'); const t = get(r, 't'); expect(t.on, b).toBe('b'); expect(t.z, b).toBeGreaterThan(0.1); } });
  it('without a seat they still find a place', () => { for (const d of soft) expect(autoPlace(room, empty, defs, d), d.id).toBeTruthy(); });
  it('can be turned, copied, nudged and changed where they lie', () => {
    let r = drop(addItem(empty, put('s', 'coast-sofa', { rot: 1, x: -2 })), 'p', 'pillow-linen'); const p = get(r, 'p'); r = turnItem(room, r, defs, 'p'); expect(get(r, 'p').on).toBe('s'); expect(get(r, 'p').rot).toBe(1);
    const c = copyItem(room, r, defs, 'p')!; expect(get(c.room, c.id).on).toBe('s'); expect([get(c.room, c.id).x, get(c.room, c.id).z]).not.toEqual([get(r, 'p').x, get(r, 'p').z]);
    const back = addItem(removeItem(r, 'p'), p); const n = nudgeItem(room, back, defs, 'p', 0, p.x < 0 ? -0.05 : 0.05); expect(get(n, 'p')).not.toEqual(p); expect(get(n, 'p').on).toBe('s');
    const w = swapItem(room, back, defs, 'p', 'pillow-flower')!; expect(get(w, 'p').on).toBe('s'); expect(get(w, 'p').item).toBe('pillow-flower');
  });
  it('pillows come along when the sofa changes, and are put away with it', () => { const r = drop(addItem(empty, put('s', 'coast-sofa')), 'p', 'pillow-linen'); const n = swapItem(room, r, defs, 's', 'mid-sofa')!; expect(get(n, 'p').on).toBe('s'); expect(removeItem(r, 's').items).toHaveLength(0); });
  it('a pillow lands where it is dropped, not inside the back or another pillow', () => {
    const r = addItem(empty, put('s', 'coast-sofa')); const d = defs['pillow-linen']!; const a = settleRest(r, defs, d, 's', 0, 0.5, 0.2)!; expect(Math.abs(a.x - 0.5)).toBeLessThan(0.1); const q = addItem(r, put('a', d.id, { on: 's', x: a.x, y: a.y, z: a.z })); const b = settleRest(q, defs, d, 's', 0, 0.5, 0.2)!; expect(Math.hypot(a.x - b.x, a.z - b.z)).toBeGreaterThan(0.09); expect(facing(defs['coast-sofa']!, 0.5, 0.2)).toBe(0); expect(footprint(d, 1)[0]).toBe(d.size[2]);
  });
  it('other small things stay on tables when tapped', () => { const r = addItem(addItem(empty, put('s', 'coast-sofa')), put('t', 'sweet-dresser', { z: -2 })); expect(autoPlace(room, r, defs, defs['perfume']!)!.on).toBe('t'); });
});
