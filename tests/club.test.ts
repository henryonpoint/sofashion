import { expect, it } from 'vitest';
import { FAME, famed, fameOf } from '../src/game/club';
import { fresh, openSave } from '../src/game/save';

it('fame only grows', () => { let n = 0; for (let i = 0; i < 40; i++) { expect(fameOf(i)).toBeGreaterThanOrEqual(n); n = fameOf(i); } expect(n).toBe(3); for (const s of FAME.slice(1)) { expect(famed(s.need - 1, s.need)).toBe(s); expect(famed(s.need, s.need + 1)).toBeNull(); } });
it('opens worlds saved before the club was there', () => { const old = JSON.parse(JSON.stringify(fresh())) as Record<string, unknown>; delete old.sets; expect(openSave(JSON.stringify(old)).sets).toBe(0); });
