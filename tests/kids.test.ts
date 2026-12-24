import { describe, expect, it } from 'vitest';
import { buildLook, footprint, overlaps } from '../src/game/placement';
import { Grid } from '../src/game/grid';
import { decorateFor, festOf, packAway } from '../src/game/holidays';
import type { Holiday } from '../src/game/holidays';
import type { RoomDef } from '../src/game/types';
import { items, json, looks, sets, surfaces } from './data';

const defs = Object.fromEntries(items.map((d) => [d.id, d])); const home = { ...json<RoomDef>('src/data/rooms/dorm.json'), ...json<Record<string, Partial<RoomDef>>>('src/data/rooms-before.json')['dorm-cozy'] } as RoomDef;
const sizes: RoomDef[] = [[4.8, 4.4], [5.4, 4.8], [6.4, 5.2]].map(([w, d], n) => ({ ...home, id: `kids${n}`, kind: 'kids', w: w!, d: d!, window: { ...home.window, x: 0, w: 1.6 }, door: { ...home.door, x: w! / 2 - 0.75 } }) as RoomDef);
const all = json<Record<string, unknown>>('src/data/kids-looks.json'); const holidays = json<Holiday[]>('src/data/holidays.json');
const with1 = looks.filter((l) => JSON.stringify(l.rooms?.kids) === JSON.stringify(all[l.style]));

describe("children's rooms", () => {
  it('there is one for at least eight styles', () => expect(with1.length).toBeGreaterThanOrEqual(8));
  it('every piece is recolorable, free and has enough colorways', () => { const k = Object.values(defs).filter((d) => d.id.startsWith('kid-')); expect(k.length).toBeGreaterThanOrEqual(35); for (const d of k) { expect(d.price ?? 0).toBe(0); expect(sets[d.cols]!.length).toBeGreaterThanOrEqual(4); for (const p of d.parts) expect(p.c.startsWith('#') && p.s !== 'halo', d.id).toBe(false); } });
  it.each(with1.map((l) => [l.name, l] as const))('%s fits rooms of any size, with room to walk', (_, l) => {
    for (const room of sizes) {
      const r = buildLook(l, room, defs, (n) => `n${n}`); expect(r.items.length, room.id).toBeGreaterThanOrEqual(12); expect(r.items.some((i) => /bed|crib/.test(i.item)), room.id).toBe(true); const g = new Grid(-room.w / 2, -room.d / 2, room.w / 2, room.d / 2); for (const i of r.items) { const d = defs[i.item]!; if (i.on || i.wall || d.place !== 'floor') continue; g.block(i.x, i.z, ...footprint(d, i.rot), 0, 0.13); }
      const from: [number, number] = [room.door.x, -room.d / 2 + 0.55]; expect(g.path(from, [0.6, room.d / 2 - 0.2]).at(-1)?.[1] ?? from[1], room.id).toBeGreaterThan(room.d / 2 - 1.2);
      const w = surfaces.wall.find((s) => s.id === r.wall.id); expect(w!.cols[r.wall.col]).toBeTruthy();
      for (const i of r.items) { const d = defs[i.item]!; expect(sets[d.cols]![i.col], i.item).toBeTruthy(); if (d.place === 'floor' && !i.on) expect(overlaps(r, defs, d, i.rot, i.x, i.z, i.id), i.item).toBe(false); }
      for (const h of holidays) { const f = decorateFor(room, r, defs, h); expect(f.items.length - r.items.length, h.id).toBeGreaterThan(1); expect(festOf(f)).toBe(h.id); expect(packAway(room, f, defs)).toEqual(r); }
    }
  }, 30000);
});
