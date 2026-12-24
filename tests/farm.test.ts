import { describe, expect, it } from 'vitest';
import { arrive, BEDS, count, CROPS, CUSTOMERS, emptyGarden, fitGarden, FULL, goodParts, harvest, inSeason, listOf, makeBaskets, makePatch, moodOf, plant, plantParts, stageOf } from '../src/game/farm';
import { openSave } from '../src/game/save';
import type { Season } from '../src/game/types';

const seasons: Season[] = ['spring', 'summer', 'autumn', 'winter'];
describe('the farm stand', () => {
  it.each(seasons)('%s: four things grow, twelve are ripe, and every basket can be filled', (s) => {
    const ids = inSeason(s).map((c) => c.id); expect(ids).toHaveLength(4); const patch = makePatch(s); expect(patch).toHaveLength(12); for (const id of ids) expect(patch.filter((q) => q === id)).toHaveLength(3);
    for (let visit = 0; visit < 3; visit++) for (let n = 0; n < 40; n++) { const l = makeBaskets(s, visit); expect(l).toHaveLength(CUSTOMERS); for (const b of l) { expect(count(b)).toBeGreaterThan(1); expect(count(b)).toBeLessThanOrEqual(FULL); expect(Object.keys(b).every((k) => ids.includes(k))).toBe(true); expect(listOf(b)).toHaveLength(count(b)); } }
  });
  it('nobody leaves sad, whatever is in the basket', () => { expect(moodOf({ corn: 2, apple: 1 }, { corn: 2, apple: 1 })).toBe('love'); expect(moodOf({ corn: 2, apple: 1 }, { corn: 2 })).toBe('giggle'); expect(moodOf({ corn: 2, apple: 1 }, { beet: 3 })).toBe('silly'); expect(moodOf({ corn: 1 }, { corn: 1, beet: 4 })).toBe('giggle'); });
  it('everything has a shape at every age', () => { for (const c of CROPS) { expect(goodParts(c.id).length).toBeGreaterThan(0); for (const k of [0, 1, 2]) expect(plantParts(c.id, k).length).toBeGreaterThan(1); } });
});
describe('the cottage garden', () => {
  it('one plant is waiting the first time, and what she plants is ready on the next visit', () => {
    let g = arrive(emptyGarden(), 'tomato'); expect(g.beds.filter(Boolean)).toHaveLength(1); expect(stageOf(g, 3)).toBe(2); g = harvest(g, 3); expect(g.beds.every((b) => !b)).toBe(true);
    g = plant(g, 0, 'corn'); expect(stageOf(g, 0)).toBe(0); expect(plant(g, 0, 'apple')).toBe(g); expect(plant(g, 99, 'apple')).toBe(g); g = arrive(g); expect(g.beds[0]).toEqual({ crop: 'corn', at: 1 }); expect(stageOf(g, 0)).toBe(2); expect(g.beds.filter(Boolean)).toHaveLength(1);
  });
  it('is saved, and an old or broken save gets an empty garden', () => {
    const g = plant(arrive(emptyGarden()), 1, 'beet'); const s = openSave(null); expect(s.garden).toEqual(emptyGarden()); expect(openSave(JSON.stringify({ ...s, garden: g })).garden).toEqual(g);
    const { garden: _, ...old } = s; expect(openSave(JSON.stringify(old)).garden).toEqual(emptyGarden()); for (const v of [null, 3, 'x', { beds: 7 }, { visit: -4, beds: [{ crop: 'rock', at: 1 }, 5] }]) { const f = fitGarden(v); expect(f.beds).toHaveLength(BEDS); expect(f.beds.every((b) => b === null)).toBe(true); expect(f.visit).toBe(0); }
  });
});
