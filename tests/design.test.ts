import { beforeEach, describe, expect, it } from 'vitest';
import { change, unpaid } from '../src/game/closet';
import { FABRICS, fitDesigns, freshName, keepDesigns, MAX_DESIGNS, MAX_NAME, nameFor, nextId, ownClothes, rename, shapeOf, shapes, startDesign, surpriseDesign, toGarment, twoTone, without, type Design } from '../src/game/design';
import { CLOTHES, garment, outfitKey, START_OUTFIT, type Outfit } from '../src/game/outfit';
import { fresh, openSave, SAVE_VERSION } from '../src/game/save';

const D = (id: number, more: Partial<Design> = {}): Design => ({ id: `own:${id}`, cut: 'plain-tee', fab: 18, a: '#d9b48a', b: '#33211a', motif: 1, name: 'Mine', ...more });
const free = (g: { price: number }): boolean => !g.price;
beforeEach(() => keepDesigns([]));

describe('her own designs', () => {
  it('become real clothes that everyone can look up, but not clothes for the shop', () => {
    const n = CLOTHES.length; keepDesigns([D(1), D(2, { cut: 'pleated-skirt', motif: 0 })]); const g = garment.get('own:1')!;
    expect(g).toMatchObject({ slot: 'top', cut: 'plain-tee', fab: 18, price: 0, motif: 1, bare: true }); expect(CLOTHES.length).toBe(n); expect(CLOTHES.some((c) => c.id.startsWith('own'))).toBe(false); expect(ownClothes([D(1), D(2)]).map((c) => c.id)).toEqual(['own:2', 'own:1']);
    keepDesigns([]); expect(garment.has('own:1')).toBe(false);
  });
  it('has a color for every part of every shape', () => { for (const g of shapes(() => true)) { const s = shapeOf(g.cut ?? g.id)!; expect(toGarment({ ...D(1), cut: g.cut ?? g.id }).cols[0]!.length).toBeGreaterThanOrEqual(s.cols[0]!.length); } });
  it('offers each shape once, and only from clothes that are hers', () => { const l = shapes(free); const cuts = l.map((g) => g.cut ?? g.id); expect(new Set(cuts).size).toBe(cuts.length); expect(l.every((g) => !g.price)).toBe(true); for (const s of ['top', 'bottom', 'dress', 'coat', 'shoes', 'bag', 'hat']) expect(l.some((g) => g.slot === s), s).toBe(true); });
  it('surprises are always possible designs with names that fit', () => { for (const g of shapes(() => true)) for (let i = 0; i < 25; i++) { const d = surpriseDesign(g.cut ?? g.id); expect(fitDesigns([{ ...d, id: 'own:1', name: 'x' }])).toHaveLength(1); const n = nameFor(d); expect(n.length).toBeGreaterThan(3); expect(n.length).toBeLessThanOrEqual(MAX_NAME); } });
  it('gives each new one a name of its own', () => { const a = D(1); a.name = freshName([], a); expect(freshName([a], a)).not.toBe(a.name); expect(freshName([a], a, 'own:1')).toBe(a.name); expect(rename(a, '   ').name).toBe(nameFor(a)); expect(rename(a, 'x'.repeat(90)).name.length).toBe(MAX_NAME); expect(nextId([D(4), D(2)])).toBe('own:5'); });
  it('knows whether a second color would show', () => { expect(twoTone({ ...startDesign(garment.get('leggings')!), fab: 14 })).toBe(false); expect(twoTone({ ...startDesign(garment.get('leggings')!), fab: 18 })).toBe(true); });
  it('changes what someone wears when a design changes under the same id, but not when its name does', () => { const o: Outfit = { ...START_OUTFIT, top: { id: 'own:1', col: 0 } }; keepDesigns([D(1)]); const k = outfitKey(o); keepDesigns([D(1, { name: 'Other' })]); expect(outfitKey(o)).toBe(k); keepDesigns([D(1, { a: '#112233' })]); expect(outfitKey(o)).not.toBe(k); });
  it('costs nothing in the shop', () => { keepDesigns([D(1)]); expect(unpaid(change(START_OUTFIT, 'top', { id: 'own:1', col: 0 }), (_i, p) => !p)).toEqual([]); });
  it('leaves her dressed when it is removed', () => {
    const d = D(1, { cut: 'sundress' }); keepDesigns([d]); const o = change(START_OUTFIT, 'dress', { id: 'own:1', col: 0 }); expect(without(o, d, () => true).dress?.id).not.toContain('own'); const n = without(o, d, () => false); expect(n.dress).toBeUndefined(); expect(n.top && n.bottom).toBeTruthy(); expect(without(START_OUTFIT, d, free)).toBe(START_OUTFIT);
  });
});

describe('designs in a save', () => {
  const save = (designs: unknown, outfit: unknown = START_OUTFIT): string => JSON.stringify({ ...fresh(), designs, people: [{ name: 'A', look: {}, pic: '', outfit, saved: [outfit] }] });
  it('opens old saves that have none', () => { const { designs: _, ...old } = fresh(); const s = openSave(JSON.stringify({ ...old, coins: 77 })); expect(s.designs).toEqual([]); expect(s.coins).toBe(77); expect(s.v).toBe(SAVE_VERSION); });
  it('comes back as it was, on her and in her outfits', () => { const o = { ...START_OUTFIT, top: { id: 'own:3', col: 0 } }; const s = openSave(save([D(3)], o)); expect(s.designs).toEqual([D(3)]); expect(s.people[0]!.outfit).toEqual(o); expect(s.people[0]!.saved[0]).toEqual(o); expect(openSave(JSON.stringify(s))).toEqual(s); });
  it('never breaks on broken designs', () => {
    for (const bad of [null, 7, 'x', {}, [null, 3, [], 'own:1', {}], [{ ...D(1), id: 'own:x' }], [{ ...D(1), id: 'star-hoodie' }], [{ ...D(1), cut: '../secret' }], [{ ...D(1), cut: 'round-shades' }], [{ ...D(1), cut: 9 }]]) { const s = openSave(save(bad, { ...START_OUTFIT, top: { id: 'own:1', col: 0 } })); expect(s.designs).toEqual([]); expect(s.people[0]!.outfit.top).toEqual(START_OUTFIT.top); }
    const [d] = openSave(save([{ id: 'own:1', cut: 'plain-tee', fab: 999, a: 'red', b: null, motif: -4, name: { a: 1 } }])).designs; expect(d).toMatchObject({ fab: 0, motif: 0 }); expect(d!.a).toMatch(/^#[0-9a-f]{6}$/); expect(d!.b).toMatch(/^#[0-9a-f]{6}$/); expect(d!.name).toBeTruthy();
    expect(openSave(save([D(1), D(1, { name: 'Twice' })])).designs).toHaveLength(1); expect(openSave(save([D(1, { cut: 'cuffed-jeans' })])).designs[0]!.motif).toBe(0); expect(openSave(save(Array.from({ length: 90 }, (_, i) => D(i + 1)))).designs).toHaveLength(MAX_DESIGNS);
  });
  it('has fabrics with their own numbers and names', () => { expect(new Set(FABRICS.map((f) => f.n)).size).toBe(FABRICS.length); expect(new Set(FABRICS.map((f) => f.name)).size).toBe(FABRICS.length); });
});
