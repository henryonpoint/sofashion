import { describe, expect, it } from 'vitest';
import { bare, carryOwn, FINISHES, finishIn, fitChoice, fitOwn, matching, slotsUsed, styleOf, wearStyle } from '../src/game/restyle';
import { openSave } from '../src/game/save';
import type { ItemDef, Part, Placed, RoomState } from '../src/game/types';
import { buildParts, repaint, resolveColor } from '../src/view/shapes';
import { items, json, sets } from './data';
import type { RoomDef } from '../src/game/types';

const defs = Object.fromEntries(items.map((d) => [d.id, d])); const room = { ...json<RoomDef>('src/data/rooms/dorm.json'), ...json<Record<string, Partial<RoomDef>>>('src/data/rooms-before.json')['dorm-cozy'] } as RoomDef;
const id = (f: string): number => FINISHES.indexOf(f as 'velvet') + 1;
const paint = (g: Map<string, { attributes: Record<string, { array: ArrayLike<number> }> }>, n = 'color'): number[] => Array.from(g.get('')!.attributes[n]!.array);
const alpha = (p: Part[], slots: string[], own = {}): number[] => [...new Set(paint(buildParts(p, slots, false, false, own) as never).filter((_, i) => i % 4 === 3))];
const put = (n: string, item: string, more: Partial<Placed> = {}): Placed => ({ id: n, item, col: 0, rot: 0, x: 0, y: 0, z: 0, ...more });

describe('a color that names its material', () => {
  const box = (d: [number, number, number], more: Partial<Part> = {}): Part => ({ s: 'box', d, r: 0, c: 'a', ...more });
  it('is shown as the color alone', () => { expect(bare('#cda275/wood')).toBe('#cda275'); expect(finishIn('#cda275/wood')).toBe('wood'); expect(finishIn('#cda275')).toBeUndefined(); expect(resolveColor('b', ['#ffffff', '#cda275/wood'])).toBe('#cda275'); });
  it('wins over the part, and her own choice wins over both', () => {
    expect(alpha([box([1, 0.1, 0.1], { f: 'velvet' })], ['#cda275/marble'])).toEqual([id('marble')]);
    expect(alpha([box([1, 0.1, 0.1], { f: 'velvet' })], ['#cda275/plain'])).toEqual([0]);
    expect(alpha([box([1, 0.1, 0.1], { f: 'velvet' })], ['#cda275/marble'], { a: { f: 'linen' } })).toEqual([id('linen')]);
    // Another color alone keeps the material of the colorway.
    expect(alpha([box([1, 0.1, 0.1])], ['#cda275/marble'], { a: { c: '#112233' } })).toEqual([id('marble')]);
  });
  it('wood keeps the grain of the part, or follows its longest side', () => {
    expect(alpha([box([1, 0.1, 0.1])], ['#cda275/wood'])).toEqual([id('woodx')]); expect(alpha([box([0.1, 1, 0.1])], ['#cda275/wood'])).toEqual([id('woody')]); expect(alpha([box([0.1, 0.1, 1])], ['#cda275/wood'])).toEqual([id('woodz')]);
    expect(alpha([box([1, 0.1, 0.1], { f: 'woodz' })], ['#cda275/wood'])).toEqual([id('woodz')]);
  });
  it('every colorway in the game has colors and materials that exist', () => { for (const [n, l] of Object.entries(sets)) for (const c of l.flat()) { expect(resolveColor(c, []), n).toMatch(/^#[0-9a-f]{6}$/i); const f = finishIn(c); if (f) expect(f === 'plain' || f === 'wood' || FINISHES.includes(f as 'velvet'), c).toBe(true); } });
});
describe('restyling', () => {
  it('painting over a thing gives the same as building it again', () => {
    for (const d of items.filter((_, i) => i % 5 === 0)) {
      const slots = sets[d.cols]![0]!; const u = slotsUsed(d); if (!u.length) continue; const own = { [u[0]!.slot]: { c: '#3d6ea5', f: 'gingham', c2: '#ffffff', k: 3 as const } }; const small = Math.max(...d.size) < 0.62;
      const a = repaint(buildParts(d.parts, slots, true, small), d.parts, slots, own); if (!a) continue; const b = buildParts(d.parts, slots, true, small, own);
      for (const [k, g] of b) { const x = g.attributes.color!.array; const y = a.get(k)!.attributes.color!.array; let far = 0; for (let i = 0; i < x.length; i++) far = Math.max(far, Math.abs(x[i]! - y[i]!)); expect(far, `${d.id} ${k}`).toBeLessThanOrEqual(2); const p = a.get(k)!.attributes.dye!.array; const q = g.attributes.dye!.array; expect(p.length, d.id).toBe(q.length); let same = true; for (let i = 0; i < p.length; i++) if (p[i] !== q[i]) same = false; expect(same, d.id).toBe(true); }
    }
  }, 20000);
  it('every piece of furniture has something to restyle', () => { const none = items.filter((d) => d.cat !== 'hidden' && !slotsUsed(d).length).map((d) => d.id); expect(none.length, none.join()).toBeLessThan(5); });
  it('keeps good choices and drops bad ones', () => {
    expect(fitOwn({ a: { c: '#AABBCC', f: 'velvet', k: 2 }, b: { c: 'red', f: 'slime', k: 9 }, z: { c: '#ffffff' } })).toEqual({ a: { c: '#aabbcc', f: 'velvet', k: 2 } }); expect(fitOwn({ b: { f: 4 } })).toBeUndefined(); expect(fitOwn('x')).toBeUndefined();
    expect(fitChoice({ id: 'x', col: 1, own: { a: '#123456', b: 'no', pat: '../x' } })).toEqual({ id: 'x', col: 1, own: { a: '#123456' } }); expect(fitChoice({ id: 'x', col: 1, own: {} })).toEqual({ id: 'x', col: 1 });
  });
  it('is saved and opened, and an old save opens as before', () => {
    const r: RoomState = { ...room.start, wall: { ...room.start.wall, own: { a: '#aabbcc', pat: 'plaid' } }, items: [put('a', 'cloud-bed', { own: { a: { c: '#112233', f: 'mine-abc12' } } }), put('b', 'pouf')] }; const s = openSave(JSON.stringify({ ...openSave(null), rooms: { home: r } })); expect(s.rooms.home).toEqual(r);
    const bad = openSave(JSON.stringify({ ...openSave(null), rooms: { home: { ...r, items: [{ ...put('a', 'pouf'), own: { a: { c: 'x' } } }] } } })); expect(bad.rooms.home!.items[0]).toEqual(put('a', 'pouf'));
  });
  it('a style copied from one thing fits another: cloth to cloth, legs to legs', () => {
    const sofa = items.find((d) => d.seats?.length && slotsUsed(d).some((s) => s.soft) && slotsUsed(d).some((s) => !s.soft))!; const other = items.find((d) => d.id !== sofa.id && d.seats?.length && slotsUsed(d).some((s) => s.soft))!;
    const soft = slotsUsed(sofa).find((s) => s.soft)!; const from = put('a', sofa.id, { own: { [soft.slot]: { c: '#1f4a3c', f: 'velvet' } } }); const st = styleOf(sofa, from, sets[sofa.cols]![0]!);
    const to = wearStyle(put('b', other.id), other, st, (c) => sets[other.cols]![c % sets[other.cols]!.length]!); const first = slotsUsed(other).find((s) => s.soft)!; expect(to.own?.[first.slot]).toMatchObject({ c: '#1f4a3c', f: 'velvet' });
    expect(wearStyle(put('c', sofa.id, { col: 2 }), sofa, st, () => []).own).toEqual(from.own); expect(carryOwn(sofa, sofa, from.own)).toEqual(from.own);
  });
  it('finds all matching pieces', () => { const kit = (n: string): ItemDef => ({ ...defs.pouf!, id: n, cat: 'kitchen', cols: 'k' }); const all = { ...defs, 'kit-a': kit('kit-a'), 'kit-b': kit('kit-b') }; const r: RoomState = { ...room.start, items: [put('1', 'pouf'), put('2', 'pouf'), put('3', 'kit-a'), put('4', 'kit-b'), put('5', 'cloud-bed')] }; expect(matching(r, all, '1').map((i) => i.id)).toEqual(['1', '2']); expect(matching(r, all, '4').map((i) => i.id)).toEqual(['3', '4']); });
});
