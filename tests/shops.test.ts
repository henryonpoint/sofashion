import { describe, expect, it } from 'vitest';
import bakery from '../src/data/places/bakery.json';
import arcade from '../src/data/places/arcade.json';
import avenue from '../src/data/places/avenue.json';
import furniture from '../src/data/places/furniture.json';
import { TRAVEL } from '../src/data/travel';
import { addTop, FROSTS, MAX_TOPS, NEW_CAKE, PAY, PIPES, review, setShape, SHAPES, TOPS, undoTop, type Cake, type Topping } from '../src/game/cake';
import { CHUTE, fill, inPit, nearest, PIT, PRIZE_ITEMS, PRIZE_WEAR } from '../src/game/claw';
import { BEAT, dancePay, press, song, songSecs } from '../src/game/dance';
import { BOARD, CUPS, cupAt, release, step } from '../src/game/drop';
import { garment } from '../src/game/outfit';
import { canRide, STOPS } from '../src/game/subway';
import { ITEMS } from '../src/view/build';
import { FOR_SALE } from '../src/view/forsale';
import { cakeParts } from '../src/view/cake';

/** The same "random" numbers every time. */
const dice = (s: number) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
const top = (id: Topping['id'], seed = 1): Topping => ({ id, at: [0, 0.26, 0], n: [0, 1, 0], seed });
const cake = (o: Partial<Cake> = {}): Cake => ({ ...NEW_CAKE, frost: 1, ...o });

describe('the subway', () => {
  it('goes to places that exist, never to the stop she is at', () => { for (const s of STOPS) { expect(TRAVEL.some((t) => t.to.split('.')[0] === s.id)).toBe(true); expect(canRide(s.id, s.id)).toBe(false); } });
});
describe('doors on the avenue', () => {
  it('lead in and back out again', () => { for (const p of [bakery, arcade, furniture]) { expect(avenue.taps.some((t) => t.act === `go:${p.id}`)).toBe(true); expect(p.taps.some((t) => t.act === `go:avenue.${p.id}`)).toBe(true); expect(Object.keys(avenue.arrive)).toContain(p.id); } });
});
describe('cakes', () => {
  it('are always loved and always pay', () => {
    for (const s of SHAPES) for (const k of [0, 1, 6, 45]) { const r = review(cake({ shape: s.id, tops: Array.from({ length: k }, (_, i) => top(TOPS[i % (k === 6 ? 1 : 5)]!.id)) })); expect(r.coins).toBeGreaterThanOrEqual(PAY); expect(r.coins).toBeLessThanOrEqual(PAY + 12); expect(r.stars).toBe(1); expect(r.pics.length).toBeGreaterThan(0); }
  });
  it('take a tap even when full, and undo one at a time', () => { let c = cake(); for (let i = 0; i < MAX_TOPS + 5; i++) c = addTop(c, top('star', i)); expect(c.tops).toHaveLength(MAX_TOPS); expect(c.tops.at(-1)!.seed).toBe(MAX_TOPS + 4); expect(undoTop(c).tops).toHaveLength(MAX_TOPS - 1); expect(NEW_CAKE.tops).toHaveLength(0); });
  it('lose toppings only when the shape changes', () => { const c = cake({ tops: [top('bow')] }); expect(setShape(c, c.shape)).toBe(c); expect(setShape(c, 'heart').tops).toHaveLength(0); });
  it('can be drawn in every kind without broken numbers', () => { for (const s of SHAPES) for (const p of PIPES) for (const t of TOPS) for (const n of [[0, 1, 0], [1, 0, 0]] as const) { const parts = cakeParts(cake({ shape: s.id, pipe: p.id, pipeCol: FROSTS.length - 1, tops: [{ ...top(t.id, 5), n: [...n] }] })); expect(parts.flatMap((q) => [...q.d, ...(q.p ?? []), ...(q.e ?? [])]).every(Number.isFinite)).toBe(true); } });
});
describe('the claw', () => {
  it('only holds prizes that exist', () => { for (const id of PRIZE_ITEMS) expect(ITEMS[id]?.price, id).toBeGreaterThan(0); for (const id of PRIZE_WEAR) expect(garment.get(id)?.price, id).toBeGreaterThan(0); });
  it('never offers what she has, and is always full', () => { for (let s = 1; s < 30; s++) { const own = new Set([...PRIZE_WEAR.slice(s % 12), ...PRIZE_ITEMS.slice(s % 9).map((x) => `item:${x}`)]); const l = fill((x) => own.has(x), dice(s)); expect(l).toHaveLength(9); for (const q of l) { expect(own.has(q.kind === 'item' ? `item:${q.id}` : q.id)).toBe(false); expect(Math.hypot(q.x - CHUTE.x, q.z - CHUTE.z)).toBeGreaterThan(0.25); expect(inPit(q.x, q.z)).toEqual([q.x, q.z]); } } });
  it('always finds something, wherever it comes down', () => { const l = fill(() => true, dice(4)); expect(l.every((q) => q.kind === 'plush')).toBe(true); for (let x = -2; x <= 2; x += 0.5) expect(nearest(l, ...inPit(x, -x))).not.toBeNull(); expect(inPit(9, -9)).toEqual([PIT.x, -PIT.z]); expect(nearest([], 0, 0)).toBeNull(); });
});
describe('dancing', () => {
  it('has a song of arrows in order that one thumb can follow', () => { const s = song(dice(3)); expect(s.length).toBeGreaterThan(30); s.reduce((a, b) => { expect(b.t - a.t).toBeGreaterThan(BEAT * 0.99); return b; }); expect(s.at(-1)!.t).toBeLessThan(songSecs); });
  it('forgives, and never says no', () => { const s = song(dice(3)); const n = s[2]!; const none = new Set<number>(); expect(press(s, none, n.t + 0.05, n.dir)).toEqual({ hit: 'wow', i: 2 }); expect(press(s, none, n.t - 0.25, n.dir).hit).toBe('nice'); expect(press(s, new Set([2]), n.t, n.dir).i).not.toBe(2); expect(press(s, none, 0, 1).hit).toBe('free'); });
  it('pays even for standing still', () => { expect(dancePay(0, 40)).toEqual({ coins: 12, stars: 1 }); expect(dancePay(40, 40).coins).toBe(24); expect(dancePay(0, 0).coins).toBe(12); });
});
describe('the music drop', () => {
  it('always lands in a cup with a prize, soon', () => { const got = new Set<number>(); for (let s = 1; s < 120; s++) { const r = dice(s); const b = release((s / 60 - 1) * 0.7); let n = 0; let notes = 0; while (b.cup < 0 && n++ < 1200) { notes += step(b, 1 / 60, r).length; expect(Math.abs(b.x)).toBeLessThan(BOARD.w); } expect(b.cup).toBeGreaterThanOrEqual(0); expect(n).toBeLessThan(600); expect(CUPS[b.cup]).toBeGreaterThan(0); expect(notes).toBeGreaterThan(2); got.add(b.cup); } expect(got.size).toBeGreaterThan(4); });
  it('knows its cups', () => { expect(cupAt(-9)).toBe(0); expect(cupAt(0)).toBe(3); expect(cupAt(9)).toBe(6); });
});
describe('the showroom', () => {
  it('sells only real things with a price, cheapest first, each once', () => { expect(FOR_SALE.length).toBeGreaterThan(20); FOR_SALE.forEach((d, i) => { expect(d.price).toBeGreaterThan(0); if (i) expect(d.price!).toBeGreaterThanOrEqual(FOR_SALE[i - 1]!.price!); }); expect(new Set(FOR_SALE.map((d) => d.id)).size).toBe(FOR_SALE.length); });
});
describe('getting back by subway', () => {
  it('every stop on a street has stairs down and an arrival next to them', async () => {
    for (const s of STOPS) { const [id, spot] = s.to.split('.') as [string, string]; const d = (await import(`../src/data/places/${id}.json`)).default as { taps: { id: string; act: string; stand: number[] }[]; arrive: Record<string, { at: number[] }> }; const t = d.taps.find((q) => q.act === 'down')!; const a = d.arrive[spot]!.at; expect(Math.hypot(t.stand[0]! - a[0]!, t.stand[1]! - a[1]!), s.id).toBeLessThan(0.6); }
  });
});
