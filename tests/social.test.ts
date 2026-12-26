import { describe, expect, it } from 'vitest';
import { incoming, outgoing } from '../src/game/cloud';
import { START } from '../src/game/look';
import { START_OUTFIT } from '../src/game/outfit';
import { fresh, openSave } from '../src/game/save';
import { fitPals, fitPlan, friendsOf, MAX_PALS, nextPal, palName, type Pal } from '../src/game/social';

const pal = (n: number, name = 'Zuzu'): Pal => ({ id: `pal-${n}`, name, look: { ...START }, outfit: { ...START_OUTFIT }, vibe: 'bold' });
describe('friends of her own', () => {
  it('get a new number each, and never too many', () => { expect(nextPal([])).toBe('pal-1'); expect(nextPal([pal(1), pal(4)])).toBe('pal-5'); expect(fitPals(Array.from({ length: 30 }, (_, i) => pal(i + 1)))).toHaveLength(MAX_PALS); expect(fitPals([pal(1), pal(1), { id: 'x' }, 7])).toHaveLength(1); });
  it('stand among the neighbours she has met, closest first', () => { expect(friendsOf({ friends: { odette: 3, 'pal-1': 9, 'pal-7': 2 }, pals: [pal(1), pal(2)] })).toEqual(['pal-1', 'odette', 'pal-2']); });
  it('plans are checked', () => { expect(fitPlan({ kind: 'meet', who: ['odette'], place: 'cafe' })).toEqual({ kind: 'meet', who: ['odette'], place: 'cafe' }); expect(fitPlan({ kind: 'party', who: [], place: 'home' })).toBeNull(); expect(fitPlan('x')).toBeNull(); });
  it('are kept in the save, and older worlds open', () => { const s = { ...fresh(), pals: [pal(1)], plan: { kind: 'party' as const, who: ['pal-1'], place: 'home', theme: 'disco', food: ['tacos'] }, parties: { disco: 2 } }; const o = openSave(JSON.stringify(s)); expect([o.pals, o.plan, o.parties]).toEqual([s.pals, s.plan, s.parties]); const { pals: _a, plan: _b, parties: _c, ...old } = fresh(); expect(openSave(JSON.stringify(old)).pals).toEqual([]); });
  it('their names never go online, and come back on this device', () => { const mine = { ...fresh(), pals: [pal(1, 'Secretname')] }; const text = outgoing(mine); expect(text).not.toContain('Secretname'); expect(openSave(incoming(text, mine)!).pals[0]!.name).toBe('Secretname'); expect(palName(openSave(incoming(text, fresh())!).pals[0]!)).toBe('My friend'); });
});
