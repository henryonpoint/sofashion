import { expect, it } from 'vitest';
import { fitUni, graduate, moved, newUni, yearOf, YEARS } from '../src/game/campus';
import { fresh, openSave } from '../src/game/save';

it('years only go up', () => { let n = 0; for (let i = 0; i < 30; i++) { expect(yearOf(i)).toBeGreaterThanOrEqual(n); n = yearOf(i); } expect(n).toBe(4); for (const y of YEARS.slice(1)) { expect(moved(y.need - 1, y.need)).toBe(y); expect(moved(y.need, y.need + 1)).toBeNull(); } });
it('a degree is kept and another one can begin', () => { const g = graduate({ ...newUni(), major: 'art', credits: 13, sister: true }); expect(g).toEqual({ major: null, credits: 0, grads: ['art'], sister: true }); expect(graduate({ ...g, major: 'art', credits: 12 }).grads).toEqual(['art']); });
it('opens worlds saved before the university was there, and strange ones', () => { const old = JSON.parse(JSON.stringify(fresh())) as Record<string, unknown>; delete old.uni; expect(openSave(JSON.stringify(old)).uni).toEqual(newUni()); expect(fitUni({ major: 'x', credits: 'y', grads: ['art', 3, 'art'], sister: 1 })).toEqual({ major: null, credits: 0, grads: ['art'], sister: false }); });
