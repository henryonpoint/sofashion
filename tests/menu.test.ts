import { expect, it } from 'vitest';
import { arrange, BASES, courseOf, fitCreation, FORM, GARNISHES, HOUSE, LAYOUTS, luck, MAINS, MAX_BITS, MAX_MENU, nextDish, PLATES, rest, SAUCES, thin, tonight, withDish, WORDS, type Creation } from '../src/game/menu';
import { fresh, openSave } from '../src/game/save';

const some = (i: number, id = `m-${i + 1}`): Creation => { const c = i % 2 ? 'sweet' : 'savory'; const of = <T extends { id: string; course?: string }>(l: readonly T[]): T[] => l.filter((x) => !x.course || x.course === c); const p = (l: readonly { id: string }[], k: number): string => of(l as { id: string; course?: string }[])[Math.floor(luck(i, k) * of(l as { id: string }[]).length)]!.id; const d = { plate: p(PLATES, 1), base: p(BASES, 2), main: p(MAINS, 3), sauce: p(SAUCES, 4), garnish: [...new Set([p(GARNISHES, 5), p(GARNISHES, 6), p(GARNISHES, 7)])] }; return { id, name: [WORDS.first[i % 16]!, WORDS.last[i * 3 % 16]!], ...d, ...arrange(d, LAYOUTS[i % 5], i), on: true }; };
it('plates every mix inside the plate, with room left to add more', () => {
  for (let i = 0; i < 400; i++) { const d = some(i); expect(d.bits.length).toBeGreaterThan(3); expect(d.bits.length).toBeLessThan(MAX_BITS - 10); for (const b of d.bits) { expect(FORM[b.k], b.k).toBeDefined(); expect(Math.hypot(b.x, b.z)).toBeLessThan(105); expect(Number.isInteger(b.x) && Number.isInteger(b.z)).toBe(true); } for (const y of rest(d.bits)) expect(y).toBeLessThan(95); for (const l of d.lines) expect(l.p.every(Number.isInteger)).toBe(true); }
});
it('keeps her dishes in the save exactly as they were', () => {
  const menu = Array.from({ length: MAX_MENU }, (_, i) => some(i)); const s = openSave(JSON.stringify({ ...fresh(), menu })); expect(s.menu).toEqual(menu); expect(withDish(menu, some(40, 'm-99'))).toBeNull(); expect(withDish(menu, { ...some(40), id: 'm-3' })!.length).toBe(MAX_MENU); expect(nextDish(menu)).toBe('m-13'); expect(JSON.stringify(menu).length).toBeLessThan(40000);
});
it('opens saves from before, and throws out what makes no sense', () => {
  const old = JSON.parse(JSON.stringify(fresh())) as Record<string, unknown>; delete old.menu; expect(openSave(JSON.stringify(old)).menu).toEqual([]);
  for (const menu of [null, 'x', [null, 3, {}], [{ id: 'm-1', plate: 'nope' }]]) expect(openSave(JSON.stringify({ ...fresh(), menu })).menu).toEqual([]);
  const d = fitCreation({ ...some(1), name: ['rude word', 4], bits: [{ k: 'viola', x: 1e9, z: NaN, t: 0 }, { k: 'toString', x: 1, z: 1, t: 1 }], lines: [{ how: 'boom', c: 'beet', p: [1, 2] }] })!; expect(d.name.every((w) => [...WORDS.first, ...WORDS.last].includes(w))).toBe(true); expect(d.bits.length).toBeGreaterThan(3);
});
it('always has something savory and something sweet on tonight', () => {
  for (const m of [[], [some(0)], [some(1)], [some(0), some(1)], [{ ...some(0), on: false }]]) { const t = tonight(m); expect(t.some((d) => courseOf(d) === 'savory')).toBe(true); expect(t.some((d) => courseOf(d) === 'sweet')).toBe(true); expect(new Set(t.map((d) => d.id)).size).toBe(t.length); for (const d of m) expect(t.includes(d)).toBe(d.on); } expect(HOUSE.every((d) => d.bits.length)).toBe(true);
});
it('keeps long lines short', () => { expect(thin(Array.from({ length: 400 }, (_, i) => i / 3)).length).toBe(80); });
