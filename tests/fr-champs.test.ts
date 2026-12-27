import { describe, expect, it } from 'vitest';
import { ITEMS } from '../src/view/build';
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
