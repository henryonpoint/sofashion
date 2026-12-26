import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { freshNow, JOB_THINGS, makeJob, pay, pileUp, priceAt, SHELVES, shelfOf, sum, things, toFind, wanted, type StoreId } from '../src/game/market';
import { ingredient, INGREDIENTS } from '../src/game/pantry';
import type { PlaceDef } from '../src/game/types';

const SELL = INGREDIENTS.filter((i) => i.aisle !== 'staple').map((i) => i.id);
describe('the shelves', () => {
  for (const s of ['grocery', 'market'] as StoreId[]) {
    it(`${s} has every ingredient, each in one place`, () => { const all = SHELVES[s].flatMap(things); expect([...all].sort()).toEqual([...SELL].sort()); });
    it(`${s} has a place to walk to for each`, () => { const p = JSON.parse(readFileSync(`src/data/places/${s}.json`, 'utf8')) as PlaceDef; for (const q of SHELVES[s]) expect(p.taps.find((t) => t.id === q.id)?.act, q.id).toBe('shelf'); });
  }
});
describe('prices', () => {
  it('the market is one coin less, never below one', () => { for (const id of SELL) { const p = ingredient(id)!.price; expect(priceAt('grocery', id)).toBe(p); expect(priceAt('market', id)).toBe(Math.max(1, p - 1)); } });
  it('paying takes exactly the sum, and puts everything away', () => {
    const l = ['shrimp', 'saffron', 'onion', 'onion']; const s = { coins: 20, pantry: { egg: 1 }, free: false };
    for (const [at, n] of [['grocery', 12], ['market', 10]] as const) { expect(sum(at, l)).toBe(n); const o = pay(at, s, l)!; expect(o.coins).toBe(20 - n); expect(o.pantry.onion).toBe(ingredient('onion')!.pack * 2); expect(o.pantry.egg).toBe(1); expect(pay(at, { ...s, coins: n }, l)!.coins).toBe(0); expect(pay(at, { ...s, coins: n - 1 }, l)).toBeNull(); expect(pay(at, { ...s, coins: 0, free: true }, l)!.coins).toBe(0); }
  });
});
describe('the list', () => {
  it('has what is not at home, and gets shorter', () => { const e = { home: 'home', recipe: 'burger' }; const l = wanted(e, { onion: 2 }); expect(l).not.toContain('onion'); expect(l).toContain('beef'); expect(toFind(l, ['beef'], {})).not.toContain('beef'); expect(toFind(l, l, {})).toEqual([]); expect(wanted(null, {})).toEqual([]); });
  it('the season brings its own', () => { expect(freshNow('autumn')).toContain('pumpkin'); expect(freshNow('spring')).not.toContain('tulip'); });
});
describe('the cart and the job', () => {
  it('things pile up inside the basket, never through each other from above', () => { const l = pileUp(Array.from({ length: 40 }, (_, i) => ({ w: 0.1 + (i % 3) * 0.05, h: 0.12, d: 0.1 })), 0.5, 0.36); for (const q of l) { expect(Math.abs(q.x)).toBeLessThan(0.25); expect(Math.abs(q.z)).toBeLessThan(0.18); expect(q.y).toBeGreaterThanOrEqual(0); } expect(l[0]!.y).toBe(0); expect(l[39]!.y).toBeGreaterThan(0.1); expect(l[39]!.y).toBeLessThan(0.9); });
  it('the job has four boxes and each thing belongs in one', () => { for (let i = 0; i < 20; i++) { const j = makeJob(); expect(j.bins.length).toBe(4); expect(j.things.length).toBe(JOB_THINGS); for (const id of j.things) expect(j.bins).toContain(shelfOf('grocery', id)); } });
});
