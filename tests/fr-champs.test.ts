import { describe, expect, it } from 'vitest';
import { ITEMS } from '../src/view/build';
import { FLAVORS, patterned, PLACES, TOPS, towerOwn } from '../src/world/france/macaron';
import { CUTS, gownItem, gownOwn, latestGown, PINS, SPOTS, surpriseGown, TRIMS, trimParts } from '../src/world/france/gown';

describe('gowns from the fashion house', () => {
  it('every cut exists plain and with every trimming, pinned where the pictures show it', () => {
    for (const cut of CUTS) { expect(SPOTS[cut]).toHaveLength(PINS); const plain = ITEMS[`own-gown-${cut}`]!; expect(plain.place).toBe('floor'); for (const t of TRIMS) { const d = ITEMS[`own-gown-${cut}-${t}`]!; expect(d.parts.length, d.id).toBe(plain.parts.length + PINS * trimParts(t).length); } }
  });
  it('a surprise can always be made, and its colors reach home', () => { for (let i = 0; i < 60; i++) { const p = surpriseGown(); expect(ITEMS[gownItem(p)]).toBeDefined(); const o = gownOwn(p); expect(o.a!.c).toBe(p.main); expect(o.c!.c).toBe(p.tint); expect(p.second).not.toBe(p.main); } });
  it('the newest one is found in a room or in its box', () => {
    expect(latestGown({ rooms: {} })).toBeNull(); const box = { item: 'moving-box', col: 0, pack: [{ item: 'own-gown-suit-rose', col: 0, own: { a: { c: '#fff' } } }] };
    expect(latestGown({ rooms: { home: { items: [{ item: 'own-gown-ball-bow', col: 0 }, box] } } })!.item).toBe('own-gown-suit-rose');
  });
});

describe('the macaron tower from the tea room', () => {
  it('goes home with every topping and the color she used most in each ring', () => {
    for (const t of TOPS) expect(ITEMS[`own-macarons-${t}`]).toBeDefined(); const l = PLACES.map((q, i) => (i === 0 ? 9 : q.row)); const o = towerOwn(l);
    expect([o.a!.c, o.b!.c, o.c!.c, o.d!.c]).toEqual([0, 1, 2, 3].map((f) => FLAVORS[f]![0]));
  });
  it('a surprise fills every place with a real flavor', () => { for (let i = 0; i < 40; i++) { const l = patterned(); expect(l).toHaveLength(PLACES.length); for (const f of l) expect(FLAVORS[f]).toBeDefined(); } });
});
