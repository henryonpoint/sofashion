import { describe, expect, it, vi } from 'vitest';
import items from '../src/data/items-library.json';
import { bookOf, BOOKS, borrow, fitLoans, giveBack, MAX_LOANS, newLoans, thingOf } from '../src/game/loans';
import { FOUND, recipe, RECIPES } from '../src/game/pantry';
import { pages } from '../src/game/kitchen';
import { takeOut } from '../src/game/pieces';
import { openSave, fresh } from '../src/game/save';
import { art } from '../src/ui/art';
import { VOLUMES } from '../src/world/library/volumes';

vi.hoisted(() => { const g = globalThis as Record<string, unknown>; g.addEventListener ??= () => {}; g.document ??= { addEventListener: () => {}, visibilityState: 'visible' }; });
describe('library loans', () => {
  it('has a page-turner, a cover and a thing for the shelf for every book', () => {
    expect(VOLUMES.map((v) => v.id)).toEqual(BOOKS.map((b) => b.id)); expect(VOLUMES.map((v) => v.name)).toEqual(BOOKS.map((b) => b.name)); const l = JSON.stringify(items); BOOKS.forEach((b, i) => { expect(art[`x-lb-b${i}`], b.id).toBeTruthy(); expect(l).toContain(`"${thingOf(b.id)}"`); expect(bookOf(thingOf(b.id))).toBe(b.id); }); for (const v of VOLUMES) for (const n of v.need) expect(art[n], `${v.id} ${n}`).toBeTruthy();
  });
  it('lends a few at a time, never the same twice, and always takes them back', () => {
    let l = borrow(newLoans(), BOOKS.map((b) => b.id)); expect(l.out).toHaveLength(MAX_LOANS); expect(borrow(l, [l.out[0]!]).out).toEqual(l.out); const id = l.out[0]!; l = giveBack(l, id); expect(l.out).not.toContain(id); expect(l.read).toContain(id); expect(l.back).toBe(1); expect(giveBack(l, id).back).toBe(1); expect(borrow(l, [id]).out).toContain(id);
  });
  it('opens old and odd saves, and keeps no name on the card', () => {
    expect(openSave(JSON.stringify({ rooms: {}, coins: 5 })).loans).toEqual(newLoans()); expect(fitLoans({ out: ['pop', 'pop', 'nope', 3], read: 'x', card: 99, back: -4 })).toEqual({ ...newLoans(), out: ['pop'], ...(fitLoans({ out: ['pop'] }).read.length ? { read: fitLoans({ out: ['pop'] }).read } : {}) }); expect(Object.values(fresh().loans).flat().every((v) => typeof v !== 'string')).toBe(true);
  });
  it('takes a returned book out of every home', () => { const r = { dorm: { items: [{ id: '1', item: 'lib-pop', col: 0 }, { id: '2', item: 'lib-sea', col: 0 }] } } as unknown as Parameters<typeof takeOut>[0]; expect(JSON.stringify(takeOut(r, 'lib-pop'))).not.toContain('lib-pop'); expect(JSON.stringify(takeOut(r, 'lib-pop'))).toContain('lib-sea'); });
  it('gives a recipe only to those who read the cookbook', () => { const id = FOUND[0]!.id; expect(recipe(id)).toBeTruthy(); expect(RECIPES.some((r) => r.id === id)).toBe(false); expect(pages({}).some((r) => r.id === id)).toBe(false); expect(pages({}, { done: [`recipe:${id}`] })[0]!.id).toBe(id); });
});
