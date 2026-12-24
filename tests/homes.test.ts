import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { autoPlace, buildLook, type RoomLook } from '../src/game/placement';
import { Grid } from '../src/game/grid';
import { HOMES, homeKey, isMine, myHomes } from '../src/game/homes';
import type { ItemDef, PlaceDef, RoomDef } from '../src/game/types';

const json = <T>(f: string): T => JSON.parse(readFileSync(f, 'utf8')) as T;
const ITEMS: Record<string, ItemDef> = Object.fromEntries(readdirSync('src/data').filter((f) => /^items-.*json$/.test(f)).flatMap((f) => json<ItemDef[]>(`src/data/${f}`)).map((i) => [i.id, i]));
const rooms = readdirSync('src/data/rooms').map((f) => json<RoomDef>(`src/data/rooms/${f}`)); const place = (id: string): PlaceDef => json<PlaceDef>(`src/data/places/${id}.json`);

describe('owning homes', () => {
  const s = { free: false, owned: [] as string[] };
  it('the first apartment is always hers, and buying adds a home without losing one', () => {
    expect(myHomes(s).map((h) => h.id)).toEqual(['home']); expect(myHomes({ ...s, owned: [homeKey('penthouse')] }).map((h) => h.id)).toEqual(['home', 'penthouse']);
  });
  it('Free Play opens every home', () => { expect(HOMES.every((h) => isMine(h, { free: true, owned: [] }))).toBe(true); });
  it('prices are as planned', () => { expect(HOMES.map((h) => h.price)).toEqual([0, 150, 250, 400, 400]); });
  it('each home is a real place with a front door on both sides', () => {
    for (const h of HOMES) { expect(existsSync(`src/places/${h.id}.ts`)).toBe(true); expect(place(h.id).arrive.door).toBeTruthy(); const [to, at] = h.door.split('.') as [string, string]; expect(place(to).arrive[at], h.door).toBeTruthy(); }
  });
});
describe.each(rooms.map((r) => [r.id, r] as const))('room %s', (_, r) => {
  const area = (i: { item: string; x: number; z: number; rot: number }): [number, number, number, number] => { const [w, , d] = ITEMS[i.item]!.size; const [a, b] = i.rot % 2 ? [d, w] : [w, d]; return [i.x - a / 2, i.z - b / 2, i.x + a / 2, i.z + b / 2]; };
  const floor = r.start.items.filter((i) => !i.on && !i.wall && ITEMS[i.item]!.place === 'floor');
  it('starts with known things, each with its own name', () => {
    for (const i of [...r.start.items, ...(r.boxes ?? []).flatMap((b) => b.items)]) expect(ITEMS[i.item], i.item).toBeTruthy();
    const ids = r.start.items.map((i) => i.id); expect(new Set(ids).size).toBe(ids.length); for (const i of r.start.items) if (i.on && i.on !== 'sill') expect(ids).toContain(i.on);
  });
  it('nothing stands in something else, in a wall or in a way through', () => {
    const hits: string[] = [];
    floor.forEach((a, n) => { const [x0, z0, x1, z1] = area(a); if (x0 < -r.w / 2 - 0.02 || x1 > r.w / 2 + 0.02 || z0 < -r.d / 2 - 0.02 || z1 > r.d / 2 + 0.02) hits.push(`${a.item} outside`); for (const b of floor.slice(n + 1)) { const [u0, v0, u1, v1] = area(b); if (Math.min(x1, u1) - Math.max(x0, u0) > 0.03 && Math.min(z1, v1) - Math.max(z0, v0) > 0.03) hits.push(`${a.item} in ${b.item}`); } for (const c of r.clear ?? []) if (Math.min(x1, c.x + c.w / 2) - Math.max(x0, c.x - c.w / 2) > 0.03 && Math.min(z1, c.z + c.d / 2) - Math.max(z0, c.z - c.d / 2) > 0.03) hits.push(`${a.item} in the way`); });
    expect(hits).toEqual([]);
  });
});
describe.each(['loft', 'penthouse', 'beachhouse', 'cottage'])('walking through the %s', (id) => {
  const mine = rooms.filter((r) => r.id === id || r.id.startsWith(`${id}-`)).sort((a, b) => a.at![0] - b.at![0]);
  it('every room can be reached from the front door, around the furniture', () => {
    const p = place(id); const g = new Grid(...p.area);
    for (const r of mine) for (const i of r.start.items) { const d = ITEMS[i.item]!; if (i.on || i.wall || d.place !== 'floor') continue; const [w, , h] = d.size; g.block(i.x + r.at![0], i.z + r.at![1], i.rot % 2 ? h : w, i.rot % 2 ? w : h, 0, 0.13); }
    for (const r of mine) for (const c of (r.clear ?? []).filter((q) => q.wet)) g.block(c.x + r.at![0], c.z + r.at![1], c.w - 0.2, c.d - 0.2, 0, 0.13);
    for (const r of mine) for (const q of r.gaps ?? []) { const x = r.at![0] + (q.side === 'left' ? -1 : 1) * (r.w / 2 - 0.4); const z = r.at![1] + (q.z0 + Math.min(q.z1, r.d / 2)) / 2; const way = g.path(p.arrive.door!.at, [x, z]); const e = way[way.length - 1]!; expect(Math.hypot(e[0] - x, e[1] - z), `${r.id} ${q.side}`).toBeLessThan(0.35); }
  });
  it('openings are in the same spot on both sides of a wall', () => { mine.slice(1).forEach((r, i) => { const a = mine[i]!.gaps!.find((q) => q.side === 'right')!; const b = r.gaps!.find((q) => q.side === 'left')!; expect(a.z0 + mine[i]!.at![1]).toBeCloseTo(b.z0 + r.at![1], 2); expect(a.h).toBe(b.h); }); });
});
describe('outdoor rooms', () => {
  const open = rooms.filter((r) => r.open); const looks = json<(RoomLook & { pic: string })[]>('src/data/looks-outdoor.json');
  it('ready-made looks fit every one of them', () => { expect(open.length).toBe(4); for (const r of open) for (const l of looks) { const s = buildLook(l, r, ITEMS, (n) => `q${n}`); expect(s.items.length, `${l.style} in ${r.id}`).toBeGreaterThanOrEqual(/deck|garden/.test(r.id) ? 4 : l.things.length - 3); } });
  it('nothing is put in the pool', () => { const r = rooms.find((q) => q.id === 'beachhouse-deck')!; const pool = r.clear!.find((c) => c.wet)!; const spot = autoPlace(r, { ...r.start, items: [] }, ITEMS, ITEMS['fire-bowl']!)!; expect(Math.abs(spot.x - pool.x) > pool.w / 2 || Math.abs(spot.z - pool.z) > pool.d / 2).toBe(true); });
});
describe('ready-made looks suit the room', () => {
  const looks = json<RoomLook[]>('src/data/looks.json'); const inside = rooms.filter((r) => r.kind);
  it('every home but the first has a living room and a bedroom', () => { for (const h of HOMES.slice(1)) expect(inside.filter((r) => r.id === h.id || r.id.startsWith(`${h.id}-`)).map((r) => r.kind).sort()).toEqual(['bed', 'living']); expect(rooms.find((r) => r.id === 'home')!.kind).toBeUndefined(); });
  it.each(inside.map((r) => [r.id, r] as const))('%s', (_, r) => {
    for (const l of looks) {
      const s = buildLook(l, r, ITEMS, (n) => `q${n}`); const got = s.items.map((i) => i.item); const name = `${l.style} in ${r.id}`; expect(got.length, name).toBeGreaterThanOrEqual(14); expect(s.items.every((i) => !ITEMS[i.item]!.price), name).toBe(true);
      const beds = got.filter((i) => i.endsWith('-bed')).length; const sofas = got.filter((i) => /-sofa$|^deck-chair$/.test(i)).length; expect(beds, name).toBe(r.kind === 'bed' ? 1 : 0); if (r.kind === 'living') expect(sofas, name).toBeGreaterThan(0); else expect(got.some((i) => /-sofa$|fridge$|^stove$|^counter$/.test(i)), name).toBe(false);
      // She can still walk from every way in to every other.
      const g = new Grid(-r.w / 2, -r.d / 2, r.w / 2, r.d / 2); for (const i of s.items) { const d = ITEMS[i.item]!; if (i.on || i.wall || d.place !== 'floor') continue; g.block(i.x, i.z, d.size[i.rot % 2 ? 2 : 0], d.size[i.rot % 2 ? 0 : 2], 0, 0.13); }
      const ways: [number, number][] = [...(r.gaps ?? []).map((q): [number, number] => [(q.side === 'left' ? -1 : 1) * (r.w / 2 - 0.4), (q.z0 + Math.min(q.z1, r.d / 2)) / 2]), ...(r.door.w ? [[r.door.x, -r.d / 2 + 0.55] as [number, number]] : [])];
      for (const to of ways.slice(1)) { const e = g.path(ways[0]!, to).at(-1) ?? ways[0]!; expect(Math.hypot(e[0] - to[0], e[1] - to[1]), `${name} to ${to}`).toBeLessThan(0.4); }
    }
  });
});
