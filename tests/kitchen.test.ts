import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { HOMES } from '../src/game/homes';
import { atHome, basket, BY, COLD, costOf, homecoming, homegrown, isCooker, isFridge, offer, pages, reached, served, stillOut, STOPS, thanks } from '../src/game/kitchen';
import { bill, canCook, FIRST, missing, RECIPES, recipe, shop } from '../src/game/pantry';
import type { ItemDef, PlaceDef, RoomDef } from '../src/game/types';

/** The dishes on the buttons of the recipe book. */
const FACES = [...readFileSync('src/ui/sheets/recipes.tsx', 'utf8').match(/const FACE[^=]*= \{([^}]*)\}/)![1]!.matchAll(/: '([\w-]+)'/g)].map((m) => m[1]!);
const read = <T>(f: string): T => JSON.parse(readFileSync(`src/data/${f}`, 'utf8')) as T; const poke = recipe('poke')!; const gumbo = recipe('gumbo')!; const all = Object.fromEntries(RECIPES.map((r) => [r.id, 1]));
const items = readdirSync('src/data').filter((f) => /^items-(?!thumbs)/.test(f)).flatMap((f) => read<ItemDef[]>(f));
describe('kitchens', () => {
  const homes = HOMES.filter((h) => h.id !== 'dorm' && !h.sisters);
  it('are in every home but the dorm, and she can arrive in each of them', () => {
    expect(homes.length).toBe(18);
    for (const h of homes) { const r = read<RoomDef>(`rooms/${h.id}-kitchen.json`); expect(r.kind, h.id).toBe('kitchen'); const a = read<PlaceDef>(`places/${h.id}.json`).arrive.kitchen!; expect(a, h.id).toBeTruthy(); expect(Math.abs(a.at[0] - r.at![0])).toBeLessThan(r.w / 2); expect(Math.abs(a.at[1] - r.at![1])).toBeLessThan(r.d / 2); expect(r.start.items.some((i) => isCooker(i.item)), h.id).toBe(true); expect(r.start.items.some((i) => isFridge(i.item)), h.id).toBe(true); }
  });
  it('know a stove from other things', () => { expect(items.filter((i) => isCooker(i.id)).map((i) => i.id).sort()).toEqual(['kit-cooktop', 'kit-range', 'stove']); expect(isFridge('kit-panel-fridge')).toBe(true); expect(isFridge('kit-drawers')).toBe(false); });
});
describe('the recipe book', () => {
  it('shows what she can cook now first', () => { const l = pages(FIRST); expect(l.length).toBe(RECIPES.length); expect(canCook(FIRST, l[0]!)).toBe(true); expect(canCook(FIRST, l.at(-1)!)).toBe(false); });
  it('finds dishes by place, by what is there and by one ingredient', () => { expect(pages(FIRST, { region: 'oceania' }).every((r) => r.region === 'oceania')).toBe(true); expect(pages(FIRST, { now: true }).map((r) => r.id)).toContain('pancakes'); expect(pages({}, { now: true })).toEqual([]); expect(pages({}, { with: 'saffron' }).every((r) => r.needs.includes('saffron'))).toBe(true); });
  it('lists the fridge without empty places', () => expect(atHome({ egg: 2, rice: 1 })).toEqual(expect.arrayContaining([{ id: 'egg', n: 2 }, { id: 'rice', n: 1 }])));
});
describe('getting what is missing', () => {
  it('takes one packet of each, and more only when asked', () => { const p = { rice: 1 }; expect(basket(p, poke)).toEqual(poke.needs.filter((id) => id !== 'rice')); expect(basket(p, poke, { rice: 2 }).filter((id) => id === 'rice').length).toBe(2); expect(basket(p, poke, { salmon: 1 }).filter((id) => id === 'salmon').length).toBe(2); });
  it('one basket is always enough to cook', () => { for (const r of RECIPES) { const b = basket({}, r); const s = shop({ coins: 999, pantry: {}, free: false }, b, true)!; expect(canCook(s.pantry, r), r.id).toBe(true); expect(s.coins).toBe(999 - bill(b, true).total); } });
  it('knows which way she can pay for', () => { const b = basket({}, poke); const g = bill(b, false).goods; expect(offer({ coins: g, free: false }, b)).toMatchObject({ canRun: true, canBring: false, bring: g + Math.ceil(g / 5) }); expect(offer({ coins: 0, free: true }, b)).toMatchObject({ run: 0, bring: 0, canRun: true, canBring: true }); });
  it('comes home to the right kitchen', () => { const e = { home: 'loft', recipe: 'poke' }; const full = Object.fromEntries(poke.needs.map((n) => [n, 1])); expect(homecoming(e, 'loft', full)).toBe('cook'); expect(homecoming(e, 'loft', {})).toBe('short'); expect(homecoming(e, 'home', full)).toBeNull(); expect(homecoming(null, 'home', full)).toBeNull(); expect(stillOut(e, {})).toBe(e); expect(stillOut(e, full)).toBeNull(); });
});
describe('a finished dish', () => {
  it('always pays for what went into it, and more for harder ones', () => { for (const r of RECIPES) for (const s of [1, 2, 3]) { const t = thanks(r, s, false); expect(t.coins, r.id).toBeGreaterThanOrEqual(costOf(r)); expect(t.coins).toBeGreaterThanOrEqual(4); expect(t.stars).toBe(0); } expect(thanks(gumbo, 3, false).coins).toBeGreaterThan(thanks(recipe('pancakes')!, 3, false).coins); });
  it('takes one portion of each and is counted', () => { const s = { pantry: { ...Object.fromEntries(poke.needs.map((n) => [n, 2])), milk: 1 }, cooked: {} }; const a = served(s, poke, 3); expect(a.first).toBe(true); expect(a.stars).toBe(1); expect(a.pantry[poke.needs[0]!]).toBe(1); expect(a.pantry.milk).toBe(1); const b = served(a, poke, 3); expect(b.first).toBe(false); expect(b.cooked.poke).toBe(2); expect(b.coins).toBeLessThan(a.coins); expect(missing(b.pantry, poke.needs).length).toBe(poke.needs.length); });
  it('celebrates each part of the world and round numbers once', () => {
    let cooked: Record<string, number> = {}; const got: (string | number)[] = []; for (const r of RECIPES) { const w = reached(cooked, r); for (const m of w) got.push(m.region ?? m.n!); cooked = { ...cooked, [r.id]: 1 }; expect(reached(cooked, r)).toEqual([]); }
    expect(got.filter((g) => typeof g === 'string').sort()).toEqual(['africa', 'americas', 'asia', 'europe', 'middle-east', 'oceania']); expect(got.filter((g) => typeof g === 'number')).toEqual([10, 25, RECIPES.length]); expect(cooked).toEqual(all); for (const s of STOPS) expect(items.some((i) => i.id === s.item), s.item).toBe(true);
  });
});
describe('eating', () => { it('knows every dish it names', () => { for (const id of [...COLD, ...Object.values(BY).flatMap((l) => l.split(' ')), ...FACES]) expect(recipe(id), id).toBeTruthy(); }); });
describe('the garden', () => { it('fills the fridge with food, not flowers', () => { expect(homegrown({}, 'corn')).toEqual({ corn: 2 }); expect(homegrown({ corn: 1 }, 'corn', 1)).toEqual({ corn: 2 }); expect(homegrown({}, 'tulip')).toBeNull(); expect(homegrown({}, 'rock')).toBeNull(); }); });
