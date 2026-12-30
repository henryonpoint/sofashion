import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { addItem, copyItem, editItem, History, moveItem, removeItem, setSurface, turnItem } from '../src/game/commands';
import { Grid } from '../src/game/grid';
import { autoPlace, buildLook, waysFree, waysIn, cleanRoom, footprint, overlaps, settleFloor, settleOnSurface, settleWall, SILL, surfacesOf, wallFacing, worldPose } from '../src/game/placement';
import { items, json, looks, patternCode, sets, surfaces } from './data';
import { cozyOf } from '../src/game/rest';
import { openSave } from '../src/game/save';
import { buildParts } from '../src/view/shapes';
import type { ItemDef, Placed, RoomDef, RoomState } from '../src/game/types';

const list = items; const defs = Object.fromEntries(list.map((d) => [d.id, d])); const room = { ...json<RoomDef>('src/data/rooms/dorm.json'), ...json<Record<string, Partial<RoomDef>>>('src/data/rooms-before.json')['dorm-cozy'], gaps: [], clear: [] } as RoomDef; const dorm = json<RoomDef>('src/data/rooms/dorm.json');
const empty: RoomState = { ...room.start, items: [] };
const put = (id: string, item: string, more: Partial<Placed> = {}): Placed => ({ id, item, col: 0, rot: 0, x: 0, y: 0, z: 0, ...more });
const whole = (d: ItemDef): number => { let n = 0; for (const g of buildParts(d.parts, sets[d.cols]![0]!, true, Math.max(...d.size) < 0.62).values()) n += g.attributes.position!.count / 3; return n; };
/** The same number, much faster: the same shape in another place or color has as many faces, so each shape is built once. */
const shapes = new Map<string, number>();
const faces = (d: ItemDef): number => { const small = Math.max(...d.size) < 0.62; return d.parts.reduce((n, q) => { const { p: _p, c: _c, e: _e, ...rest } = q as unknown as Record<string, unknown>; const key = `${small}${JSON.stringify(rest)}`; let k = shapes.get(key); if (k === undefined) { k = whole({ ...d, parts: [q] }); shapes.set(key, k); } return n + k; }, 0); };
const kinds = ['wall', 'floor', 'window', 'curtain', 'door', 'mood'] as const;

describe('things', () => {
  it('every thing has several colors, a fair price and something to do', () => {
    for (const d of list.filter((q) => q.cat !== 'hidden')) { expect(sets[d.cols]?.length, d.id).toBeGreaterThanOrEqual(d.id.startsWith('lib-') ? 1 : 3); /* a library book has its one cover */ expect(d.tap, d.id).toBeTruthy(); if (d.price) { expect(d.price).toBeGreaterThanOrEqual(10); expect(d.price).toBeLessThanOrEqual(60); } }
  });
  it('every thing, window, curtain and door has a tray picture', () => {
    const at = json<{ at: Record<string, number> }>('src/data/item-thumbs.json').at; const sheets = json<{ sheets: string[] }>('src/data/item-thumbs.json').sheets; expect(sheets.every((f) => existsSync(`public/${f}`))).toBe(true); for (const k of Object.values(json<{ kinds: Record<string, { file: string; at: Record<string, number> }> }>('src/data/look-thumbs.json').kinds)) { expect(existsSync(`public/${k.file}`)).toBe(true); expect(Object.keys(k.at).length).toBeGreaterThan(0); }
    for (const d of list.filter((q) => !/^(own|lib)-/.test(q.id))) expect(at[d.id], d.id).toBeDefined(); for (const k of ['window', 'curtain', 'door'] as const) for (const s of surfaces[k]) expect(at[`${k}:${s.id}`], s.id).toBeDefined();
  });
  it('sixty things together are light enough for a phone', () => {
    const n = list.map(faces); const mean = n.reduce((a, b) => a + b, 0) / n.length; expect(mean * 60).toBeLessThan(200000); for (const [i, d] of list.entries()) if (i % 40 === 0) expect(n[i], d.id).toBe(whole(d));
  }, 20000);
  it('every wall and floor uses a pattern that exists', () => { for (const s of [...surfaces.wall, ...surfaces.floor]) expect(new RegExp(`\\b${s.pat}: \\{`).test(patternCode), s.pat).toBe(true); });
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
  it('tapping a picture finds a free place for everything', () => { for (const d of list) { const s = autoPlace(room, empty, defs, d)!; expect(s, d.id).toBeTruthy(); const r = addItem(empty, put('n', d.id, s)); const w = worldPose(r.items[0]!, room, r.items, defs); expect(Math.abs(w.x), d.id).toBeLessThanOrEqual(room.w / 2); expect(Math.abs(w.z), d.id).toBeLessThanOrEqual(room.d / 2); if (d.place === 'small' && d.size[2] <= 0.3 && d.size[0] < 0.8) expect(s.on, d.id).toBe(['lean', 'lie'].includes(cozyOf(d) ?? '') ? undefined : SILL);  if (d.place === 'wall') expect(s.wall, d.id).toBeTruthy(); } });
  it('a copy lands next to the first one, never inside it', () => { const r = addItem(empty, put('p', 'pouf')); const c = copyItem(room, r, defs, 'p')!; const n = c.room.items.find((i) => i.id === c.id)!; expect(overlaps(c.room, defs, defs.pouf!, 0, n.x, n.z, n.id)).toBe(false); });
});
describe('kitchen units', () => {
  const unit = (id: string, w: number, more: Partial<ItemDef> = {}): ItemDef => ({ id, name: id, cat: 'kitchen', styles: [], place: 'floor', size: [w, 0.92, 0.6], cols: 'wood', parts: [], back: true, ...more });
  const run = [0.6, 0.9, 0.6, 1.2]; const kit: Record<string, ItemDef> = Object.fromEntries(run.map((w, i) => [`u${i}`, unit(`u${i}`, w)])); run.forEach((w, i) => { kit[`h${i}`] = unit(`h${i}`, w, { place: 'wall', size: [w, i === 1 ? 0.7 : 0.8, 0.35], back: false }); });
  const q: RoomDef = { ...room, id: 'k', kind: 'kitchen', w: 4.6, d: 5.2, window: { x: 0, y: 1.5, w: 0, h: 0 }, door: { x: 0, w: 0, h: 0 } };
  const touching = (l: Placed[]): void => { const s = l.map((i) => [i.x - kit[i.item]!.size[0] / 2, i.x + kit[i.item]!.size[0] / 2] as const).sort((a, b) => a[0] - b[0]); expect(s).toHaveLength(4); s.slice(1).forEach((e, n) => expect(e[0]).toBeCloseTo(s[n]![1], 6)); };
  const mids = run.map((w, i) => -1.65 + run.slice(0, i).reduce((a, b) => a + b, 0) + w / 2);
  it('stand edge to edge in a look, and stay so when the room is saved and opened', () => {
    // The middle of the run lies where nothing slides to the walls of another room.
    const at = mids.map((m) => (Math.abs(m) > 1.215 ? Math.sign(m) * (Math.abs(m) + 0.4) : m)); const look = { style: 't', name: 't', surfaces: looks[0]!.surfaces, things: [], rooms: { kitchen: { things: run.flatMap((_, i) => [{ i: `u${i}`, at: [at[i]!, -2.1] as [number, number] }, { i: `h${i}`, wall: 'back' as const, at: [at[i]!, 1.9] as [number, number] }]) } } };
    const r = buildLook(look, q, kit, (n) => `n${n}`); touching(r.items.filter((i) => !i.wall)); touching(r.items.filter((i) => i.wall)); for (const i of r.items.filter((o) => !o.wall)) expect(i.z).toBeCloseTo(-2.3, 6);
    expect(openSave(JSON.stringify({ ...openSave(null), rooms: { k: r } })).rooms.k).toEqual(r); expect(cleanRoom(r, kit)).toEqual(r);
  });
  it('click together when dropped roughly in place, on the floor and on the wall', () => {
    let r: RoomState = { ...empty, items: [] }; let x = -1.4; run.forEach((w, i) => { const s = settleFloor(q, r, kit, kit[`u${i}`]!, 0, x + (i ? 0.13 : 0), -2.2); expect(s.free).toBe(true); r = addItem(r, put(`a${i}`, `u${i}`, { x: s.x, z: s.z })); x = s.x + w / 2 + (run[i + 1] ?? 0) / 2; }); touching(r.items);
    r = { ...empty, items: [] }; run.forEach((w, i) => { const s = settleWall(q, r, kit, kit[`h${i}`]!, 'back', i ? x - 0.12 : -1.4, 1.95 - i * 0.02); expect(s.free).toBe(true); r = addItem(r, put(`b${i}`, `h${i}`, { wall: 'back', x: s.x, y: s.y })); x = s.x + w / 2 + (run[i + 1] ?? 0) / 2; }); touching(r.items);
    // Round the corner: the next one turns and stands against the side wall.
    const c = addItem({ ...empty, items: [] }, put('c', 'u0', { x: -2, z: -2.3 })); const s = settleFloor(q, c, kit, kit.u1!, 1, -2.1, -1.45); expect(s).toMatchObject({ free: true }); expect(s.x).toBeCloseTo(-2, 6); expect(s.z).toBeCloseTo(-1.55, 6);
  });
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
  it.each([['the room it was written for', room], ['the dorm room with its bathroom', dorm]] as const)('leaves room to walk from the door to the front in %s', (_, room) => {
    const r = buildLook(look, room, defs, (n) => `n${n}`); const g = new Grid(-2.7, -2.4, 2.7, 2.4); for (const i of r.items) { const d = defs[i.item]!; if (i.on || i.wall || d.place !== 'floor') continue; const [w, h] = footprint(d, i.rot); g.block(i.x, i.z, w, h, 0, 0.13); }
    const from: [number, number] = room === dorm ? waysIn(room).at(-1)! : [1.6, -1]; expect(g.free(...from)).toBe(true); const p = g.path(from, [0, 2.2]); const e = p.at(-1) ?? from; expect(e[1]).toBeGreaterThan(1.2); expect(waysFree(r, room, defs)).toBe(true); expect(r.items.length).toBeGreaterThanOrEqual(look.things.length * 0.75); for (const c of room.clear ?? []) for (const i of r.items) if (!i.on && !i.wall && defs[i.item]!.place === 'floor') { const [w, h] = footprint(defs[i.item]!, i.rot); expect(Math.abs(i.x - c.x) < (w + c.w) / 2 - 0.02 && Math.abs(i.z - c.z) < (h + c.d) / 2 - 0.02, i.item).toBe(false); }
  });
});
describe('her first room', () => {
  it('starts with known things and boxes that can be opened', () => { expect(cleanRoom(room.start, defs)).toEqual(room.start); expect(room.boxes.length).toBeGreaterThan(1); for (const b of room.boxes) { expect(room.start.items.some((i) => i.id === b.id && i.item === 'moving-box')).toBe(true); for (const i of b.items) expect(defs[i.item], i.item).toBeTruthy(); } });
  it('survives saving and opening again, and drops what no longer exists', () => {
    const r = buildLook(looks[0]!, room, defs, (n) => `n${n}`); const s = openSave(null); const back = openSave(JSON.stringify({ ...s, rooms: { home: r } })); expect(back.rooms.home).toEqual(r);
    const odd = cleanRoom({ ...r, items: [put('x', 'gone'), put('y', 'cupcake', { on: 'x', y: 0.7 }), put('y', 'cake')] }, defs); expect(odd.items).toHaveLength(1); expect(odd.items[0]).toMatchObject({ id: 'y', y: 0 }); expect(odd.items[0]!.on).toBeUndefined();
  });
});
