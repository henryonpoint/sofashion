import { describe, expect, it } from 'vitest';
import { footprint, freeFloor, waysFree } from '../src/game/placement';
import { markOf, openRoom, refit } from '../src/game/refit';
import { openSave } from '../src/game/save';
import type { Placed, RoomDef, RoomState } from '../src/game/types';
import { readdirSync } from 'node:fs';
import { items, json, looks, sets } from './data';

const defs = Object.fromEntries(items.map((d) => [d.id, d])); const rooms = readdirSync('src/data/rooms').map((f) => json<RoomDef>(`src/data/rooms/${f}`)); const byId = (id: string): RoomDef => rooms.find((r) => r.id === id)!;
const shapes = json<Record<string, { w: number; d: number; as: string[] }>>('src/data/rooms-shape.json'); const baths = Object.keys(shapes).filter((k) => k !== 'dorm');
/** A bathroom as she may have left it in the old, bigger or smaller room: along every wall, on the sill and on a table. */
const hers = (w: number, d: number): RoomState => {
  const at = (id: string, item: string, x: number, z: number, more: Partial<Placed> = {}): Placed => ({ id, item, col: 1, rot: 0, x, y: 0, z, ...more });
  return { ...byId('home-bath').start, wall: { id: 'damask', col: 3 }, items: [
    at('a', 'paris-tub', -w / 2 + 0.95, -d / 2 + 0.5, { col: 2, own: { a: { c: '#123456' } } }), at('b', 'kit-vanity', 0.6, -d / 2 + 0.3), at('c', 'kit-toilet', w / 2 - 0.36, -0.2, { rot: 3 }), at('d', 'quiet-dresser', -w / 2 + 0.3, 0.9, { rot: 1 }), at('e', 'candles', 0, 0, { on: 'd', y: 0.8 }), at('f', 'quiet-rug', 0, 0.2), at('g', 'kit-round-mirror', 0.6, 0, { wall: 'back', y: 1.7 }), at('h', 'paris-art', 0.4, 0, { wall: 'right', y: 1.8 }), at('i', 'dune-olive-tree', w / 2 - 0.7, d / 2 - 0.7), at('j', 'quiet-lounge', -0.2, 1.4), at('k', 'globe-pendant', 0, 0),
  ] };
};
const everything = (s: RoomState): string[] => s.items.flatMap((i) => (i.pack ? i.pack.map((q) => q.id) : [i.id])).sort();
const inside = (r: RoomDef, s: RoomState): void => {
  for (const i of s.items) {
    const d = defs[i.item]!; if (i.on) { expect(i.on === 'sill' || s.items.some((q) => q.id === i.on), i.item).toBe(true); continue; }
    if (i.wall) { expect(Math.abs(i.x) + d.size[0] / 2, `${r.id} ${i.item}`).toBeLessThanOrEqual((i.wall === 'back' ? r.w : r.d) / 2 + 0.05); continue; }
    if (d.place !== 'floor') continue; const [w, h] = footprint(d, i.rot); expect(Math.abs(i.x) + w / 2, `${r.id} ${i.item}`).toBeLessThanOrEqual(r.w / 2 + 0.05); expect(Math.abs(i.z) + h / 2, `${r.id} ${i.item}`).toBeLessThanOrEqual(r.d / 2 + 0.05);
    expect(freeFloor(r, { ...s, items: [] }, defs, d, i.rot, i.x, i.z), `${r.id}: ${i.item} in a doorway`).toBe(true);
  }
  expect(waysFree(s, r, defs), r.id).toBe(true);
};

describe('bathrooms she has already used', () => {
  it.each(baths)('%s keeps everything she put there, inside the walls and out of the doorways', (id) => {
    const r = byId(id); const was = shapes[id]!; const old = hers(was.w, was.d); const s = openRoom(r, old, defs); expect(everything(s)).toEqual(old.items.map((i) => i.id).sort()); inside(r, s); expect(s.wall).toEqual(old.wall); expect(s.size).toEqual([r.w, r.d]);
    const all = s.items.flatMap((i) => i.pack ?? [i]); expect(all.find((i) => i.id === 'a')).toMatchObject({ col: 2, own: { a: { c: '#123456' } } });
    // The next time nothing moves any more, also after a trip through the save file.
    const file = openSave(JSON.stringify({ ...openSave(null), rooms: { [id]: s } })); expect(file.v).toBe(5); expect(openRoom(r, file.rooms[id]!, defs)).toEqual(file.rooms[id]); expect(everything(file.rooms[id]!)).toEqual(everything(s));
  });
  it('a bathroom she never changed gets the new furniture, also with a lamp switched off', () => {
    const r = byId('home-bath'); const old = hers(4, 5); const shape = { 'home-bath': { w: 4, d: 5, as: [markOf(old)] } }; expect(openRoom(r, old, defs, r.start, shape)).toEqual({ ...r.start, size: [r.w, r.d] });
    const dark = { ...old, items: old.items.map((i) => (i.id === 'k' ? { ...i, lit: 0 as const } : i)) }; expect(openRoom(r, dark, defs, r.start, shape).items).toEqual(r.start.items); const moved = { ...old, items: old.items.map((i) => (i.id === 'j' ? { ...i, x: 0.3 } : i)) }; expect(everything(openRoom(r, moved, defs, r.start, shape))).toEqual(everything(old));
  });
  it('in the dorm room only what stands in the new opening moves', () => {
    const r = byId('dorm'); const old: RoomState = { ...r.start, items: [...r.start.items.filter((i) => i.id !== 'x'), { id: 'x', item: 'mid-planter', col: 1, rot: 0, x: 2.44, y: 0, z: 1.5 }] }; const s = openRoom(r, old, defs); inside(r, s); expect(s.items.filter((i) => i.id !== 'x')).toEqual(r.start.items); expect(s.items.find((i) => i.id === 'x')).toBeTruthy();
    const before = json<Record<string, Partial<RoomDef>>>('src/data/rooms-before.json'); for (const k of ['dorm', 'dorm-cozy']) { const q = { ...r, ...before[k] } as RoomDef; const t = refit(q, q.start, defs); expect(everything(t)).toEqual(q.start.items.map((i) => i.id).sort()); inside(q, t); }
  });
  it('what finds no place waits in a box, and a second move keeps the box', () => {
    const r = byId('dorm-bath'); const old: RoomState = { ...r.start, items: Array.from({ length: 9 }, (_, n) => ({ id: `s${n}`, item: 'quiet-sectional', col: n % 3, rot: 0, x: 0, y: 0, z: 0 })) }; const s = refit(r, old, defs, 9, 9); expect(everything(s)).toEqual(old.items.map((i) => i.id).sort()); expect(s.items.find((i) => i.pack)?.item).toBe('moving-box'); const t = refit(r, s, defs, 5, 5); expect(everything(t)).toEqual(everything(s));
    const file = openSave(JSON.stringify({ ...openSave(null), rooms: { 'dorm-bath': s } })); expect(everything(file.rooms['dorm-bath']!)).toEqual(everything(s));
  });
});

describe('closets', () => {
  const pieces = items.filter((d) => d.id.startsWith('closet-'));
  it('open the wardrobe where the things are kept', () => {
    const where = Object.fromEntries(pieces.filter((d) => d.tap === 'closet').map((d) => [d.id, d.opens])); expect(where).toMatchObject({ 'closet-dresses': 'dress', 'closet-tops': 'top', 'closet-shoe-wall': 'shoes', 'closet-bag-shelves': 'bag', 'closet-sweaters': 'coat', 'closet-island': 'jewelry', 'closet-hat-pegs': 'hat' }); expect(where['closet-three-mirror']).toBeUndefined(); expect(Object.keys(where)).toContain('closet-three-mirror');
  });
  it('are free, light enough and come in many colors', () => { for (const d of items.filter((q) => /^closet-/.test(q.id) || json<{ id: string }[]>('src/data/items-baths.json').some((o) => o.id === q.id))) { expect(d.price ?? 0).toBe(0); expect(sets[d.cols]!.length, d.id).toBeGreaterThanOrEqual(5); } });
  it('every closet has rails, shoes, bags, a tall mirror and a lamp', () => { const all = rooms.filter((r) => r.kind === 'closet'); expect(all.length).toBe(10); for (const r of all) { const has = r.start.items.map((i) => i.item); for (const i of ['closet-dresses', 'closet-tops', 'closet-shoe-wall', 'closet-bag-shelves', 'closet-three-mirror']) if (!(r.id === 'brownstone-closet' && i === 'closet-bag-shelves')) expect(has, r.id).toContain(i); expect(has.some((i) => defs[i]!.light), r.id).toBe(true); } });
  it('every style has one', () => { for (const l of looks) expect(l.rooms?.closet?.things.length, l.style).toBeGreaterThan(10); });
});
