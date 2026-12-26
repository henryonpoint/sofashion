import { describe, expect, it } from 'vitest';
import { garment } from '../src/game/outfit';
import { addMark, addNote, BOWS, edge, keepIn, kept, KINDS, lessNote, liquid, MAX_MARKS, MAX_NOTES, METALS, NEW_BOARD, NEW_JEWEL, NEW_SCENT, NOTES, openBoard, openJewel, openScent, packBoard, packJewel, packScent, SETS, SHAPES, STONES, wearable } from '../src/game/keepsakes';

describe('jewelry', () => {
  it('can be worn only where the wardrobe has the same piece in that color', () => {
    let n = 0; for (let kind = 0; kind < KINDS.length; kind++) for (let metal = 0; metal < METALS.length; metal++) for (let stone = 0; stone < STONES.length; stone++) for (let set = 0; set < SETS.length; set++) { const w = wearable({ kind, metal, stone, cut: 0, set }); if (!w) continue; n++; expect(kind).toBeGreaterThan(0); const g = garment.get(w.id)!; expect(g.slot).toBe(w.slot); expect(w.col).toBeLessThan(g.cols.length); }
    expect(n).toBeGreaterThan(10);
  });
  it('is remembered', () => { expect(openJewel(packJewel(NEW_JEWEL))).toEqual(NEW_JEWEL); for (const s of ['', '9', '00z00', 'xxxxxx']) expect(openJewel(s)).toBeNull(); });
});
describe('scents', () => {
  it('take every note and never fill up', () => { let s = NEW_SCENT; for (let i = 0; i < 20; i++) s = addNote(s, i % NOTES.length); expect(s.notes).toHaveLength(MAX_NOTES); expect(lessNote(s).notes).toHaveLength(MAX_NOTES - 1); expect(lessNote(NEW_SCENT).notes).toHaveLength(0); });
  it('have a color of their own', () => { for (let a = 0; a < NOTES.length; a++) for (let b = 0; b < NOTES.length; b++) for (const c of liquid({ ...NEW_SCENT, notes: [a, b] })) expect(c).toMatch(/^#[0-9a-f]{6}$/); expect(liquid(NEW_SCENT)[0]).toMatch(/^#/); });
  it('are remembered', () => { const s = { notes: [1, 7, 0], bottle: 3, top: 2, bow: BOWS.length - 1 }; expect(openScent(packScent(s))).toEqual(s); expect(openScent('zz')).toBeNull(); expect(openScent('')).toBeNull(); });
});
describe('surfboards', () => {
  it('have a smooth outline that fits', () => { for (let s = 0; s < SHAPES.length; s++) for (let t = 0; t <= 1; t += 0.02) { const e = edge(s, t); expect(e).toBeGreaterThanOrEqual(0); expect(e).toBeLessThanOrEqual(0.5); if (t > 0.3 && t < 0.7) expect(e).toBeGreaterThan(0.4); } });
  it('are remembered with everything on them', () => { let b = NEW_BOARD; for (let i = 0; i < 300; i++) b = addMark(b, { k: i % 8, c: i % 8, x: (i % 36) / 35, y: i / 300 }); expect(b.marks).toHaveLength(MAX_MARKS); const c = openBoard(packBoard(b))!; expect(c.marks).toHaveLength(MAX_MARKS); c.marks.forEach((m, i) => { expect(m.k).toBe(b.marks[i]!.k); expect(m.x).toBeCloseTo(b.marks[i]!.x, 1); expect(m.y).toBeCloseTo(b.marks[i]!.y, 2); }); for (const s of ['', '000', '00000', '9999', '0000zzzzz']) expect(openBoard(s)).toBeNull(); });
});
describe('keeping things', () => {
  it('keeps the newest and leaves everything else alone', () => { let d = ['new:home', 'perfume-first']; for (let i = 0; i < 5; i++) d = keepIn(d, 'scent', `00${i}`, 3); expect(d).toEqual(['new:home', 'perfume-first', 'scent:002', 'scent:003', 'scent:004']); expect(keepIn(d, 'scent', '003', 3)).toEqual(['new:home', 'perfume-first', 'scent:002', 'scent:004', 'scent:003']); expect(kept(d, 'scent', openScent)).toHaveLength(3); });
});
