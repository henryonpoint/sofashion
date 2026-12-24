import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import crew from '../src/data/crew.json';
import { newHeap } from '../src/game/samples';
import { TILE, twins, wraps } from '../src/game/fabric';
import { fitLook } from '../src/game/look';
import { fitOutfit, garment } from '../src/game/outfit';
import { MAX_COVERS, openSave } from '../src/game/save';
import { BACKS, hearts, newMood } from '../src/game/shoot';
import { DESKS, FLOORS, levelOf, promotion, STORIES } from '../src/game/work';

const many = (f: () => void): void => { for (let i = 0; i < 200; i++) f(); };
describe('moving up at work', () => {
  it('opens each desk at its number of stars', () => { expect([0, 3, 4, 9, 10, 500].map((n) => levelOf(n))).toEqual([0, 0, 1, 1, 2, 2]); expect(levelOf(0, true)).toBe(2); });
  it('celebrates exactly once for each desk', () => { const l = Array.from({ length: 30 }, (_, i) => promotion(i, i + 1)?.id).filter(Boolean); expect(l).toEqual(['office', 'corner']); });
  it('every desk has a floor, and the elevator agrees with the drawn building', () => {
    for (const [i, d] of DESKS.entries()) expect(FLOORS.find((f) => f.id === d.id)?.desk).toBe(i);
    const py = readFileSync('tools/town_work.py', 'utf8'); expect(JSON.parse(/FLOOR_Y = (\[.*\])/.exec(py)![1]!)).toEqual(STORIES); for (const f of FLOORS) expect(STORIES).toContain(f.y);
    for (const c of BACKS) expect(py).toContain(c);
  });
});
describe('things she made at work', () => {
  it('survive a save, and rubbish does not', () => {
    const pic = 'data:image/webp;base64,AAAA'; const read = (x: object): ReturnType<typeof openSave> => openSave(JSON.stringify({ ...openSave(null), ...x }));
    const s = read({ work: 7, covers: [pic, 5, 'https://example.com/a.png', pic], fabrics: 'no' }); expect(s.work).toBe(7); expect(s.covers).toEqual([pic, pic]); expect(s.fabrics).toEqual([]);
    expect(read({ covers: Array(90).fill(pic) }).covers.length).toBe(MAX_COVERS); expect(read({ work: -3, covers: null }).work).toBe(0);
  });
});
describe('jobs', () => {
  it('a photo mood is always new and can always be matched', () => { let m = newMood(null); many(() => { const n = newMood(m); expect(hearts(n, m)).toBe(0); expect(hearts(n, n)).toBe(3); m = n; }); });
  it('every heap has a right place for each thing, and never the same thing twice', () => {
    many(() => { const { rails, bits } = newHeap(); expect(new Set(bits.map((b) => b.key)).size).toBe(bits.length); expect(bits.filter((b) => !b.rail).length).toBe(2); expect(bits.length).toBeGreaterThan(7); for (const b of bits) if (b.rail) { expect(rails.some((r) => r.id === b.rail)).toBe(true); expect(garment.has(b.key)).toBe(true); } });
  });
  it('a fabric tile repeats without a seam', () => { expect(wraps(TILE / 2, TILE / 2, 30).length).toBe(1); expect(wraps(2, 90, 30).length).toBe(2); expect(wraps(2, 2, 30).length).toBe(4); for (const n of [1, 2, 4] as const) { const l = twins({ x: 500, y: -20 }, n); expect(l.length).toBe(n); for (const q of l) expect(q.x >= 0 && q.x < TILE && q.y >= 0 && q.y < TILE).toBe(true); } });
  it('colleagues wear real clothes', () => { for (const [id, c] of Object.entries(crew)) { const o = fitOutfit(c.outfit); expect(Object.keys(o).sort(), id).toEqual(Object.keys(c.outfit).sort()); for (const [slot, g] of Object.entries(c.outfit)) { expect(garment.get(g.id)?.slot, g.id).toBe(slot); expect(garment.get(g.id)!.cols.length, g.id).toBeGreaterThan(g.col); } expect(fitLook(c.look)).toMatchObject(c.look); } });
});
