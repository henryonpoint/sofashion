import { describe, expect, it } from 'vitest';
import home from '../src/data/rooms/home.json';
import { BOX, deliver } from '../src/game/deliver';
import { lies, PACKS, price, ROOM } from '../src/game/candy';
import { BLANKS, DYES, mixed, priceOf, PRINTS, recut, startOf } from '../src/game/denim';
import { FABRICS, fitDesigns, hasMotif, shapeOf } from '../src/game/design';
import { incoming, outgoing } from '../src/game/cloud';
import { ART_MOST, artItem, fitPaintings, freeSlot, noPaintings, SLOTS, slotOf as artSlot, withPainting } from '../src/game/painting';
import { fresh, openSave } from '../src/game/save';
import { flip, leaf, POSTERS, RECORDS, TUNE } from '../src/game/records';
import { CLOTHS, COLORS, EXTRAS, NEW_PLUSH, plushItem, plushOwn, SHAPES, surprise } from '../src/game/plush';
import { autoPlace } from '../src/game/placement';
import { fitOwn } from '../src/game/restyle';
import type { RoomDef } from '../src/game/types';
import { SLEEVES } from '../src/view/sleeves';
import { items } from './data';

const ITEMS = Object.fromEntries(items.map((d) => [d.id, d]));

describe('records', () => {
  it('every record has a picture and a tune', () => { expect(SLEEVES).toHaveLength(RECORDS); expect(TUNE).toHaveLength(RECORDS); expect(TUNE.every((t) => t >= 0 && t < 6)).toBe(true); });
  it('flipping stops at both ends', () => { expect(flip(0, -1)).toBe(0); expect(flip(RECORDS - 1, 3)).toBe(RECORDS - 1); expect(flip(4, 2)).toBe(6); });
  it('the one she looks at sticks out, the ones before it lean to the front', () => { expect(leaf(3, 3).up).toBeGreaterThan(leaf(4, 3).up); expect(leaf(2, 3).lean).toBeGreaterThan(20); expect(leaf(5, 3).lean).toBeLessThan(0); });
  it('sells posters that exist, some of them for nothing', () => { expect(POSTERS.every((i) => ITEMS[i])).toBe(true); expect(POSTERS.some((i) => !ITEMS[i]!.price)).toBe(true); });
});
describe('delivery', () => {
  const room = home as unknown as RoomDef;
  it('puts a box in a room she never changed, and everything else stays', () => { const s = deliver(room, undefined, { item: 'poster-wave', col: 0 }, ITEMS, 'a')!; expect(s.items.length).toBe(room.start.items.length + 1); const b = s.items.find((i) => i.id === BOX)!; expect(b.pack!.map((i) => i.item)).toEqual(['poster-wave']); });
  it('fills the same box, keeps her colors, and stops when it is full', () => { let s = deliver(room, undefined, { item: 'kid-bear', col: 1, own: { a: { c: '#ff0000' } } }, ITEMS, 'n0')!; for (let i = 1; i < 24; i++) s = deliver(room, s, { item: 'kid-bunny', col: 0 }, ITEMS, `n${i}`)!; const b = s.items.filter((i) => i.item === 'moving-box' && i.id === BOX); expect(b).toHaveLength(1); expect(b[0]!.pack).toHaveLength(24); expect(b[0]!.pack![0]!.own!.a!.c).toBe('#ff0000'); expect(deliver(room, s, { item: 'kid-bunny', col: 0 }, ITEMS, 'x')).toBeNull(); });
  it('refuses what does not exist', () => { expect(deliver(room, undefined, { item: 'nope', col: 0 }, ITEMS, 'a')).toBeNull(); });
});
describe('plush', () => {
  it('every shape with every extra is a real thing', () => { for (const shape of SHAPES) for (const extra of EXTRAS) { const d = ITEMS[plushItem({ ...NEW_PLUSH, shape, extra })]!; expect(d, `${shape} ${extra}`).toBeTruthy(); expect(d.place).toBe('small'); } });
  it('keeps every fabric and color through the save', () => { for (const cloth of CLOTHS) for (const body of COLORS) { const own = plushOwn({ ...NEW_PLUSH, cloth, body }); expect(fitOwn(own)).toEqual(own); } });
  it('a surprise never hides the details', () => { for (let i = 0; i < 50; i++) { const p = surprise(); expect(p.detail).not.toBe(p.body); } });
});
describe('a plush at home', () => {
  it('a painting goes beside the curtains, not onto them', () => { const room = home as unknown as RoomDef; const s = autoPlace(room, room.start, ITEMS, ITEMS['own-art-1']!)!; expect(s.wall).toBeTruthy(); if (s.wall === 'back') expect(Math.abs(s.x - room.window.x)).toBeGreaterThan(room.window.w / 2 + 0.36 + 0.36); });
  it('sits on a sofa or a table, not on the floor', () => { const room = home as unknown as RoomDef; const s = autoPlace(room, room.start, ITEMS, ITEMS['own-plush-bear-bow']!)!; expect(s.on).toBeTruthy(); });
});
describe('pick and mix', () => {
  it('every piece has its own place, inside what holds it', () => { for (const q of PACKS) { const l = Array.from({ length: ROOM[q] }, (_, i) => lies(q, i)); expect(l.flat().every(Number.isFinite)).toBe(true); l.forEach((a, i) => l.slice(i + 1).forEach((b) => expect(Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), `${q} ${i}`).toBeGreaterThan(0.015))); expect(Math.max(...l.map(([x, , z]) => Math.hypot(x, z)))).toBeLessThan(q === 'box' ? 0.16 : 0.095); } });
  it('costs a little, more for more', () => { expect(price(0)).toBe(0); expect(price(4)).toBe(5); expect(price(36)).toBeLessThan(20); });
});
describe('denim lab', () => {
  it('every piece, dye and print survives the save', () => { for (const cut of BLANKS) { expect(shapeOf(cut), cut).toBeTruthy(); for (const fab of PRINTS) { expect(FABRICS.some((f) => f.n === fab)).toBe(true); for (const a of DYES) { const d = { ...mixed(startOf(cut), { a }), fab }; expect(fitDesigns([{ ...d, id: 'own:1', name: 'x' }])[0]).toEqual({ ...d, id: 'own:1', name: 'x' }); } } } });
  it('two colors stay two colors', () => { let d = startOf('boxy-tee'); for (const a of DYES) for (const b of DYES) { d = mixed(d, { a }); expect(d.a).not.toBe(d.b); d = mixed(d, { b }); expect(d.a).not.toBe(d.b); } });
  it('only a top keeps its picture', () => { for (const c of BLANKS) expect(recut({ ...startOf(c), motif: 2 }, c).motif).toBe(hasMotif(shapeOf(c)!.slot) ? 2 : 0); });
  it('the first one is free when the piece is hers', () => { expect(priceOf('boxy-tee', true, () => true)).toBe(0); expect(priceOf('boxy-tee', false, () => true)).toBe(10); expect(priceOf('denim-jacket', false, () => false)).toBe(50); });
});
describe('her paintings', () => {
  const pic = `data:image/jpeg;base64,${'A'.repeat(500)}`;
  it('six places, each with a thing for the wall', () => { for (let i = 0; i < SLOTS; i++) { const d = ITEMS[artItem(i)]!; expect(d.place).toBe('wall'); expect(d.parts.filter((q) => q.g === 'mine').length).toBe(1); expect(artSlot(d.id)).toBe(i); } expect(artSlot('own-plush-bear')).toBe(-1); });
  it('an old save gets six empty ones, and nonsense or something too big is left out', () => { expect(openSave(JSON.stringify({ v: 1, coins: 5 })).paintings).toEqual(noPaintings()); expect(fitPaintings([pic, 5, 'https://example.com/a.png', `${pic}${'A'.repeat(ART_MOST)}`, pic, pic, pic])).toEqual([pic, '', '', '', pic, pic]); });
  it('goes through the save unchanged', () => { const l = withPainting(noPaintings(), 3, pic); expect(openSave(JSON.stringify({ ...fresh(), paintings: l })).paintings).toEqual(l); expect(freeSlot(l)).toBe(0); expect(freeSlot(Array(6).fill(pic))).toBe(-1); });
  it('what is left out online stays here', () => { const s = { ...fresh(), paintings: withPainting(noPaintings(), 1, pic) }; expect(openSave(incoming(outgoing(s, 4), s)).paintings).toEqual(s.paintings); expect(openSave(incoming(outgoing(s), fresh())).paintings).toEqual(s.paintings); });
});
