import { describe, expect, it } from 'vitest';
import { awards, bestGood, chooseWork, fitDesk, fitGood, fitSign, firstGood, MAX_GOODS, MAX_POSTERS, newDesk, openWork, TITLES, WORK_IDS, worked, WORKS, type Desk } from '../src/game/boss';
import { incoming, outgoing } from '../src/game/cloud';
import { KINDS, MAX_COMPANY } from '../src/game/company';
import { fresh, openSave } from '../src/game/save';
import { art } from '../src/ui/art';

const PIC = 'data:image/webp;base64,SECRETPOSTER'; const busy = (): Desk => ({ ...newDesk(), n: { product: 2 }, last: ['product'], goods: [firstGood('pets', 1)], posters: [PIC], cities: [2, 5], sign: [[1.5, 77.7, 31.4, 15.9]] });
describe('what the boss does', () => {
  it('gives every kind of work once before any comes back, and never the same twice in a row', () => {
    let d = newDesk(); const seen: string[] = []; for (let i = 0; i < 60; i++) { const id = chooseWork(d, 99); if (i < WORK_IDS.length) expect(seen).not.toContain(id); expect(id).not.toBe(seen[seen.length - 1]); seen.push(id); d = worked(d, id); } expect(new Set(seen).size).toBe(WORK_IDS.length);
  });
  it('has more to do with every size', () => { expect(openWork(0).length).toBeGreaterThanOrEqual(4); expect(openWork(5).length).toBeGreaterThan(openWork(0).length); expect(openWork(0, true)).toHaveLength(WORKS.length); for (const q of WORKS) expect(art[q.pic], q.pic).toBeTruthy(); });
  it('opens from any saved game', () => {
    for (const v of [undefined, null, 4, 'x', [], { goods: 7, last: [1], n: 'x', sign: 'y', causes: null }]) expect(fitDesk(v)).toEqual(newDesk()); expect(fresh().boss).toEqual(newDesk()); expect(openSave(JSON.stringify(fresh())).boss).toEqual(newDesk());
    const d = fitDesk({ goods: Array(30).fill(firstGood('homes')), posters: ['http://x', ...Array(9).fill(PIC)], cities: [1, 1, 99, -2, 'a'], ideas: [{ good: firstGood('games'), feats: ['wings', 'wings', 'x'] }] }); expect(d.goods).toHaveLength(MAX_GOODS); expect(d.posters).toHaveLength(MAX_POSTERS); expect(d.cities).toEqual([1]); expect(d.ideas[0]!.feats).toEqual(['wings']);
    expect(fitGood({ kind: 'pets', shape: 99, tall: 50, a: -3 })).toMatchObject({ shape: 2, tall: 1.35, a: 0 }); expect(fitDesk(busy())).toEqual(busy());
  });
  it('keeps a long signature small', () => { const s = fitSign([Array.from({ length: 4000 }, (_, i) => i % 100), ...Array(50).fill([1, 2])]); expect(s.length).toBeLessThanOrEqual(14); expect(s[0]!.length).toBeLessThanOrEqual(320); });
  it('keeps her signature, every poster and the name on the device', () => {
    const s = { ...fresh(), company: { name: 'Sock Republic', kind: 'fashion' as const, sign: 1, col: 1, deals: 3 }, boss: busy() }; const out = outgoing(s); for (const w of ['SECRETPOSTER', '77.7', '31.4', 'Sock']) expect(out).not.toContain(w);
    const back = openSave(incoming(out, s)!); expect(back.boss).toEqual(busy()); expect(back.company!.name).toBe('Sock Republic'); expect(openSave(incoming(out, fresh())!).boss).toMatchObject({ posters: [], sign: [], cities: [2, 5] });
  });
  it('gives awards and always has a product to show', () => { expect(awards({ ...newDesk(), n: { sign: 3, party: 8, call: 1 } })).toEqual([{ id: 'sign', level: 1 }, { id: 'party', level: 2 }]); for (const k of KINDS) { expect(bestGood(newDesk(), k).kind).toBe(k); for (const n of TITLES[k]) expect(n.length).toBeLessThanOrEqual(MAX_COMPANY); } });
});
