import { describe, expect, it } from 'vitest';
import { incoming, outgoing } from '../src/game/cloud';
import { fitCompany, grown, sizeOf, SIZES, type Company } from '../src/game/company';
import { fresh, openSave } from '../src/game/save';

const hers: Company = { name: 'Peach & Co', kind: 'sweets', sign: 2, col: 3, deals: 6 };
describe('the corporation she runs', () => {
  it('grows with what she gets done', () => { for (const [i, t] of SIZES.entries()) { expect(sizeOf(t.need)).toBe(i); if (i) { expect(grown(t.need - 1, t.need)).toBe(t); expect(grown(t.need, t.need + 1)).toBeNull(); } } expect(sizeOf(0, true)).toBe(SIZES.length - 1); });
  it('opens from any saved game', () => { expect(fresh().company).toBeNull(); for (const v of [undefined, null, 3, 'x']) expect(fitCompany(v)).toBeNull(); expect(fitCompany({ name: 'x'.repeat(99), kind: '?', deals: -4 })).toEqual({ name: 'x'.repeat(20), kind: 'fashion', sign: 0, col: 0, deals: 0 }); });
  it('keeps its name on the device', () => { const s = { ...fresh(), company: hers }; const out = outgoing(s); expect(out).not.toMatch(/Peach/); expect(openSave(incoming(out, s)!).company).toEqual(hers); });
});
