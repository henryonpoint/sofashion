import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import bits from '../src/data/bits.json';
import talk from '../src/data/calls.json';
import { CALLS, callPoints, callTalk, COLOURS, dishOf, forget, giftOf, greetingOf, ideasFor, matching, mayRing, MEETS, outPoints, OUT_POINTS, PERKS, planFor, planWithout, remarks, RING_EVERY, ringOf, RINGS, SCENES, sceneFor, type Room } from '../src/game/calls';
import { cast, dressFor, favourOf, linesOf, bitesize, PAL_FAVOURS, palAsks, palDef, ROOM_FOR, town, VIBE, WHERE } from '../src/game/friends';
import { files, fitLook, hairName, START } from '../src/game/look';
import { CLOTHES, garment, START_OUTFIT } from '../src/game/outfit';
import { recipe } from '../src/game/pantry';
import { MAX_PALS, VIBES, type Pal } from '../src/game/social';
import { SEASONS, TIMES } from '../src/game/save';
import type { Beat, NeighbourDef, PlaceDef } from '../src/game/types';

const json = <T>(f: string): T => JSON.parse(readFileSync(f, 'utf8')) as T;
const places = new Map(readdirSync('src/data/places').map((f) => [f.slice(0, -5), json<PlaceDef>(`src/data/places/${f}`)]));
const people = readdirSync('src/data/people').map((f) => json<NeighbourDef>(`src/data/people/${f}`));
const pics: Record<string, string> = Object.assign({}, ...Object.values(import.meta.glob<Record<string, string>>('../src/ui/art/*.ts', { eager: true, import: 'default' })));
const has = (k: string): boolean => k in pics; const WORDS = ['no', 'one', 'five', 'you', 'me', 'hello', 'meow']; const POSE = ['', 'idle', 'wave', 'dance', 'cheer', 'hold', 'phone', 'work', 'laugh', 'doze'];
const goodPics = (l: string[]): void => { expect(l.length).toBeGreaterThan(0); expect(l.length).toBeLessThanOrEqual(5); for (const p of bitesize(l, has)) expect(has(p) || WORDS.includes(p) || /^[a-z]{1,6}[!?.]+$/.test(p), `picture "${p}"`).toBe(true); };
const goodChat = (b: Beat[]): void => { for (const l of linesOf(b)) { goodPics(l.pics); expect(POSE).toContain(l.pose); } for (const x of b) if (typeof x !== 'string') { expect(x.or.length).toBe(2); for (const c of x.or) expect(c[0]!.startsWith('m ')).toBe(true); } };
const pal = (n: number, vibe: Pal['vibe'] = 'sunny'): Pal => ({ id: `pal-${n}`, name: '', look: { ...START }, outfit: { ...START_OUTFIT }, vibe }); const DAY = '2030-05-05';

describe('friends she makes', () => {
  it.each(VIBES)('%s has plenty to say and do', (v) => {
    const d = VIBE[v]; expect(has(d.pic), d.pic).toBe(true); expect(d.talks.length).toBeGreaterThanOrEqual(4); expect(d.close.length).toBeGreaterThanOrEqual(2); for (const t of [...d.talks, ...d.close]) goodChat(t); for (const m of d.mumbles) goodPics(m);
    for (const s of d.habit.steps) { if (s.say) goodPics(s.say); if (s.fx) expect(has(s.fx), s.fx).toBe(true); if (s.pose) expect(POSE).toContain(s.pose); } expect(has(d.habit.pic)).toBe(true); expect(POSE).toContain(d.hello);
    for (const p of d.places) expect(places.has(p), p).toBe(true); for (const f of d.favours) expect(PAL_FAVOURS).toHaveProperty(f);
  });
  it('are whole neighbours, dressed as she chose', () => {
    const p = { ...pal(3, 'bold'), name: 'Biscuit' }; const d = palDef(p); expect(d.name).toBe('Biscuit'); expect(palDef(pal(1)).name).toBe('My friend'); expect(fitLook({ ...START, ...d.look })).toEqual(START); expect(existsSync(`public/girl/hair/${hairName(START)}-${files.tex[START.tex]}.bin`)).toBe(true);
    expect(dressFor(d, 'summer', 'park')).toEqual(START_OUTFIT); const cold = dressFor(d, 'winter', 'park'); expect(cold.coat).toBeTruthy(); expect(cold.top).toEqual(START_OUTFIT.top); expect(dressFor(d, 'winter', 'cafe').coat).toBeUndefined();
  });
  it('are always somewhere, never crowd a place, and change nothing for the others', () => {
    const pals = Array.from({ length: MAX_PALS }, (_, i) => pal(i + 1, VIBES[i % 6]!)); const spots = new Set<string>();
    for (const time of TIMES) for (const season of SEASONS) for (const day of [DAY, '2031-11-30']) {
      const t = town({ time, season, pals }, day); const c = cast(time, season, day); for (const [k, v] of c) expect(t.get(k)).toEqual(v); expect(t.size).toBe(c.size + MAX_PALS); const n = new Map<string, number>(); for (const w of t.values()) n.set(w.place, (n.get(w.place) ?? 0) + 1); expect(Math.max(...n.values())).toBeLessThanOrEqual(ROOM_FOR);
      for (const p of pals) { const w = t.get(p.id)!; spots.add(w.place); const a = places.get(w.place)!.area; expect(w.at[0]).toBeGreaterThan(a[0] - 1); expect(w.at[0]).toBeLessThan(a[2] + 1); }
    } expect(spots.size).toBeGreaterThan(8);
  });
  it('are where they agreed to be, and a party moves nobody', () => {
    const s = { time: 'day', season: 'summer', pals: [pal(1)] } as const; const t = town({ ...s, plan: planFor('meet', ['pal-1', 'wren'], 'park') }, DAY); expect([t.get('pal-1')!.place, t.get('wren')!.place]).toEqual(['park', 'park']);
    expect(town({ ...s, plan: { kind: 'party', who: ['pal-1'], place: 'home' } }, DAY)).toEqual(town(s, DAY));
  });
  it('ask favors that can be done', () => {
    for (const [k, f] of Object.entries(PAL_FAVOURS)) { expect(has(f.pic)).toBe(true); goodChat(f.ask); const g = favourOf(`${k}@pal-2`)!; expect(g.who).toBe('pal-2'); for (const s of g.steps) { if ('who' in s && s.who) expect(s.who).toBe('pal-2'); if (s.do === 'talk') goodChat(s.beats ?? []); if (s.do === 'find') { expect(bits).toHaveProperty(s.bit); expect(places.has(s.place)).toBe(true); } } }
    expect(favourOf('nothing@pal-1')).toBeUndefined(); expect(favourOf('hat')!.who).toBe('wren'); for (const v of VIBES) expect(favourOf(palAsks({ id: 'pal-1', vibe: v }, DAY))).toBeTruthy();
  });
  it('leave nothing behind when removed, as their id may come again', () => {
    const s = { friends: { 'pal-1': 9, 'pal-10': 3, wren: 4 }, done: ['gift:pal-1:3', 'favour:hat@pal-1', 'favour:hat@pal-10', 'met:wren'], favour: { id: 'hat@pal-1', step: 1, n: 0 }, plan: { kind: 'meet' as const, who: ['pal-1', 'wren'], place: 'park' }, today: { date: DAY, wishes: [], done: [], n: { 'call:pal-1': 1, 'call:wren': 1 } } };
    expect(forget(s, 'pal-1')).toEqual({ friends: { 'pal-10': 3, wren: 4 }, done: ['favour:hat@pal-10', 'met:wren'], favour: null, plan: { kind: 'meet', who: ['wren'], place: 'park' }, today: { date: DAY, wishes: [], done: [], n: { 'call:wren': 1 } } }); expect(forget(s, 'wren').friends).toEqual(s.friends);
  });
});
describe('friendship brings something at every heart', () => {
  it('has a picture and a few words', () => { expect(PERKS.map((p) => p.hearts)).toEqual([1, 2, 3, 4, 5]); for (const p of PERKS) { expect(has(p.pic), p.pic).toBe(true); expect(p.text.split(' ').length).toBeLessThanOrEqual(3); } });
  it('own hello, gift, matching clothes and dish', () => {
    expect(greetingOf('wren', 1)).toBe('wave'); expect(new Set(people.map((p) => greetingOf(p.id, 4)))).toEqual(new Set(['hug', 'shake']));
    for (const p of people) { const g = giftOf(p, [])!; expect(g.price).toBeGreaterThan(0); expect(giftOf(p, [g.id])!.id).not.toBe(g.id); expect(recipe(dishOf(p.id))).toBeTruthy(); expect(has(`r-${dishOf(p.id)}`)).toBe(true); } expect(giftOf(people[0]!, CLOTHES.map((g) => g.id))).toBeNull();
    expect(matching(null, START_OUTFIT)).toEqual(START_OUTFIT); const tee = CLOTHES.filter((g) => g.slot === 'top' && !g.price).slice(0, 2).map((g) => ({ top: { id: g.id, col: 0 } })); expect(tee).toContainEqual(matching(tee, { top: { id: 'plain-tee', col: 0 } }));
  });
});
describe('calls', () => {
  it('say something good to everyone', () => { for (const c of [...talk.chats, ...talk.bye, ...talk.hello]) goodChat(c as unknown as Beat[]); for (const p of people) for (let n = 0; n < 12; n++) { const a = callTalk(p, 1, DAY, n); goodChat(a); expect(a.some((b) => typeof b !== 'string')).toBe(true); expect(callTalk(p, 8, DAY, n).length).toBeGreaterThan(a.length); } });
  it('a few a day count, once for each friend', () => { expect(callPoints({}, 'wren')).toBe(1); expect(callPoints({ 'call:wren': 1, calls: 1 }, 'wren')).toBe(0); expect(callPoints({ calls: CALLS }, 'milo')).toBe(0); expect(outPoints({}, 'wren')).toBe(OUT_POINTS); expect(outPoints({ 'out:wren': 1 }, 'wren')).toBe(0); });
  it('find people at home or somewhere in town, never in the bath or in bed', () => { const l = Array.from({ length: 300 }, (_, n) => sceneFor('wren', DAY, n)); for (const s of SCENES) expect(l).toContain(s); expect(l.filter((s) => s === 'room').length).toBeGreaterThan(80); expect(l.filter((s) => ['room', 'kitchen', 'vanity'].includes(s)).length).toBeGreaterThan(130); expect(SCENES.join()).not.toMatch(/bath|bed/); });
  it('come rarely and never at a bad moment', () => {
    const m = { free: RING_EVERY, rings: 0, plan: false, busy: false }; expect(mayRing(m)).toBe(true); expect(RING_EVERY).toBeGreaterThanOrEqual(300); for (const bad of [{ free: 299 }, { rings: RINGS }, { plan: true }, { busy: true }]) expect(mayRing({ ...m, ...bad })).toBe(false);
    for (let n = 0; n < 200; n++) { const r = ringOf(['wren', 'milo', 'pal-1'], ['wren'], 'park', DAY, n, SEASONS[n % 4]!)!; expect(['milo', 'pal-1']).toContain(r.who); if (r.idea === 'meet') expect(places.has(r.place!) && r.place !== 'park').toBe(true); } expect(ringOf([], [], 'park', DAY, 0, 'summer')).toBeNull();
  });
});
describe('meeting up', () => {
  it('only suggests what is really there', () => { for (const m of MEETS) { const d = places.get(m.id)!; expect(d, m.id).toBeTruthy(); expect(has(m.pic), m.pic).toBe(true); for (const s of SEASONS) { const l = ideasFor(m.id, s, DAY, 9); expect(l.length, `${m.id} ${s}`).toBeGreaterThanOrEqual(2); for (const x of l) { expect(has(x.pic), x.pic).toBe(true); expect(d.taps.some((t) => t.act === x.act && (!t.season || t.season.includes(s))), `${m.id} ${s} ${x.act}`).toBe(true); } } } });
  it('plans hold one or two friends', () => { expect(planFor('meet', ['a', 'b', 'c', 'a'], 'park').who).toEqual(['a', 'b']); const p = planFor('visit', ['a'], 'home'); expect(planWithout(p, 'b')).toBe(p); expect(planWithout(p, 'a')).toBeNull(); expect(planWithout(null, 'a')).toBeNull(); });
});
describe('visitors', () => {
  const thing = (i: number, o = {}): Room['things'][number] => ({ id: `t${i}`, item: 'x', cat: 'rest', styles: ['pastel'], col: 'pink', fresh: false, ...o }); const room = (o: Partial<Room>): Room => ({ things: [], wall: 'white', night: false, lamps: 0, pet: null, ...o });
  it('say something about any room, all drawn', () => {
    const cats = ['rest', 'wall', 'small', 'light', 'green', 'fun', 'bath', 'kitchen', 'table', 'rug', 'holiday', 'party', 'out', 'odd']; const styles = ['quiet', 'paris', 'midcentury', 'coastal', 'bleached', 'loft', 'farmhouse', 'deco', 'soft', 'cherry', 'seventies', 'palazzo', 'thrifted', 'modern', 'pastel', 'classic', 'boho', 'cottage', 'retro', 'beachy', 'luxurious'];
    for (const n of [0, 2, 5, 40]) for (let k = 0; k < 24; k++) { const l = remarks(room({ things: Array.from({ length: n }, (_, i) => thing(i, { cat: cats[(i + k) % 14], styles: [styles[k % 21]], col: COLOURS[k % 11], fresh: i === k })), night: k % 2 > 0, pet: k % 3 ? 'petcat' : null }), `f${k}`, DAY); expect(l.length).toBeGreaterThan(0); for (const r of l) { goodPics(r.pics); for (const p of r.pics) expect(has(p), p).toBe(true); expect(POSE).toContain(r.pose); } }
  });
  it('notice new things, the style and the color', () => { const l = remarks(room({ things: [0, 1, 2, 3, 4].map((i) => thing(i, { fresh: i === 2 })) }), 'wren', DAY); expect(l[0]!.at).toBe('t2'); expect(l.some((r) => r.pics.includes('s-macaron'))).toBe(true); expect(l.some((r) => r.pics.includes('fr-c-pink'))).toBe(true); });
});
it('whereabouts still name real places', () => { for (const w of WHERE) expect(places.has(w.place)).toBe(true); expect(garment.size).toBeGreaterThan(0); });
