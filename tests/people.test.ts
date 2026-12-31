import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import bits from '../src/data/bits.json';
import { cast, colourName, colours, dressFor, FAVOURS, hash, hearts, HEARTS, linesOf, lookOf, met, open, ROOM_FOR, SECRETS, stepPlace, WHERE, WISHES, wishesFor, bitesize, carrying } from '../src/game/friends';
import { files, fitLook, hairName, START } from '../src/game/look';
import guysData from '../src/data/guys.json';
import { someGuy } from '../src/game/guys';
import { FOLK } from '../src/world/france/folk';
import { garment, START_OUTFIT } from '../src/game/outfit';
import { fresh, openSave, SEASONS, TIMES } from '../src/game/save';
import type { Beat, NeighbourDef, PlaceDef } from '../src/game/types';

const json = <T>(f: string): T => JSON.parse(readFileSync(f, 'utf8')) as T;
const ids = readdirSync('src/data/people').map((f) => f.slice(0, -5)); const people = ids.map((id) => json<NeighbourDef>(`src/data/people/${id}.json`));
const places = new Map(readdirSync('src/data/places').map((f) => [f.slice(0, -5), json<PlaceDef>(`src/data/places/${f}`)]));
const pics: Record<string, string> = Object.assign({}, ...Object.values(import.meta.glob<Record<string, string>>('../src/ui/art/*.ts', { eager: true, import: 'default' })));
const has = (k: string): boolean => k in pics; const DAYS = ['2030-01-01', '2030-02-14', '2030-07-20', '2031-11-30'];
/** The few plain words allowed in bubbles, besides names and things ending in ! or ? */
const WORDS = ['no', 'one', 'five', 'you', 'me', 'hello', 'meow'];
const names = people.map((p) => p.name);
const goodPics = (l: string[]): void => { expect(l.length).toBeGreaterThan(0); expect(l.length).toBeLessThanOrEqual(5); for (const p of bitesize(l, has)) expect(has(p) || WORDS.includes(p) || names.includes(p.replace(/\W/g, '')) || /^[a-z]{1,6}[!?.]+$/.test(p), `picture "${p}"`).toBe(true); };
const POSE = ['', 'idle', 'wave', 'dance', 'cheer', 'hold', 'phone', 'work', 'laugh', 'doze'];
const goodChat = (b: Beat[]): void => { for (const l of linesOf(b)) { goodPics(l.pics); expect(POSE).toContain(l.pose); } for (const x of b) if (typeof x !== 'string') { expect(x.or.length).toBe(2); for (const c of x.or) expect(c[0]!.startsWith('m ')).toBe(true); } };

describe('neighbours', () => {
  it('there are plenty, with their own ids', () => { expect(ids.length).toBeGreaterThanOrEqual(14); for (const p of people) expect(ids).toContain(p.id); expect(new Set(names).size).toBe(names.length); });
  it.each(people)('$name is complete', (p) => {
    expect({ ...START, ...p.look }).toEqual(fitLook({ ...START, ...p.look })); expect(p.talks.length).toBeGreaterThanOrEqual(3); expect(p.close.length).toBeGreaterThanOrEqual(2); expect(has(p.habit.pic)).toBe(true);
    for (const t of [...p.talks, ...p.close]) goodChat(t); for (const m of p.mumbles) goodPics(m);
    for (const s of p.habit.steps) { if (s.say) goodPics(s.say); if (s.fx) expect(has(s.fx), s.fx).toBe(true); if (s.pose) expect(POSE).toContain(s.pose); }
    for (const b of [p.holds, p.pal?.bit]) if (b) expect(bits).toHaveProperty(b);
    const l = lookOf(p, '2030-05-05'); expect(existsSync(`public/girl/hair/${hairName(l)}-${files.tex[l.tex]}.bin`)).toBe(true);
  });
  it('are dressed with things that exist, everywhere and all year', () => {
    for (const p of people) for (const s of SEASONS) for (const w of places.keys()) { for (const day of p.kits ? DAYS : DAYS.slice(0, 1)) { const o = dressFor(p, s, w, undefined, day); expect(o.dress || (o.top && o.bottom)).toBeTruthy(); expect(o.shoes).toBeTruthy(); for (const [slot, g] of Object.entries(o)) { const d = garment.get(g.id)!; expect(d.slot).toBe(slot); expect(d.cols[g.col]).toBeTruthy(); if (d.beach) expect(w === 'beach' || (!!p.kits && s === 'summer'), `${p.id} ${s} ${w} ${g.id}`).toBe(true); if (d.warm) expect(s, `${p.id} ${w} ${g.id}`).not.toBe('summer'); } } }
  });
  it('are always somewhere, never crowded, and twins stay together', () => {
    for (const w of WHERE) { expect(ids).toContain(w.who); const p = places.get(w.place)!; expect(p, w.place).toBeTruthy(); expect(w.at[0]).toBeGreaterThan(p.area[0]); expect(w.at[0]).toBeLessThan(p.area[2]); }
    for (const t of TIMES) for (const s of SEASONS) for (const d of DAYS) { const c = cast(t, s, d); expect([...c.keys()].sort(), `${t} ${s}`).toEqual([...ids].sort()); expect(c.get('mina')!.place).toBe(c.get('nima')!.place); const n = new Map<string, number>(); for (const w of c.values()) n.set(w.place, (n.get(w.place) ?? 0) + 1); expect(Math.max(...n.values())).toBeLessThanOrEqual(ROOM_FOR); }
  });
  it('hearts only grow', () => { expect(hearts(undefined)).toBe(0); expect(HEARTS.map((n) => hearts(n))).toEqual([1, 2, 3, 4, 5]); });
});
describe('guys', () => {
  const guys = people.filter((p) => p.look.guy); const worn = [...guys.flatMap((p) => [...p.kits!.any.map((k) => ['any', k] as const), ...p.kits!.winter.map((k) => ['winter', k] as const), ...p.kits!.beach.map((k) => ['beach', k] as const)]), ...guysData.any.map((k) => ['any', k] as const), ...guysData.winter.map((k) => ['winter', k] as const)];
  it('there are eighteen, each with whole outfits for every season', () => {
    expect(guys).toHaveLength(18);
    for (const [when, k] of worn) { const l = k.map((x) => { const [id, c] = x.split(':'); const g = garment.get(id!)!; expect(g, x).toBeTruthy(); expect(g.cols[+c!], x).toBeTruthy(); return g; }); const slots = l.map((g) => g.slot); expect(new Set(slots).size, String(k)).toBe(slots.length); for (const s of ['top', 'bottom', 'shoes'] as const) expect(slots, String(k)).toContain(s); if (when === 'winter') { expect(slots, String(k)).toContain('coat'); expect(l.some((g) => g.slot === 'bottom' && g.beach)).toBe(false); } }
  });
  it('passers-by always have a haircut that exists', () => {
    for (let i = 0; i < 300; i++) { const { look, outfit } = someGuy(SEASONS[i % 4]!); expect(look.guy).toBe(1); expect(fitLook(look)).toEqual(look); expect(existsSync(`public/girl/hair/${hairName(look)}-${files.tex[look.tex]}.bin`), hairName(look)).toBe(true); expect(outfit.top && outfit.bottom && outfit.shoes).toBeTruthy(); }
  });
});
describe('people in Paris', () => {
  it('wear whole outfits that exist', () => { for (const [who, l] of Object.entries(FOLK)) for (const k of l) { const slots = k.map((x) => { const [id, c] = x.split(':'); const g = garment.get(id!)!; expect(g, x).toBeTruthy(); expect(g.cols[+c!], x).toBeTruthy(); if (!who.endsWith('Winter')) expect(!!g.warm, x).toBe(false); return g.slot; }); expect(new Set(slots).size, String(k)).toBe(slots.length); expect(slots).toContain('shoes'); expect(slots.includes('dress') || (slots.includes('top') && slots.includes('bottom')), String(k)).toBe(true); } });
});
describe('favours', () => {
  it('every step can be done', () => {
    expect(FAVOURS.length).toBeGreaterThanOrEqual(12); expect(new Set(FAVOURS.map((f) => f.id)).size).toBe(FAVOURS.length);
    for (const f of FAVOURS) {
      expect(ids).toContain(f.who); expect(has(f.pic), f.pic).toBe(true); goodChat(f.ask); expect(f.coins).toBeGreaterThan(0);
      f.steps.forEach((s, i) => {
        if (s.do === 'talk') { expect(ids).toContain(s.who); goodChat(s.beats ?? []); if (s.gets) expect(has(s.gets)).toBe(true); if (s.gives && s.gives !== 'photo') expect(carrying(f, i), `${f.id} step ${i}`).toBe(s.gives); }
        else expect(has(s.pic), s.pic).toBe(true);
        if (s.do === 'find') { expect(places.has(s.place)).toBe(true); expect(bits).toHaveProperty(s.bit); }
        if (s.do === 'wear') expect([...garment.values()].some((g) => g.price === 0 && g.cols.some((c) => colourName(c[0]!) === s.col)), s.col).toBe(true);
        if (s.do === 'pose') expect(['wave', 'dance', 'laugh', 'cheer']).toContain(s.pose);
        for (const t of TIMES) for (const e of SEASONS) if (s.do !== 'wear') expect(places.has(stepPlace(s, cast(t, e, DAYS[0]!)) ?? ''), `${f.id} ${s.do}`).toBe(true);
      });
    }
  });
  it('new ones come first, and there is always something to do', () => { expect(open([])).toHaveLength(FAVOURS.length); expect(open(['favour:hat']).some((f) => f.id === 'hat')).toBe(false); expect(open(FAVOURS.map((f) => `favour:${f.id}`))).toHaveLength(FAVOURS.length); });
});
describe('wishes and secrets', () => {
  it('are drawn, reachable and different every day', () => {
    for (const w of WISHES) { for (const p of w.pics) expect(has(p), p).toBe(true); if (w.when.place) expect(places.has(w.when.place)).toBe(true); if (w.when.wear) expect([...garment.values()].some((g) => g.price === 0 && g.cols.some((c) => colourName(c[0]!) === w.when.wear)), w.id).toBe(true); expect(w.text.length).toBeLessThan(30); }
    const seen = new Set<string>(); for (let i = 1; i < 60; i++) { const l = wishesFor(`2030-03-${i}`); expect(new Set(l).size).toBe(3); expect(new Set(l.map((x) => WISHES.find((w) => w.id === x)!.group)).size).toBe(3); l.forEach((x) => seen.add(x)); } expect(seen.size).toBeGreaterThan(WISHES.filter((w) => !w.car).length * 0.9);
    expect(wishesFor('2030-01-01')).toEqual(wishesFor('2030-01-01')); expect(wishesFor('2030-01-01', (w) => w.group === 'wear').some((id) => id.startsWith('wear'))).toBe(false);
  });
  it('never ask for a car she does not have', () => { const car = new Set(WISHES.filter((w) => w.car).map((w) => w.id)); expect(car.size).toBeGreaterThan(3); let some = 0; for (let i = 1; i < 90; i++) { expect(wishesFor(`2031-05-${i}`).some((id) => car.has(id))).toBe(false); some += wishesFor(`2031-05-${i}`, undefined, true).filter((id) => car.has(id)).length; } expect(some).toBeGreaterThan(5); });
  it('notices what is true', () => {
    const now = { place: 'park', kind: 'street' as const, time: 'sunset' as const, season: 'summer' as const, pose: 'sit', sitting: true, wear: ['yellow'], n: { met: 2 } };
    expect(met({ place: 'park', time: 'sunset', sit: true }, now)).toBe(true); expect(met({ wear: 'pink' }, now)).toBe(false); expect(met({ count: ['met', 3] }, now)).toBe(false); expect(colours(START_OUTFIT)).toContain('yellow');
  });
  it('secrets have pictures', () => { expect(SECRETS.length).toBeGreaterThanOrEqual(12); for (const s of SECRETS) expect(has(s.pic), s.pic).toBe(true); const code = ['src/world/secrets.ts', 'src/world/office.ts', ...['src/places', 'src/world/rides', 'src/world/slides', 'src/world/drive/stops', 'src/world/clinic/steps', 'src/world/comet', 'src/world/chef', 'src/world/dj', 'src/world/campus', 'src/world/sorority', 'src/world/library', 'src/world/asia/neon'].flatMap((d) => readdirSync(d).filter((f) => f.endsWith('.ts')).map((f) => `${d}/${f}`))].map((f) => readFileSync(f, 'utf8')).join('\n'); for (const m of code.matchAll(/secret\('([a-z-]+)'/g)) expect(SECRETS.some((s) => s.id === m[1]), m[1]).toBe(true); for (const s of SECRETS) expect(code.includes(`secret('${s.id}'`), s.id).toBe(true); });
  it('chance is spread out', () => { const l = Array.from({ length: 400 }, (_, i) => hash(`x${i}`) % 4); for (const k of [0, 1, 2, 3]) expect(l.filter((x) => x === k).length).toBeGreaterThan(60); });
});
describe('save', () => {
  it('starts safe and mends bad values', () => {
    const s = openSave('{"v":3,"people":[],"coins":5}'); expect(s.friends).toEqual({}); expect(s.album).toEqual([]); expect(s.favour).toBeNull(); expect(s.today.wishes).toEqual([]);
    const b = openSave(JSON.stringify({ ...fresh(), friends: { a: 3, b: 'x', c: -1 }, favour: { id: 4 }, today: { date: 'd', wishes: [1, 'w'], n: { t: 2, u: null } }, album: ['http://x', ...Array.from({ length: 20 }, (_, i) => `data:image/jpeg;base64,${i}`)] }));
    expect(b.friends).toEqual({ a: 3 }); expect(b.favour).toBeNull(); expect(b.today).toEqual({ date: 'd', wishes: ['w'], done: [], n: { t: 2 } }); expect(b.album).toHaveLength(12);
  });
});
