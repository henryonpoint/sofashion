import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { addItem, copyItem, editItem, History, moveItem, removeItem, setSurface, turnItem } from '../src/game/commands';
import { Grid } from '../src/game/grid';
import { autoPlace, buildLook, cleanRoom, footprint, overlaps, settleFloor, settleOnSurface, settleWall, SILL, surfacesOf, wallFacing, worldPose, type RoomLook } from '../src/game/placement';
import { openSave } from '../src/game/save';
import { buildParts } from '../src/view/shapes';
import type { ItemDef, Placed, RoomDef, RoomState, SurfaceKind } from '../src/game/types';

const json = <T>(f: string): T => JSON.parse(readFileSync(f, 'utf8')) as T;
const list = readdirSync('src/data').filter((f) => /^items-.*json$/.test(f)).flatMap((f) => json<ItemDef[]>(`src/data/${f}`)).filter((d) => d.cat !== 'street'); const defs = Object.fromEntries(list.map((d) => [d.id, d]));
const room = json<RoomDef>('src/data/rooms/home.json'); const looks = json<RoomLook[]>('src/data/looks.json'); const surfaces = json<Record<SurfaceKind, { id: string; pat?: string; cols: string[][] }[]>>('src/data/surfaces.json');
const sets = json<{ sets: Record<string, string[][]> }>('src/data/palette.json').sets;
const empty: RoomState = { ...room.start, items: [] };
const put = (id: string, item: string, more: Partial<Placed> = {}): Placed => ({ id, item, col: 0, rot: 0, x: 0, y: 0, z: 0, ...more });
const faces = (d: ItemDef): number => { let n = 0; for (const g of buildParts(d.parts, sets[d.cols]![0]!, true, Math.max(...d.size) < 0.62).values()) n += g.attributes.position!.count / 3; return n; };
const kinds = ['wall', 'floor', 'window', 'curtain', 'door', 'mood'] as const;

describe('things', () => {
  it('every thing has several colors, a fair price and something to do', () => {
    for (const d of list.filter((q) => q.cat !== 'hidden')) { expect(sets[d.cols]?.length, d.id).toBeGreaterThanOrEqual(3); expect(d.tap, d.id).toBeTruthy(); if (d.price) { expect(d.price).toBeGreaterThanOrEqual(10); expect(d.price).toBeLessThanOrEqual(60); } }
  });
  it('every thing, window, curtain and door has a tray picture', () => {
    const at = json<{ at: Record<string, number> }>('src/data/item-thumbs.json').at; expect(existsSync('public/items.webp') && existsSync('public/looks.webp')).toBe(true);
    for (const d of list) expect(at[d.id], d.id).toBeDefined(); for (const k of ['window', 'curtain', 'door'] as const) for (const s of surfaces[k]) expect(at[`${k}:${s.id}`], s.id).toBeDefined();
  });
  it('sixty things together are light enough for a phone', () => {
    const n = list.map(faces); const mean = n.reduce((a, b) => a + b, 0) / n.length; expect(mean * 60).toBeLessThan(200000);
  });
  it('every wall and floor uses a pattern that exists', () => { const src = readFileSync('src/view/patterns.ts', 'utf8'); for (const s of [...surfaces.wall, ...surfaces.floor]) expect(new RegExp(`\\b${s.pat}: \\{`).test(src), s.pat).toBe(true); });
});
describe('placing', () => {
  it('stays inside the room and never on top of something else', () => {
    let r = addItem(empty, put('a', 'cloud-bed', { x: 0, z: 0 })); const s = settleFloor(room, r, defs, defs['block-sofa']!, 0, 0, 0); expect(s.free).toBe(true); r = addItem(r, put('b', 'block-sofa', s)); expect(overlaps(r, defs, defs['block-sofa']!, 0, s.x, s.z, 'b')).toBe(false);
    const far = settleFloor(room, empty, defs, defs['cloud-bed']!, 0, 99, -99); const [w, d] = footprint(defs['cloud-bed']!, 0); expect(far.x + w / 2).toBeLessThanOrEqual(room.w / 2 + 1e-6); expect(far.z - d / 2).toBeGreaterThanOrEqual(-room.d / 2 - 1e-6);
  });
  it('turns to face the room near a wall', () => { expect(wallFacing(room, 0, -2.2)).toBe(0); expect(wallFacing(room, -2.5, 0)).toBe(1); expect(wallFacing(room, 2.5, 0)).toBe(3); expect(wallFacing(room, 0, 0)).toBe(null); });
  it('keeps pictures off the window and the door', () => { const d = defs.landscape!; for (const x of [room.window.x, room.door.x]) { const s = settleWall(room, empty, defs, d, 'back', x, 1.5); expect(s.free).toBe(true); const holes = [[room.window.x, room.window.y, room.window.w, room.window.h], [room.door.x, room.door.h / 2, room.door.w, room.door.h]] as const; for (const [hx, hy, hw, hh] of holes) expect(Math.abs(s.x - hx) >= (hw + d.size[0]) / 2 || Math.abs(s.y - hy) >= (hh + d.size[1]) / 2).toBe(true); } });
  it('small things stand on big ones, side by side, and move, turn and leave with them', () => {
    let r = addItem(empty, put('t', 'tulip-table', { x: 1, z: 1 })); const top = surfacesOf(room, r.items, defs, 't')[0]!;
    const one = settleOnSurface(r, defs, defs.cupcake!, 't', top, 0, 0, 0); r = addItem(r, put('c', 'cupcake', { on: 't', x: one.x, y: one.y, z: one.z })); const two = settleOnSurface(r, defs, defs.boba!, 't', top, 0, 0, 0); expect(two.free).toBe(true); expect(Math.hypot(two.x - one.x, two.z - one.z)).toBeGreaterThan(0.1);
    expect(worldPose(r.items[1]!, room, r.items, defs)).toMatchObject({ x: 1 + one.x, y: 0.74 }); r = moveItem(r, 't', { x: -1, z: 0.5 }); expect(worldPose(r.items[1]!, room, r.items, defs).x).toBeCloseTo(-1 + one.x); expect(turnItem(room, r, defs, 't').items[0]!.rot).toBe(1); expect(removeItem(r, 't').items).toEqual([]);
  });
  it('tapping a picture finds a free place for everything', () => { for (const d of list) { const s = autoPlace(room, empty, defs, d)!; expect(s, d.id).toBeTruthy(); const r = addItem(empty, put('n', d.id, s)); const w = worldPose(r.items[0]!, room, r.items, defs); expect(Math.abs(w.x), d.id).toBeLessThanOrEqual(room.w / 2); expect(Math.abs(w.z), d.id).toBeLessThanOrEqual(room.d / 2); if (d.place === 'small' && d.size[2] <= 0.3 && d.size[0] < 0.8) expect(s.on, d.id).toBe(SILL); if (d.place === 'wall') expect(s.wall, d.id).toBeTruthy(); } });
  it('a copy lands next to the first one, never inside it', () => { const r = addItem(empty, put('p', 'pouf')); const c = copyItem(room, r, defs, 'p')!; const n = c.room.items.find((i) => i.id === c.id)!; expect(overlaps(c.room, defs, defs.pouf!, 0, n.x, n.z, n.id)).toBe(false); });
});
describe('a full room', () => {
  it('says no instead of stacking things inside each other', () => {
    let r = empty; const d = defs['cloud-bed']!; let n = 0; for (; n < 40; n++) { const s = autoPlace(room, r, defs, d); if (!s) break; expect(overlaps(r, defs, d, s.rot, s.x, s.z)).toBe(false); r = addItem(r, put(`b${n}`, 'cloud-bed', s)); }
    expect(n).toBeGreaterThan(3); expect(n).toBeLessThan(20); expect(copyItem(room, r, defs, 'b0')).toBe(null); expect(settleFloor(room, r, defs, d, 0, 0, 0).free).toBe(false);
    let w = empty; for (n = 0; n < 80; n++) { const s = autoPlace(room, w, defs, defs.landscape!); if (!s) break; w = addItem(w, put(`w${n}`, 'landscape', s)); } expect(n).toBeLessThan(80);
    expect(turnItem({ ...room, d: 1 }, addItem(empty, put('p', 'cloud-bed')), defs, 'p').items[0]!.rot).toBe(0);
  });
});
describe('undo', () => {
  it('goes back and forward step by step', () => {
    const h = new History<RoomState>(); let r = empty; const go = (n: RoomState): void => { h.push(r); r = n; }; go(addItem(r, put('a', 'pouf'))); go(editItem(r, 'a', { col: 3 })); go(setSurface(r, 'wall', 'hearts', 2)); const end = r;
    r = h.undo(r)!; expect(r.wall.id).toBe(empty.wall.id); r = h.undo(r)!; expect(r.items[0]!.col).toBe(0); r = h.undo(r)!; expect(r).toBe(empty); expect(h.canUndo).toBe(false); for (let i = 0; i < 3; i++) r = h.redo(r)!; expect(r).toBe(end); expect(h.canRedo).toBe(false);
  });
});
describe.each(looks)('starter look $name', (look) => {
  const sizes: RoomDef[] = [room, { ...room, id: 'big', w: 7.4, d: 5.6, window: { ...room.window, x: -0.5 }, door: { ...room.door, x: 2.9 } }];
  it('is complete, free and nothing overlaps, in small and big rooms', () => {
    for (const q of sizes) {
      const r = buildLook(look, q, defs, (n) => `n${n}`); expect(r.items.length).toBeGreaterThanOrEqual(18);
      for (const i of r.items) {
        const d = defs[i.item]!; expect(d.price ?? 0, i.item).toBe(0); expect(i.col, i.item).toBeLessThan(sets[d.cols]!.length); if (d.place !== 'wall' && !i.on) expect(overlaps(r, defs, d, i.rot, i.x, i.z, i.id), `${i.item} in ${q.id}`).toBe(false);
        for (const o of r.items) if (o.id !== i.id && ((i.on && o.on === i.on) || (i.wall && o.wall === i.wall))) { const a = i.wall ? d.size : [footprint(d, i.rot)[0], 0, footprint(d, i.rot)[1]]; const e = defs[o.item]!; const b = o.wall ? e.size : [footprint(e, o.rot)[0], 0, footprint(e, o.rot)[1]]; const hit = i.wall ? Math.abs(i.x - o.x) < (a[0]! + b[0]!) / 2 - 0.03 && Math.abs(i.y - o.y) < (a[1]! + b[1]!) / 2 - 0.03 : Math.abs(i.y - o.y) < 0.02 && Math.abs(i.x - o.x) < (a[0]! + b[0]!) / 2 - 0.05 && Math.abs(i.z - o.z) < (a[2]! + b[2]!) / 2 - 0.05; expect(hit, `${i.item} and ${o.item}`).toBe(false); }
      }
    }
  });
  it('uses known walls, floors, windows and colors', () => { for (const k of kinds) { const s = surfaces[k].find((q) => q.id === look.surfaces[k][0]); expect(s, look.surfaces[k][0]).toBeTruthy(); expect(look.surfaces[k][1]).toBeLessThan(s!.cols.length); } });
  it('leaves room to walk from the door to the front', () => {
    const r = buildLook(look, room, defs, (n) => `n${n}`); const g = new Grid(-2.7, -2.4, 2.7, 2.4); for (const i of r.items) { const d = defs[i.item]!; if (i.on || i.wall || d.place !== 'floor') continue; const [w, h] = footprint(d, i.rot); g.block(i.x, i.z, w, h, 0, 0.13); }
    const from: [number, number] = [1.6, -1]; expect(g.free(...from)).toBe(true); const p = g.path(from, [0, 2.2]); const e = p.at(-1) ?? from; expect(e[1]).toBeGreaterThan(1.2);
  });
});
describe('her first room', () => {
  it('starts with known things and boxes that can be opened', () => { expect(cleanRoom(room.start, defs)).toEqual(room.start); expect(room.boxes.length).toBeGreaterThan(1); for (const b of room.boxes) { expect(room.start.items.some((i) => i.id === b.id && i.item === 'moving-box')).toBe(true); for (const i of b.items) expect(defs[i.item], i.item).toBeTruthy(); } });
  it('survives saving and opening again, and drops what no longer exists', () => {
    const r = buildLook(looks[0]!, room, defs, (n) => `n${n}`); const s = openSave(null); const back = openSave(JSON.stringify({ ...s, rooms: { home: r } })); expect(back.rooms.home).toEqual(r);
    const odd = cleanRoom({ ...r, items: [put('x', 'gone'), put('y', 'cupcake', { on: 'x', y: 0.7 }), put('y', 'cake')] }, defs); expect(odd.items).toHaveLength(1); expect(odd.items[0]).toMatchObject({ id: 'y', y: 0 }); expect(odd.items[0]!.on).toBeUndefined();
  });
});
