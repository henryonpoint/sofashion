import { readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { bedFoot, comingUp, decorateFor, festOf, inOrder, packAway, sofaCorners, stillWalks, type Holiday } from '../src/game/holidays';
import { buildLook, cleanRoom, footprint, overlaps, type Items } from '../src/game/placement';
import { openSave } from '../src/game/save';
import type { RoomDef, RoomState } from '../src/game/types';
import { items, json, looks, sets } from './data';

const defs: Items = Object.fromEntries(items.map((d) => [d.id, d])); const all = json<Holiday[]>('src/data/holidays.json');
const rooms = readdirSync('src/data/rooms').map((f) => json<RoomDef>(`src/data/rooms/${f}`));
/** Every room as it is at first, and in every ready-made look. */
const cases: [string, RoomDef, RoomState][] = rooms.flatMap((r) => [[`${r.id} at first`, r, cleanRoom(r.start, defs)] as [string, RoomDef, RoomState], ...(r.open ? [] : looks.map((l): [string, RoomDef, RoomState] => [`${r.id} ${l.style}`, r, buildLook(l, r, defs, (n) => `t${n}`)]))]);
const hers = (s: RoomState): RoomState => ({ ...s, items: s.items.filter((i) => !i.fest) });

describe('one-tap holidays', () => {
  it('know their things, colors and pictures', () => {
    expect(all.length).toBeGreaterThanOrEqual(11); expect(new Set(all.map((h) => h.id)).size).toBe(all.length);
    for (const h of all) { expect(h.palettes.length, h.id).toBeGreaterThanOrEqual(2); expect(new Set(h.palettes.map((p) => p.id)).size).toBe(h.palettes.length);
      for (const p of h.palettes) for (const t of h.steps.flatMap((s) => s.try)) { const d = defs[p.swap?.[t] ?? t]; expect(d, t).toBeDefined(); expect(d!.price, `${t} is hers already`).toBeUndefined(); expect(sets[d!.cols]?.[p.col[d!.cols] ?? -1], `${h.id} ${p.id} ${d!.cols}`).toBeDefined(); } }
    const first = (m: number, d: number): string[] => comingUp(all, new Date(2026, m - 1, d)).slice(0, 2).map((h) => h.id);
    expect(first(12, 24)).toEqual(['christmas', 'newyear']); expect(first(12, 30)[0]).toBe('newyear'); expect(first(10, 20)[0]).toBe('halloween'); expect(comingUp(all, new Date(2026, 7, 10))).toEqual(all);
    for (const s of ['spring', 'summer', 'autumn', 'winter'] as const) { const l = inOrder(all, s); expect(l.length).toBe(all.length); expect(l[0]!.season).toBe(s); }
  });
  it.each(all.map((h) => [h.name, h] as const))('%s: leaves her things alone, fits, and packs away exactly', (_n, h) => {
    for (const [n, [name, room, state]] of cases.entries()) {
      if (n % 4 !== all.indexOf(h) % 4 && !name.endsWith('at first')) continue;
      const pal = h.palettes[name.length % h.palettes.length]!.id; const t = decorateFor(room, state, defs, h, pal); const say = `${h.id} ${name}`; const added = t.items.filter((i) => i.fest);
      expect(added.length, `${say}: adds something`).toBeGreaterThan(room.kind === 'closet' || (room.kind === 'bath' && room.w < 3) ? 1 : name.startsWith('dorm') || room.kind ? 2 : 0); expect(hers(t), say).toEqual(state); expect(packAway(room, t, defs), say).toEqual(state); expect(cleanRoom(t, defs), say).toEqual(t); expect(new Set(t.items.map((i) => i.id)).size).toBe(t.items.length);
      expect(stillWalks(room, state, t, defs), `${say}: ways stay free`).toBe(true); expect(festOf(t)).toBe(h.id);
      for (const i of added) { const d = defs[i.item]!; if (i.on || i.wall || d.place === 'rug') continue; expect(overlaps(t, defs, d, i.rot, i.x, i.z, i.id), `${say}: ${i.item} has its own place`).toBe(false); const [w, l] = footprint(d, i.rot); expect(Math.abs(i.x) + w / 2, say).toBeLessThan(room.w / 2 + 0.01); expect(Math.abs(i.z) + l / 2, say).toBeLessThan(room.d / 2 + 0.01); }
      // Another holiday takes its place instead of piling up, and the same one twice is the same.
      const o = all[(all.indexOf(h) + 1) % all.length]!; expect(decorateFor(room, t, defs, o), say).toEqual(decorateFor(room, state, defs, o)); expect(decorateFor(room, t, defs, h, pal), say).toEqual(t);
    }
  }, 60000);
  it('keeps what she put on a holiday thing, and packs away what she moved', () => {
    const room = rooms.find((r) => r.id === 'home')!; const start = cleanRoom(room.start, defs); const t = decorateFor(room, start, defs, all[0]!); const tree = t.items.find((i) => /tree/.test(i.item) && !i.on)!; expect(tree).toBeDefined();
    const moved = { ...t, items: [...t.items.map((i) => (i.id === tree.id ? { ...i, x: i.x + 0.25, col: 2 } : i)), { id: 'mine', item: 'hol-globe', col: 1, rot: 0 as const, x: 0, y: 0, z: 0, on: tree.id }] }; const back = packAway(room, moved, defs); expect(festOf(back)).toBeNull(); const mine = back.items.find((i) => i.id === 'mine')!; expect(mine.col).toBe(1); expect(mine.on).not.toBe(tree.id); expect(back.items.filter((i) => i.id !== 'mine')).toEqual(start.items);
  });
  it('is remembered in the save, and old saves open as before', () => {
    const room = rooms.find((r) => r.id === 'home')!; const t = decorateFor(room, cleanRoom(room.start, defs), defs, all[0]!); const save = (r: RoomState): RoomState => cleanRoom(openSave(JSON.stringify({ v: 4, rooms: { home: r } })).rooms.dorm!, defs); expect(save(t)).toEqual(t); expect(save(hers(t))).toEqual(hers(t));
    const bad = { ...t, items: t.items.map((i) => (i.fest ? { ...i, fest: 7 as unknown as string } : i)) }; expect(save(bad).items.some((i) => i.fest !== undefined)).toBe(false);
  });
  it('finds the corners of sofas and the foot of beds', () => {
    const sofas = items.filter((d) => /-sofa$/.test(d.id)); expect(sofas.length).toBeGreaterThan(3); const good = sofas.filter((d) => sofaCorners(d).length === 2); expect(good.length / sofas.length).toBeGreaterThan(0.7);
    for (const d of sofas) for (const c of sofaCorners(d)) { expect(c.y, d.id).toBeGreaterThan(0.28); expect(Math.abs(c.x), d.id).toBeLessThan(d.size[0] / 2); }
    const beds = items.filter((d) => /-bed$/.test(d.id) && d.size[2] > 1.8); expect(beds.filter((d) => bedFoot(d)).length / beds.length).toBeGreaterThan(0.7);
  });
  it('lays every dining table there is', () => {
    const room = rooms.find((r) => r.id === 'family-dining')!; const h = all.find((q) => q.id === 'christmas')!; const tables = items.filter((d) => d.cat === 'table' && d.size[1] > 0.7 && d.size[1] < 0.8 && d.surfaces?.length === 1 && Math.min(d.surfaces[0]!.w, d.surfaces[0]!.d) >= 0.6 && !d.back); expect(tables.length).toBeGreaterThan(12);
    for (const d of tables) { const t = decorateFor(room, { ...room.start, items: [{ id: 'a', item: d.id, col: 0, rot: 0, x: 0, y: 0, z: 0 }] }, defs, h); expect(t.items.filter((i) => i.on === 'a' && i.item === 'hol-setting').length, d.id).toBeGreaterThan(1); }
  });
  it('lays the oval table round the flowers on it', () => {
    const [, room, state] = cases.find((c) => c[0] === 'penthouse-dining at first')!;
    for (const h of all.filter((q) => q.steps.some((st) => st.at === 'setting'))) expect(decorateFor(room, state, defs, h).items.filter((i) => i.fest && i.item === 'hol-setting').length, h.id).toBe(4);
  });
  it('lays a round table for everyone who sits at it', () => {
    const [, room, state] = cases.find((c) => c[0] === 'beachhouse-dining at first')!;
    for (const h of all.filter((q) => q.steps.some((st) => st.at === 'setting'))) { const t = decorateFor(room, state, defs, h); expect(t.items.filter((i) => i.fest && i.item === 'hol-setting').length, h.id).toBe(4); }
  });
});
