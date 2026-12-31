import { doorSign, walksIn } from '../src/game/types';
import { looks } from './data';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { autoPlace, buildLook, waysIn, type RoomLook } from '../src/game/placement';
import { Grid } from '../src/game/grid';
import { openSave } from '../src/game/save';
import { asBefore, behind, HOMES, homeKey, isMine, myHomes } from '../src/game/homes';
import type { ItemDef, PlaceDef, RoomDef } from '../src/game/types';

const json = <T>(f: string): T => JSON.parse(readFileSync(f, 'utf8')) as T;
const ITEMS: Record<string, ItemDef> = Object.fromEntries(readdirSync('src/data').filter((f) => /^items-.*json$/.test(f)).flatMap((f) => json<ItemDef[]>(`src/data/${f}`)).map((i) => [i.id, i]));
const rooms = readdirSync('src/data/rooms').map((f) => json<RoomDef>(`src/data/rooms/${f}`)); const place = (id: string): PlaceDef => json<PlaceDef>(`src/data/places/${id}.json`);

describe('owning homes', () => {
  const s = { free: false, owned: [] as string[] };
  it('the apartment and the dorm room are always hers, and buying adds a home without losing one', () => {
    expect(myHomes(s).map((h) => h.id)).toEqual(['home', 'dorm']); expect(myHomes({ ...s, owned: [homeKey('penthouse')] }).map((h) => h.id)).toEqual(['home', 'dorm', 'penthouse']);
  });
  it('a door outside asks which home only when there are more behind it', () => { expect(behind('street.home', s).map((h) => h.id)).toEqual(['home']); expect(behind('street.dorm', { ...s, free: true }).map((h) => h.id)).toEqual(['dorm']); expect(behind('street.home', { ...s, owned: [homeKey('loft')] }).map((h) => h.id)).toEqual(['home', 'loft']); });
  it('Free Play opens every home', () => { expect(HOMES.every((h) => isMine(h, { free: true, owned: [] }))).toBe(true); });
  it('prices are as planned', () => { expect(HOMES.map((h) => h.price)).toEqual([0, 0, 150, 250, 400, 400, 500, 600, 800, 60, 110, 450, 550, 180, 300, 700, 350, 900, 0, 750, 500, 650, 700]); });
  it('each home is a real place with a front door on both sides', () => {
    for (const h of HOMES) { expect(existsSync(`src/places/${h.id}.ts`)).toBe(true); expect(place(h.id).arrive.door).toBeTruthy(); const [to, at] = h.door.split('.') as [string, string]; expect(place(to).arrive[at], h.door).toBeTruthy(); expect(place(to).taps.some((t) => t.act.startsWith(`go:${h.id}`) || t.act === h.id || t.act === at || t.act === `go:${at}.door`), `${h.id} from outside`).toBe(true); expect(place(h.id).taps.some((t) => t.act === 'out'), `${h.id} to outside`).toBe(true); expect(readFileSync(`src/places/${h.id}.ts`, 'utf8'), h.id).toContain(`out: '${h.out ?? h.door}'`); }
  });
});
it('the room in Starlight House comes with being a sister, and is never for sale', () => { const h = HOMES.find((q) => q.id === 'starlight')!; expect(isMine(h, { free: false, owned: [] })).toBe(false); expect(isMine(h, { free: false, owned: ['home:starlight'] })).toBe(true); expect(HOMES.filter((q) => q.sisters).map((q) => q.id)).toEqual(['starlight']); });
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
const lineOf = (id: string): RoomDef[] => rooms.filter((r) => r.id === id || r.id.startsWith(`${id}-`)).sort((a, b) => (a.at?.[0] ?? 0) - (b.at?.[0] ?? 0));
describe.each(HOMES.map((h) => h.id))('walking through the %s', (id) => {
  const mine = lineOf(id);
  it('every room can be reached from the front door, around the furniture', () => {
    const p = place(id); const g = new Grid(...p.area);
    for (const r of mine) for (const i of r.start.items) { const d = ITEMS[i.item]!; if (i.on || i.wall || d.place !== 'floor') continue; const [w, , h] = d.size; g.block(i.x + r.at![0], i.z + r.at![1], i.rot % 2 ? h : w, i.rot % 2 ? w : h, 0, 0.13); }
    for (const r of mine) for (const c of (r.clear ?? []).filter((q) => q.wet)) g.block(c.x + r.at![0], c.z + r.at![1], c.w - 0.2, c.d - 0.2, 0, 0.13);
    // Doors carry her to the room behind them; everything else is on foot.
    const seen = new Set<string>(); const todo: [RoomDef, [number, number]][] = [[mine.find((r) => r.door.w)!, p.arrive.door!.at]];
    while (todo.length) { const [r, from] = todo.pop()!; if (seen.has(r.id)) continue; seen.add(r.id); const n = mine.indexOf(r); const ways = waysIn(r).map(([x, z]): [number, number] => [x + r.at![0], z + r.at![1]]);
      for (const to of ways) { const e = g.path(from, to).at(-1) ?? from; expect(Math.hypot(e[0] - to[0], e[1] - to[1]), `${r.id} to ${to}`).toBeLessThan(0.45); }
      (r.gaps ?? []).forEach((q, i) => todo.push([mine[n + (q.side === 'left' ? -1 : 1)]!, ways[i]!])); (r.inner ?? []).forEach((q) => { const to = mine.find((o) => o.id === q.to)!; const back = to.inner!.find((o) => o.to === r.id)!; expect(back, `${q.to} back to ${r.id}`).toBeTruthy(); todo.push([to, [to.at![0] + back.x, to.at![1] - to.d / 2 + 0.55]]); }); }
    expect([...seen].sort()).toEqual(mine.map((r) => r.id).sort());
  });
  it('openings are in the same spot on both sides of a wall', () => { mine.slice(1).forEach((r, i) => { const a = mine[i]!.gaps?.find((q) => q.side === 'right'); const b = r.gaps?.find((q) => q.side === 'left'); expect(!!a, `${mine[i]!.id} and ${r.id}`).toBe(!!b); expect(r.at![0] - r.w / 2).toBeGreaterThan(mine[i]!.at![0] + mine[i]!.w / 2 + 0.15); if (!a || !b) return; expect(a.z0 + mine[i]!.at![1]).toBeCloseTo(b.z0 + r.at![1], 2); expect(a.h).toBe(b.h); }); });
});
describe('outdoor rooms', () => {
  const open = rooms.filter((r) => r.open); const looks = json<(RoomLook & { pic: string })[]>('src/data/looks-outdoor.json');
  it('ready-made looks fit every one of them', () => { expect(open.length).toBe(20); for (const r of open) for (const l of looks) { const s = buildLook(l, r, ITEMS, (n) => `q${n}`); expect(s.items.length, `${l.style} in ${r.id}`).toBeGreaterThanOrEqual(/deck|garden|patio|court/.test(r.id) ? 4 : l.things.length - 3); } });
  it('nothing is put in the pool', () => { const r = rooms.find((q) => q.id === 'beachhouse-deck')!; const pool = r.clear!.find((c) => c.wet)!; const spot = autoPlace(r, { ...r.start, items: [] }, ITEMS, ITEMS['fire-bowl']!)!; expect(Math.abs(spot.x - pool.x) > pool.w / 2 || Math.abs(spot.z - pool.z) > pool.d / 2).toBe(true); });
});
describe('ready-made looks suit the room', () => {
  it('keep the tall fireplace of a room that has one, and no second one', () => {
    const l = rooms.filter((r) => r.hearth); expect(l.map((r) => r.id)).toContain('mt-house');
    for (const r of l) for (const look of looks) { const s = buildLook(look, r, ITEMS, (n) => `n${n}`); const f = s.items.filter((i) => /fireplace|-stove$/.test(i.item)); expect(f.map((i) => i.item), `${look.style} in ${r.id}`).toEqual([r.hearth!.i]); expect([f[0]!.x, f[0]!.z]).toEqual(r.hearth!.at); expect(new Set(s.items.map((i) => i.id)).size).toBe(s.items.length); }
  });
  const inside = rooms.filter((r) => r.kind);
  it('every home has real rooms, and the big ones a walk-in closet', () => {
    const kinds = Object.fromEntries(HOMES.map((h) => [h.id, lineOf(h.id).flatMap((r) => (r.kind ? [r.kind] : [])).sort()])); const all = ['bath', 'bed', 'closet', 'dining', 'kitchen', 'living', 'powder'];
    expect(kinds).toEqual({ dorm: ['bath'], home: ['bath', 'bed', 'kitchen', 'living'], loft: ['bath', 'bed', 'kitchen', 'living'], cottage: ['bath', 'bed', 'kitchen', 'living'], beachhouse: ['bath', 'bed', 'closet', 'dining', 'kitchen', 'living'], penthouse: all, bungalow: all, nyloft: ['bath', 'bed', 'kitchen', 'living'], family: ['bath', 'bed', 'closet', 'dining', 'kids', 'kids', 'kitchen', 'living', 'living', 'powder'], greenhouse: ['bath', 'bed', 'kitchen', 'living'], tokyo: ['bath', 'bed', 'kitchen', 'living'], paris: ['bath', 'bed', 'closet', 'kitchen', 'living'], brownstone: ['bath', 'bed', 'closet', 'dining', 'kitchen', 'living'], houseboat: ['bath', 'bed', 'kitchen', 'living'], cabin: ['bath', 'bed', 'kitchen', 'living'], villa: ['bath', 'bed', 'closet', 'kitchen', 'living'], champs: ['bath', 'bed', 'closet', 'dining', 'kitchen', 'living'], 'it-villa': ['bath', 'bed', 'closet', 'kitchen', 'living'], versailles: ['bath', 'bed', 'closet', 'kitchen', 'living'], starlight: ['bath', 'bed'], 'as-sky': ['bath', 'bed', 'closet', 'kitchen', 'living'], 'as-house': ['bath', 'bed', 'closet', 'dining', 'kitchen', 'living'], 'mt-house': ['bath', 'bed', 'closet', 'kids', 'kitchen', 'living', 'living'] }); expect(rooms.find((r) => r.id === 'dorm')!.kind).toBeUndefined();
  });
  it('bathrooms and powder rooms are never on the way to somewhere else', () => { for (const r of inside) { const n = (r.gaps?.length ?? 0) + (r.inner?.length ?? 0); if (r.kind === 'powder' || r.kind === 'closet') expect(n, r.id).toBe(1); if (r.kind === 'bath') expect(n, r.id).toBe(rooms.some((q) => q.id === r.id.replace('-bath', '-closet')) ? 2 : 1); } });
  it('no two bathrooms are laid out alike, and the big homes have the big ones', () => {
    const baths = rooms.filter((r) => r.kind === 'bath'); expect(baths.length).toBe(23); const plan = (r: RoomDef): string => r.start.items.filter((i) => !i.on && !i.wall && /tub|shower|toilet|basin|sink|vanity|washstand|pedestal/.test(i.item)).map((i) => `${ITEMS[i.item]!.size[0] > 1.2 ? 'big' : 'small'} ${/tub/.test(i.item) ? 'tub' : /shower/.test(i.item) ? 'shower' : /toilet/.test(i.item) ? 'toilet' : 'basin'} ${i.rot} ${Math.round(i.x)}`).sort().join(); expect(new Set(baths.map(plan)).size).toBe(23);
    const size = (id: string): number => { const r = baths.find((q) => q.id === `${id}-bath`)!; return r.w * r.d; }; const most = Math.max(...['dorm', 'home', 'loft', 'nyloft', 'tokyo', 'houseboat', 'greenhouse', 'starlight'].map(size)); const mid = ['cottage', 'cabin', 'paris', 'brownstone', 'champs'].map(size); for (const m of mid) expect(m).toBeGreaterThan(most * 1.5); for (const id of ['penthouse', 'beachhouse', 'bungalow', 'family', 'villa', 'versailles', 'it-villa', 'as-sky', 'as-house', 'mt-house']) expect(size(id)).toBeGreaterThan(Math.max(...mid) * 1.3);
  });
  it('rooms she may have decorated before keep their size', () => { expect(Object.fromEntries(rooms.filter((r) => /^(dorm|loft|penthouse|beachhouse|cottage)(-(bed|balcony|roof|deck|garden))?$/.test(r.id)).map((r) => [r.id, [r.w, r.d, r.h].join()]))).toEqual({ dorm: '5.4,4.8,3', loft: '6.4,5.2,3.2', 'loft-bed': '4.6,5.2,3.2', 'loft-balcony': '4.2,4.4,2.6', penthouse: '7.4,5.6,3.6', 'penthouse-bed': '5,5.6,3.6', 'penthouse-roof': '6.6,5,2.8', beachhouse: '6.4,5.2,3.2', 'beachhouse-bed': '4.6,5.2,3.2', 'beachhouse-deck': '7.8,5.2,2.6', cottage: '6.2,5.2,2.9', 'cottage-bed': '4.4,5.2,2.9', 'cottage-garden': '7.8,5.2,2.6' }); });
  it.each(inside.map((r) => [r.id, r] as const))('%s', (_, r) => {
    for (const l of looks) {
      // Some looks have nothing for kitchens and bathrooms yet: then only the colors change.
      if (!l.rooms?.[r.kind!] && r.kind !== 'living' && r.kind !== 'bed') { const s = buildLook(l, r, ITEMS, (n) => `q${n}`); expect(s.items).toEqual([]); expect(s.wall.id).toBeTruthy(); continue; }
      const s = buildLook(l, r, ITEMS, (n) => `q${n}`); const got = s.items.map((i) => i.item); const name = `${l.style} in ${r.id}`; expect(got.length, name).toBeGreaterThanOrEqual(r.kind === 'living' || r.kind === 'bed' ? (r.arch ? 12 : 13) : 5); expect(s.items.every((i) => !ITEMS[i.item]!.price), name).toBe(true);
      const beds = got.filter((i) => i.endsWith('-bed')).length; const sofas = got.filter((i) => /-sofa$|-sectional$|^deck-chair$/.test(i)).length; if (r.kind === 'kids') expect(beds, name).toBeLessThan(2); else expect(beds, name).toBe(r.kind === 'bed' ? 1 : 0); if (r.kind === 'living') expect(sofas, name).toBeGreaterThan(0); else if (r.kind === 'bed') expect(got.some((i) => /-sofa$|fridge$|^stove$|^counter$/.test(i)), name).toBe(false);
      // She can still walk from every way in to every other.
      const g = new Grid(-r.w / 2, -r.d / 2, r.w / 2, r.d / 2); for (const i of s.items) { const d = ITEMS[i.item]!; if (i.on || i.wall || d.place !== 'floor') continue; g.block(i.x, i.z, d.size[i.rot % 2 ? 2 : 0], d.size[i.rot % 2 ? 0 : 2], 0, 0.13); }
      const ways = waysIn(r);
      for (const to of ways.slice(1)) { const e = g.path(ways[0]!, to).at(-1) ?? ways[0]!; expect(Math.hypot(e[0] - to[0], e[1] - to[1]), `${name} to ${to}`).toBeLessThan(0.4); }
    }
  });
});
describe('homes she lived in before the new furniture', () => {
  const all = json<Parameters<typeof asBefore>[3]>('src/data/rooms-before.json'); const dorm = rooms.find((q) => q.id === 'dorm')!; const { done: begin, ...rest } = openSave(null); const names = (r: RoomDef): string[] => r.start.items.map((i) => i.item);
  const own = { ...dorm.start, items: [{ id: 'mine', item: 'pouf', col: 2, rot: 1, x: 0.4, y: 0, z: 0.7 }, { id: 'f1', item: 'hol-globe', col: 1, rot: 0, x: 0.1, y: 0, z: 0, on: 'mine', fest: 'christmas' }] };
  it('a new game owns both, new, and begins in the apartment', () => {
    expect(begin).toEqual(['new:home', 'new:dorm']); expect(rest.place).toBe('home'); expect(openSave(JSON.stringify(openSave(null))).done).toEqual(begin); for (const r of rooms) expect(asBefore(r, r.id.split('-')[0]!, begin, all)).toBe(r);
    for (const r of [...lineOf('home'), dorm]) for (const i of [...r.start.items, ...r.boxes.flatMap((b) => b.items)]) expect(ITEMS[i.item]!.price, i.item).toBeUndefined(); expect(lineOf('home').flatMap((r) => r.boxes).length).toBeGreaterThan(2); expect(dorm.boxes.length).toBeGreaterThan(0);
  });
  it.each([['pink', ['x'], 'cloud-bed', 'dorm'], ['pink, opened once since', ['moved:home', 'x'], 'cloud-bed', 'dorm'], ['cozy', ['new:home', 'x'], 'sm-roll-bed', 'dorm-cozy']] as const)('a save from the time of the %s room: it becomes the dorm as it is, and the apartment is a gift', (_, done, bed, key) => {
    const s = openSave(JSON.stringify({ ...rest, v: 4, coins: 77, place: 'home', done, rooms: {}, owned: [homeKey('loft')] })); expect(s.place).toBe('dorm'); expect(s.coins).toBe(77); expect(s.done).toContain('x'); expect(myHomes(s).map((h) => h.id)).toEqual(['home', 'dorm', 'loft']);
    const r = asBefore(dorm, 'dorm', s.done, all); expect(names(r)).toContain(bed); expect(r.start).toBe(all[key]!.start); expect(r.boxes).toBe(all[key]!.boxes); expect([r.w, r.d, r.h]).toEqual([5.4, 4.8, 2.9]); expect(r.window).toEqual((all[key] as RoomDef).window);
    // The apartment is untouched and not yet visited, so the little party comes the first time.
    expect(s.done.some((d) => d.endsWith(':home'))).toBe(false); for (const q of lineOf('home')) expect(asBefore(q, 'home', s.done, all)).toBe(q); expect(openSave(JSON.stringify(s))).toEqual(s);
    // Redecorated, half unpacked, with holiday things: every piece moves along.
    const t = openSave(JSON.stringify({ ...rest, v: 4, place: 'park', done, rooms: { home: own, 'loft-bed': own } })); expect(t.place).toBe('park'); expect(t.rooms.home).toBeUndefined(); expect(t.rooms.dorm).toEqual(own); expect(t.rooms['loft-bed']).toEqual(own); expect(openSave(JSON.stringify(t))).toEqual(t);
  });
  const before = JSON.parse(readFileSync('src/data/rooms-before.json', 'utf8')) as Record<string, Pick<RoomDef, 'start' | 'boxes'>>;
  it('keep their untouched rooms and boxes, and new homes get the new things', () => {
    for (const [id, b] of Object.entries(before)) { if (id === 'dorm-cozy') continue; const r = rooms.find((q) => q.id === id)!; const home = id.split('-')[0]!; expect(r, id).toBeTruthy(); const old = asBefore(r, home, [`moved:${home}`], before); expect(old.start).toBe(b.start); expect(old.boxes).toBe(b.boxes); expect(old.gaps).toBe(r.gaps); expect(asBefore(r, home, [`moved:${home}`, `new:${home}`], before)).toBe(r); expect(asBefore(r, home, [], before)).toBe(r); for (const i of [...b.start.items, ...b.boxes.flatMap((q) => q.items)]) expect(ITEMS[i.item], i.item).toBeTruthy(); }
  });
});

describe('walking into a door', () => {
  const door = { at: [-2.6, 0, -2.5] as [number, number, number], box: [1, 2.1, 0.2] as [number, number, number] }; const stand: [number, number] = [-2.6, -1.88];
  it('takes her through when she heads for it', () => { expect(walksIn(door, stand, -2.5, -1.9, 0, -1)).toBe(true); expect(walksIn(door, stand, -2.7, -2.1, 0.5, -1)).toBe(true); });
  it('leaves her alone when she passes by, turns away or is too far', () => { expect(walksIn(door, stand, -2.5, -1.9, 1, 0)).toBe(false); expect(walksIn(door, stand, -2.5, -1.9, 0, 1)).toBe(false); expect(walksIn(door, stand, -2.5, -1.2, 0, -1)).toBe(false); expect(walksIn(door, stand, -1.8, -1.9, 0, -1)).toBe(false); });
  it('works for doors in side walls too', () => { const side = { at: [-3, 0, 0] as [number, number, number], box: [1, 2, 0.2] as [number, number, number], ry: 90 }; expect(walksIn(side, [-2.4, 0], -2.4, 0.2, -1, 0)).toBe(true); expect(walksIn(side, [-2.4, 0], -2.4, 0.2, 0, -1)).toBe(false); });
  it('every door says where it goes', () => { expect(doorSign({ act: 'through', label: 'Bathroom' })).toBe('Go to the bathroom'); expect(doorSign({ act: 'out', label: 'Go outside' })).toBe('Go outside'); expect(doorSign({ act: 'curtain', label: 'Window' })).toBeNull(); });
});

describe('plain paint', () => {
  it('has a wide choice, each color once, each with a name', async () => {
    const list = (await import('../src/data/paints.json')).default as [number, string][]; const SURFACES = (await import('../src/data/surfaces.json')).default; const paint = SURFACES.wall.find((s) => s.id === 'paint')!;
    expect(list.map(([i]) => i).sort((a, b) => a - b)).toEqual(paint.cols.map((_, i) => i)); expect(new Set(list.map(([, n]) => n)).size).toBe(list.length); expect(new Set(paint.cols.map((c) => c[0])).size).toBe(paint.cols.length); expect(paint.cols.every((c) => c[0] === c[1])).toBe(true);
  });
});

it('the clothes are sewn for the same leg length the body has', async () => {
  const { readFileSync } = await import('node:fs'); const { LONG } = await import('../src/view/wear'); expect(JSON.parse(readFileSync('public/doll/rig.json', 'utf8')).long).toBeCloseTo(LONG, 6);
});

describe('sitting on deep sofas', () => {
  it('moves her forward only as far as the cushion goes', async () => {
    const { perch } = await import('../src/game/holidays'); const { ITEMS } = await import('../src/view/build');
    const moved = Object.values(ITEMS).flatMap((d) => (d.seats ?? []).map((s) => { const p = perch(d, s); return { id: d.id, by: Math.hypot(p[0] - s.p[0], p[2] - s.p[2]), d, p }; }));
    for (const m of moved) { expect(m.by, m.id).toBeLessThanOrEqual(0.361); if (m.by) expect(Math.abs(m.p[2]), m.id).toBeLessThan(m.d.size[2] / 2); }
    expect(moved.find((m) => m.id === 'loft-leather-sofa')!.by).toBeGreaterThan(0.05); expect(moved.find((m) => m.id === 'dune-sofa')!.by).toBeGreaterThan(0.05);
  });
});
