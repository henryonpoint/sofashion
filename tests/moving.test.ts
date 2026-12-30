import { describe, expect, it } from 'vitest';
import { alike, goesWith, SHELVES, shelfOf, shelvesFor, toggled, usedNow } from '../src/game/catalog';
import { addItem, copyItem, moveItem, nudgeItem, restyle, sendItem, swapItem, wear } from '../src/game/commands';
import { footprint, freeFloor, glideFloor, glideWall, surfacesOf, worldPose } from '../src/game/placement';
import { openSave } from '../src/game/save';
import { ROOM_KINDS } from '../src/game/styles';
import type { ItemDef, Placed, RoomDef, RoomState } from '../src/game/types';
import { items, json } from './data';

const defs = Object.fromEntries(items.map((d) => [d.id, d])); const room = { ...json<RoomDef>('src/data/rooms/dorm.json'), ...json<Record<string, Partial<RoomDef>>>('src/data/rooms-before.json')['dorm-cozy'], gaps: [], clear: [] } as RoomDef; const empty: RoomState = { ...room.start, items: [] };
const put = (id: string, item: string, more: Partial<Placed> = {}): Placed => ({ id, item, col: 0, rot: 0, x: 0, y: 0, z: 0, ...more }); const with_ = (...l: Placed[]): RoomState => ({ ...empty, items: l });

describe('gliding over the floor', () => {
  const sofa = defs['block-sofa']!; const [w, d] = footprint(sofa, 0);
  it('goes exactly where the finger is when nothing is near', () => { const g = glideFloor(room, empty, defs, sofa, 0, 0.613, 0.337); expect(g).toMatchObject({ x: 0.613, y: 0.337, free: true, guides: [] }); });
  it('slides along a wall and never leaves the room', () => { for (let x = -3; x <= 3; x += 0.13) { const g = glideFloor(room, empty, defs, sofa, 0, x, -9); expect(g.y).toBeCloseTo(-room.d / 2 + d / 2); expect(Math.abs(g.x)).toBeLessThanOrEqual(room.w / 2 - w / 2 + 1e-6); expect(g.free).toBe(true); } });
  it('lines up with the middle and the edge of a neighbor, and shows a line', () => {
    const r = with_(put('t', 'tulip-table', { x: 0.4, z: 0.9 })); const [, td] = footprint(defs['tulip-table']!, 0); const g = glideFloor(room, r, defs, sofa, 0, 0.45, 0.9 - (td + d) / 2 - 0.05); expect(g.x).toBeCloseTo(0.4); expect(g.y).toBeCloseTo(0.9 - (td + d) / 2); expect(g.free).toBe(true); expect(g.guides).toHaveLength(2);
    expect(freeFloor(room, r, defs, sofa, 0, g.x, g.y)).toBe(true);
  });
  it('finds the nearest free place when something is in the way', () => { const r = with_(put('t', 'cloud-bed', { x: 0, z: 0 })); for (const [x, z] of [[0, 0], [0.5, 0.3], [-0.7, -0.4]] as const) { const g = glideFloor(room, r, defs, defs.pouf!, 0, x, z); expect(g.free).toBe(false); expect(g.ok).toBe(true); expect(freeFloor(room, r, defs, defs.pouf!, 0, g.x, g.y)).toBe(true); } });
  it('kitchen units of every width click into one run', () => {
    const run = ['kit-base', 'kit-sink', 'kit-drawers', 'kit-wide']; const q: RoomDef = { ...room, w: 4.6, d: 5.2, door: { ...room.door, w: 0 } }; let r = empty; let x = -2.3;
    run.forEach((id, i) => { const u = defs[id]!; const g = glideFloor(q, r, defs, u, 0, x + u.size[0] / 2 + (i ? 0.15 : 0), -2.22); expect(g.free).toBe(true); expect(g.x - u.size[0] / 2).toBeCloseTo(x); expect(g.y).toBeCloseTo(-2.6 + u.size[2] / 2); r = addItem(r, put(id, id, { x: g.x, z: g.y })); x += u.size[0]; });
  });
});
describe('gliding over a wall', () => {
  const art = defs.landscape!;
  it('hangs in the middle above the sofa', () => { const r = with_(put('s', 'block-sofa', { rot: 1, x: -room.w / 2 + 0.45, z: 0.3 })); const g = glideWall(room, r, defs, art, 'left', 0.36, 1.7); expect(g.x).toBeCloseTo(0.3); expect(g.guides.length).toBeGreaterThan(0); });
  it('lines up with a picture beside it and leaves a small gap', () => { const r = with_(put('p', 'landscape', { wall: 'left', x: -0.8, y: 1.6 })); const g = glideWall(room, r, defs, art, 'left', -0.8 + art.size[0] + 0.12, 1.65); expect(g.y).toBeCloseTo(1.6); expect(g.x).toBeCloseTo(-0.8 + art.size[0] + 0.08); });
  it('never covers the window or the door', () => { for (const x of [room.window.x, room.door.x]) { const g = glideWall(room, empty, defs, art, 'back', x, 1.5); expect(g.free).toBe(false); if (g.ok) for (const o of [room.window, room.door]) if (o.w) expect(Math.abs(g.x - o.x) >= (o.w + art.size[0]) / 2 - 0.03 || g.y > 1.9 || g.y < 0.7).toBe(true); } });
});
describe('changing places', () => {
  const lamp = items.find((d) => d.place === 'small' && d.light)!; const top = surfacesOf(room, [put('t', 'sweet-dresser')], defs, 't')[0]!;
  it('another sofa stands with its back where the old one stood', () => { const a = defs['block-sofa']!; const r = with_(put('s', a.id, { x: 0.2, z: -room.d / 2 + a.size[2] / 2 })); for (const b of alike(a, items, true).filter((o) => o.back && o.size[0] < 2.6)) { const n = swapItem(room, r, defs, 's', b.id)!; expect(n, b.id).toBeTruthy(); const p = n.items[0]!; expect(p.id).toBe('s'); expect(p.z - b.size[2] / 2, b.id).toBeCloseTo(-room.d / 2); expect(p.x).toBeCloseTo(0.2); } });
  it('what stands on it moves along to the new one', () => { const r = with_(put('t', 'sweet-dresser', { z: 0 }), put('l', lamp.id, { on: 't', x: top.x, y: top.y, z: top.z, lit: 1 })); const n = swapItem(room, r, defs, 't', 'sideboard')!; expect(n.items).toHaveLength(2); const l = n.items.find((i) => i.id === 'l')!; expect(l.on).toBe('t'); expect(defs['sideboard']!.surfaces!.some((s) => Math.abs(s.y - l.y) < 0.02)).toBe(true); });
  it('a small thing never takes the place of a big one', () => { expect(swapItem(room, with_(put('t', 'sweet-dresser')), defs, 't', lamp.id)).toBeNull(); });
  it('her colors go along to a copy, a swap and another room', () => {
    const own = { a: { c: '#1f4a3c', f: 'velvet' as const } }; const r = restyle(with_(put('s', 'block-sofa', { x: -0.5 })), ['s'], (p) => wear(p, 0, own)); expect(r.items[0]!.own).toEqual(own); expect(copyItem(room, r, defs, 's')!.room.items[1]!.own).toEqual(own); expect(Object.values(swapItem(room, r, defs, 's', 'curve-sofa')!.items[0]!.own ?? {})).toEqual([own.a]);
    const m = sendItem(addItem(r, put('l', 'magazines', { on: 's' })), empty, room, defs, 's')!; expect(m.from.items).toHaveLength(0); expect(m.to.items.map((i) => i.id)).toEqual(['s', 'l']); expect(m.to.items[0]!.own).toEqual(own); expect(wear(r.items[0]!, 2)).toEqual({ ...put('s', 'block-sofa', { x: -0.5, col: 2 }) });
  });
  it('arrow keys move a little and stop at the wall and at furniture', () => { let r = with_(put('p', 'pouf'), put('t', 'wardrobe', { x: 1 })); r = nudgeItem(room, r, defs, 'p', -0.05, 0); expect(r.items[0]!.x).toBeCloseTo(-0.05); for (let i = 0; i < 40; i++) r = nudgeItem(room, r, defs, 'p', 0.05, 0); expect(1 - r.items[0]!.x).toBeGreaterThanOrEqual((defs.pouf!.size[0] + defs.wardrobe!.size[0]) / 2 - 0.021); for (let i = 0; i < 90; i++) r = nudgeItem(room, r, defs, 'p', -0.05, 0); expect(r.items[0]!.x).toBeCloseTo(-room.w / 2 + defs.pouf!.size[0] / 2); });
  it('rugs lie on each other, the last one on top', () => { const a = put('a', 'plain-rug'); const b = put('b', 'stripe-rug', { x: 0.4 }); const tops = (r: RoomState): number[] => ['a', 'b'].map((n) => { const p = r.items.find((i) => i.id === n)!; return worldPose(p, room, r.items, defs).y + defs[p.item]!.size[1]; }); let t = tops(with_(a, b)); expect(t[1]!).toBeGreaterThan(t[0]!); t = tops(moveItem(with_(a, b), 'a', { x: 0.1 }, true)); expect(t[0]!).toBeGreaterThan(t[1]!); expect(worldPose(b, room, [a, { ...b, x: 9 }], defs).y).toBeLessThan(0.05); });
});
describe('finding things', () => {
  it('everything has a shelf that exists, and no shelf is endless', () => { const n = new Map<string, number>(); for (const d of items.filter((q) => q.cat !== 'hidden')) { const [s, u] = shelfOf(d); const shelf = SHELVES.find((q) => q.id === s)!; expect(shelf, d.id).toBeTruthy(); if (shelf.subs.length) expect(shelf.subs.map((q) => q[0]), d.id).toContain(u); if (d.id.startsWith('lib-')) continue; /* only the few she borrowed are shown */ n.set(`${s}/${u}`, (n.get(`${s}/${u}`) ?? 0) + 1); } for (const [k, c] of n) expect(c, k).toBeLessThan(70); });
  it('sorts sofas, beds, chairs and cupboards rightly', () => { for (const [id, s] of [['block-sofa', 'seat/sofa'], ['shell-chair', 'seat/chair'], ['pouf', 'seat/stool'], ['quiet-bench', 'seat/stool'], ['cloud-bed', 'bed/'], ['dune-chaise', 'seat/sofa'], ['quiet-coffee', 'table/coffee'], ['quiet-dining', 'table/dining'], ['side-table', 'table/side'], ['mid-desk', 'table/desk'], ['wardrobe', 'store/closet'], ['library-shelf', 'store/shelf'], ['mid-dresser', 'store/low'], ['kit-fridge', 'kitchen/machine'], ['kit-upper', 'kitchen/upper'], ['kit-base', 'kitchen/unit'], ['cupcake', 'kitchen/food'], ['toilet', 'bath/basin'], ['quiet-mirror', 'wall/mirror']] as const) if (defs[id]) expect(shelfOf(defs[id]!).join('/'), id).toBe(s); });
  it('each kind of room opens on what it needs', () => { expect(shelvesFor('kitchen')[0]!.id).toBe('kitchen'); expect(shelvesFor('bath')[0]!.id).toBe('bath'); expect(shelvesFor('bed')[0]!.id).toBe('bed'); expect(shelvesFor('studio')[0]!.id).toBe('look'); for (const k of ROOM_KINDS) expect(new Set(shelvesFor(k).map((s) => s.id)).size).toBe(SHELVES.length); });
  it('finds more like this and what goes with it', () => { const d = defs['quiet-coffee'] ?? defs['marble-table']!; const a = alike(d, items); expect(a.length).toBeGreaterThan(4); expect(shelfOf(a[0]!)).toEqual(shelfOf(d)); for (const i of items.filter((q: ItemDef) => q.styles.length && q.cat !== 'hidden')) { const g = goesWith(i, items); expect(g, i.id).not.toContain(i); expect(g.length, i.id).toBeGreaterThan(0); expect(new Set(g).size).toBe(g.length); } });
  it('what goes with a thing belongs in the same sort of room, nearest style first', () => {
    for (const id of ['block-sofa', 'paris-sofa', 'loft-leather-sofa', 'deco-bed']) for (const g of goesWith(defs[id]!, items)) expect(g.id, id).not.toMatch(/^(spa|cook|kit|nook|hol)-|bath/);
    for (const [id, line] of [['paris-sofa', 'paris-'], ['dune-sofa', 'dune-'], ['deco-bed', 'deco-'], ['claw-tub', '']] as const) expect(goesWith(defs[id]!, items).slice(0, 12).filter((g) => g.id.startsWith(line)).length, id).toBeGreaterThan(5);
  });
  it('hearts and recent things are saved', () => { expect(toggled(['a'], 'b')).toEqual(['b', 'a']); expect(toggled(['b', 'a'], 'b')).toEqual(['a']); expect(usedNow(['a', 'b'], 'b')).toEqual(['b', 'a']); expect(openSave(JSON.stringify({ ...openSave(null), liked: ['x', 3, 'x'], recent: 'no' }))).toMatchObject({ liked: ['x'], recent: [] }); });
});
