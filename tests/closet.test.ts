import { describe, expect, it } from 'vitest';
import { canServe, CUSTOMERS, EMPTY, makeOrders, matchOrder, mood, nextStep, openDrinks, openToppings, openTreats, priceOf } from '../src/game/cafe';
import { change, harmony, judge, patterned, same, settle, Steps, stylesIn, surprise, THEMES, total, unpaid, WEAR_STYLES, worn, type Has } from '../src/game/closet';
import { CLOTHES, garment, START_OUTFIT, type Garment, type Outfit, type Slot } from '../src/game/outfit';

const seeded = (seed: number) => (): number => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
// A long made-up list, so the rules hold whatever the real clothes turn out to be.
const COLS = [['#ff8fb8'], ['#9a72e8'], ['#ffffff'], ['#2f2b3d'], ['#7fd6c2'], ['#ff5a2e'], ['#5a9bf0']]; const STYLES = ['street', 'boho', 'glam', 'cozy'];
const slots: [Slot, number][] = [['top', 7], ['bottom', 6], ['dress', 5], ['coat', 5], ['shoes', 6], ['hat', 4], ['glasses', 3], ['bag', 4], ['jewelry', 3], ['clip', 3]];
const all: Garment[] = slots.flatMap(([slot, n]) => Array.from({ length: n }, (_, i) => ({ id: `${slot}-${i}`, name: `${slot} ${i}`, slot, styles: [STYLES[i % 4]!, STYLES[(i * 3 + 1) % 4]!], price: i ? i * 5 : 0, cols: COLS.map((_c, k) => COLS[(k + i) % 7]!), ...(i === 2 ? { warm: true } : {}), ...(i === 3 ? { beach: true } : {}) } as Garment)));
const by = (id: string): Garment => all.find((g) => g.id === id)!; const on = (...ids: string[]): Outfit => Object.fromEntries(ids.map((id) => [by(id).slot, { id, col: 0 }]));
const none: Has = (_id, price) => price === 0; const owns = (...ids: string[]): Has => (id, price) => price === 0 || ids.includes(id);
const dressed = (o: Outfit): boolean => (!!o.dress && !o.top && !o.bottom) || (!o.dress && !!o.top && !!o.bottom);

describe('trying on', () => {
  const start = on('top-0', 'bottom-0', 'shoes-0');
  it('a dress takes the place of top and bottom, and taking it off brings them back', () => { const d = change(start, 'dress', { id: 'dress-1', col: 2 }, start); expect(dressed(d)).toBe(true); expect(d.dress).toEqual({ id: 'dress-1', col: 2 }); expect(same(change(d, 'dress', null, start), start)).toBe(true); });
  it('she always has clothes on', () => { for (const s of ['top', 'bottom', 'dress'] as Slot[]) for (const o of [start, on('dress-1')]) expect(dressed(change(o, s, null, o === start ? start : START_OUTFIT))).toBe(true); });
  it('hat and hair clip take turns', () => { const h = change(start, 'hat', { id: 'hat-1', col: 0 }); const c = change(h, 'clip', { id: 'clip-1', col: 0 }); expect(c.hat).toBeUndefined(); expect(change(c, 'hat', { id: 'hat-1', col: 0 }).clip).toBeUndefined(); });
  it('never changes the outfit it was given', () => { const c = structuredClone(start); change(start, 'dress', { id: 'dress-1', col: 0 }); expect(start).toEqual(c); });
  it('undo and redo', () => { const s = new Steps(start); const b = on('dress-1'); const c = on('dress-2'); s.push(b); s.push(b); s.push(c); expect(s.move(-1)).toBe(b); expect(s.move(-1)).toBe(start); expect(s.back).toBe(false); expect(s.move(-1)).toBe(start); expect(s.move(1)).toBe(b); s.push(start); expect(s.forward).toBe(false); });
});
describe('buying and leaving', () => {
  const before = on('top-0', 'bottom-0', 'shoes-0'); const tried = on('top-3', 'bottom-0', 'shoes-2', 'hat-1');
  it('counts only what she does not own', () => { expect(unpaid(tried, none, all).map((g) => g.id)).toEqual(['top-3', 'shoes-2', 'hat-1']); expect(total(unpaid(tried, owns('shoes-2'), all))).toBe(20); });
  it('leaving puts back what is not bought and keeps what is', () => { expect(same(settle(tried, before, none, all), before)).toBe(true); expect(same(settle(tried, before, owns('shoes-2'), all), on('top-0', 'bottom-0', 'shoes-2'))).toBe(true); expect(same(settle(tried, before, owns('top-3', 'shoes-2', 'hat-1'), all), tried)).toBe(true); });
  it('a dress not bought goes back, and she comes out dressed', () => { expect(same(settle(on('dress-2', 'shoes-0'), before, none, all), before)).toBe(true); const d = on('dress-1', 'shoes-0'); expect(same(settle(on('top-4', 'bottom-3', 'shoes-0'), d, owns('dress-1'), all), d)).toBe(true); });
  it('whatever she tries, nothing unpaid leaves the shop', () => {
    const rand = seeded(5); for (let i = 0; i < 400; i++) { const has: Has = (id, price) => !price || (id.length * 7 + id.charCodeAt(id.length - 1) + i) % 3 === 0; const own = all.filter((g) => has(g.id, g.price)); const b = surprise(own, { rand }); const out = settle(surprise(all, { rand }), b, has, all); expect(unpaid(out, has, all)).toEqual([]); expect(dressed(out), JSON.stringify(out)).toBe(true); expect(!!out.hat && !!out.clip).toBe(false); }
  }, 20000);
});
describe('surprise me', () => {
  it('is always decent and goes together', () => {
    const rand = seeded(9); for (let i = 0; i < 300; i++) {
      const season = ['spring', 'summer', 'autumn', 'winter'][i % 4]!; const o = surprise(all, { season, rand }); expect(dressed(o)).toBe(true); expect(o.shoes).toBeTruthy(); expect(!!o.hat && !!o.clip).toBe(false); const g = worn(o).map((w) => by(w.id));
      expect(g.some((x) => x.warm) && g.some((x) => x.beach)).toBe(false); if (season === 'winter') expect(g.some((x) => x.beach)).toBe(false); if (season === 'summer') expect(g.some((x) => x.warm)).toBe(false);
      expect(harmony(worn(o).map((w) => by(w.id).cols[w.col]![0]!))).toBeGreaterThan(-2);
    }
  });
  it('leaves swimwear for the beach', () => { const swim: Garment = { ...by('dress-1'), id: 'swimsuit' }; const few = [...all.filter((g) => g.slot !== 'dress'), swim]; const rand = seeded(4); for (let i = 0; i < 100; i++) expect(surprise(few, { rand, season: 'summer' }).dress).toBeUndefined(); });
  it('uses only what it is given', () => { const few = all.filter((g) => !g.price); const o = surprise(few, { rand: seeded(1) }); expect(worn(o).every((w) => few.some((g) => g.id === w.id))).toBe(true); expect(dressed(surprise([], { rand: seeded(1) }))).toBe(true); });
});
describe('by style', () => {
  it('every garment has only styles she can choose, and every choice has a picture', async () => { const ids = WEAR_STYLES.map((s) => s.id); for (const g of CLOTHES) for (const s of g.styles) expect(ids, g.id).toContain(s); const pics = (await import('../src/ui/art/wearstyles')).default; for (const s of ids) expect(pics[`s-${s}`], s).toBeTruthy(); expect(stylesIn([]).length).toBe(0); });
  it('a surprise in a style is mostly that style or close to it, decent, and has at most two patterns', () => {
    const rand = seeded(11); for (const s of stylesIn(CLOTHES)) { let share = 0; for (let i = 0; i < 24; i++) { const season = ['spring', 'summer', 'autumn', 'winter'][i % 4]!; const o = surprise(CLOTHES, { style: s.id, season, rand }); const l = worn(o).map((w) => garment.get(w.id)!); expect(dressed(o)).toBe(true); expect(l.filter(patterned).length).toBeLessThanOrEqual(2); if (season === 'winter') expect(l.some((g) => g.beach)).toBe(false); if (season === 'summer') expect(l.some((g) => g.warm)).toBe(false); share += l.filter((g) => g.styles.some((x) => x === s.id || s.near.includes(x))).length / l.length; } expect(share / 24, s.id).toBeGreaterThan(0.6); }
  });
});
describe('style a friend', () => {
  it('any answer earns the same coins and at least one heart', () => { const rand = seeded(3); for (const t of THEMES) for (let i = 0; i < 40; i++) { const j = judge(surprise(all, { rand }), t, all); expect(j.coins).toBe(10); expect(j.hearts).toBeGreaterThanOrEqual(1); expect(j.hearts).toBeLessThanOrEqual(3); } });
  it('notices clothes for the day, and the funny ones', () => { const snow = THEMES.find((t) => t.id === 'snow')!; expect(judge(on('coat-2', 'top-2', 'bottom-2', 'hat-2'), snow, all).hearts).toBe(3); expect(judge(on('top-3', 'bottom-0'), snow, all).funny?.id).toBe('top-3'); });
});
describe('café orders', () => {
  it('customers only ask for what is on the menu that day', () => { for (let v = 0; v < 6; v++) for (let s = 1; s < 30; s++) { const l = makeOrders(v, seeded(s)); expect(l.length).toBe(CUSTOMERS); for (const o of l) { expect(canServe(o)).toBe(true); expect(openDrinks(v).some((d) => d.id === o.drink)).toBe(true); expect(!o.top || o.top === 'none' || openToppings(v).some((t) => t.id === o.top), o.top).toBe(true); expect(!o.treat || o.treat === 'none' || openTreats(v).some((t) => t.id === o.treat), o.treat).toBe(true); expect(mood(matchOrder(o, { ...o }))).toBe('love'); } } });
  it('a wrong order is only silly', () => { const o = makeOrders(3, seeded(2))[0]!; const m = matchOrder(o, { ...EMPTY, size: o.size === 's' ? 'l' : 's', drink: 'none' }); expect(m.right).toBeLessThan(2); expect(mood(m)).toBe('silly'); });
  it('goes step by step, and never costs more than three coins', () => { expect(nextStep(EMPTY)).toBe('size'); expect(canServe(EMPTY)).toBe(false); expect(nextStep({ ...EMPTY, size: 's', drink: openDrinks(0)[0]!.id })).toBe('top'); for (const d of openDrinks(9)) for (const t of openTreats(9)) expect(priceOf({ size: 'l', drink: d.id, top: '', treat: t.id, col: 0 })).toBeLessThanOrEqual(3); });
});
