import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { HOMES } from '../src/game/homes';
import { HOLIDAYS } from '../src/world/festive';
import { airy, allItems, counted, cushionRound, faces, festFor, firstPlan, FOODS, fromPlan, FULL, GAMES, guestsFrom, leanFor, lift, LIMBO, menu, moveTo, NEW_FACES, openest, OUTSIDE, PRESENTS, presents, priceOf, RIDDLES, riddle, roomFor, standing, surpriseOf, tear, thanks, THEMES, themesFor, toggle, toPlan, under } from '../src/game/party';
import type { Spot2 } from '../src/game/types';
import { art } from '../src/ui/art';
import { ITEMS } from '../src/view/build';

const save = { friends: { juno: 5, milo: 20 }, pals: [], parties: {}, cooked: {} }; const recipes = readFileSync('src/data/recipes.json', 'utf8'); const area = { x0: -2.5, z0: -2, x1: 2.5, z1: 2 };
describe('themes', () => {
  it('are made of things, colors and pictures that exist', () => {
    expect(THEMES.length).toBeGreaterThanOrEqual(10); for (const t of THEMES) { expect(art[t.pic], t.pic).toBeTruthy(); expect(t.special.length).toBeGreaterThan(0); for (const st of t.steps) for (const i of st.try) expect(ITEMS[i], `${t.id} ${i}`).toBeTruthy(); for (const c of t.cols) for (const [k, n] of Object.entries(c.col)) for (const st of t.steps) for (const i of st.try) if (ITEMS[i]!.id === k) expect(ITEMS[i]!.cols[n], `${k} ${n}`).toBeTruthy(); }
    for (const g of Object.values(GAMES)) expect(art[g.pic], g.pic).toBeTruthy(); for (const r of RIDDLES) expect(art[r.pic], r.pic).toBeTruthy();
  });
  it('need a garden only where a home has one', () => { const open = readdirSync('src/data/rooms').filter((f) => /"open"/.test(readFileSync(`src/data/rooms/${f}`, 'utf8'))).map((f) => /^(it|as|mt)-/.test(f) ? f.split('-').slice(0, 2).join('-') : f.split('-')[0]); for (const h of HOMES) { expect(open.includes(h.id), h.id).toBe(OUTSIDE.includes(h.id)); expect(themesFor(h.id).length).toBeGreaterThanOrEqual(10); } });
  it('are simple or rich, and a holiday party borrows the next holiday', () => { const t = THEMES[0]!; expect(festFor(t, 1, true).steps.length).toBeGreaterThan(festFor(t, 1, false).steps.length); const f = festFor(THEMES.find((x) => x.id === 'holiday')!, 0, false, HOLIDAYS[0]!); expect(f.id).toBe('party'); expect(f.steps.length).toBeGreaterThan(3); });
});
describe('planning', () => {
  it('has a good first plan, and somebody to invite even on the first day', () => { const p = firstPlan(save, 'tokyo'); expect(p.who.length).toBeGreaterThan(0); expect(p.who.length).toBeLessThanOrEqual(3); expect(guestsFrom({ friends: {}, pals: [] })).toEqual([...NEW_FACES]); });
  it('keeps to the size of the home and moves a garden party inside', () => { let p = firstPlan(save, 'villa'); p = { ...p, theme: 'garden', who: ['a', 'b', 'c', 'd', 'e', 'f'] }; const q = moveTo(p, 'dorm'); expect(q.who).toHaveLength(roomFor('dorm')); expect(q.theme).not.toBe('garden'); expect(toggle(q, 'zz')).toBe(q); expect(toggle(q, 'a').who).toEqual(['b', 'c']); });
  it('is free when it is simple, and always in free play', () => { for (const t of THEMES) { expect(priceOf({ theme: t.id, big: false, food: 'potluck' }, false)).toBe(0); expect(priceOf({ theme: t.id, big: true, food: 'snacks' }, true)).toBe(0); expect(priceOf({ theme: t.id, big: true, food: 'snacks' }, false)).toBeLessThanOrEqual(40); } });
  it('survives being saved', () => { const p = { home: 'paris', theme: 'disco', col: 2, big: true, food: 'potluck' as const, who: ['juno', 'milo'] }; expect(fromPlan(toPlan(p), save)).toEqual(p); });
  it('serves dishes of the world, her own first', () => { for (const k of FOODS) for (let i = 0; i < 9; i++) for (const d of menu(k, {}, 5, i)) expect(recipes, d).toContain(`"${d}"`); expect(menu('cooked', { tacos: 2 }, 3, 1)[0]).toBe('tacos'); });
});
describe('standing', () => {
  const doors: Spot2[] = [[0, -2]]; const free = (x: number, z: number): boolean => Math.abs(x) < 2.5 && Math.abs(z) < 2 && !(x > 1 && z < 0);
  it('keeps doors free and people apart', () => { const l = standing(free, area, doors, 6, [0, 0]); expect(l).toHaveLength(6); l.forEach((a, i) => { expect(free(...a)).toBe(true); expect(Math.hypot(a[0], a[1] + 2)).toBeGreaterThan(0.75); l.slice(i + 1).forEach((b) => expect(Math.hypot(a[0] - b[0], a[1] - b[1])).toBeGreaterThan(0.7)); }); });
  it('shows every face, and nothing hides what is in the middle', () => { const l = faces(free, area, doors, 7, [0, 0.4], 0.8, 0.5); expect(l).toHaveLength(7); for (const a of l) { expect(free(...a)).toBe(true); expect(a[1] > 0.45 && Math.abs(a[0]) < 0.6).toBe(false); } l.forEach((a, i) => l.slice(i + 1).forEach((b) => expect(Math.hypot(a[0] - b[0], a[1] - b[1])).toBeGreaterThanOrEqual(0.5))); });
  it('finds the open floor', () => { const o = openest(free, area, doors); expect(free(...o.at)).toBe(true); expect(o.at[0]).toBeLessThan(1); });
  it('spreads people out, and never puts anybody between the camera and her', () => { const me: Spot2 = [0.2, 0.3]; const taken = [me]; for (let i = 0; i < 5; i++) { const p = airy(free, [area], doors, taken)!; expect(p).toBeTruthy(); expect(free(...p)).toBe(true); expect(p[1] > me[1] && Math.abs(p[0] - me[0]) < 0.5).toBe(false); for (const q of taken) expect(Math.hypot(q[0] - p[0], q[1] - p[1])).toBeGreaterThan(0.85); taken.push(p); } expect(airy(() => false, [area], doors, [])).toBeNull(); const n = airy(free, [area], doors, [me], { at: [-1, 1], far: 1 })!; expect(Math.hypot(n[0] + 1, n[1] - 1)).toBeLessThan(1); });
  it('serves nothing that looks like a grown-up drink', () => { for (const t of THEMES) for (const h of HOLIDAYS) for (const st of festFor(t, 0, true, h).steps) for (const i of st.try) expect(i).not.toMatch(/coupe|bucket/); });
  it('copes with no floor at all', () => { expect(standing(() => false, area, [], 3, [0, 0])).toEqual([]); expect(faces(() => false, area, [], 3, [0, 0])).toEqual([]); expect(openest(() => false, area).at).toEqual([0, 0]); });
});
describe('the party', () => {
  it('only gets better', () => { let m = 0; for (let i = 0; i < 60; i++) { const n = lift(m, 8, i % 7); expect(n).toBeGreaterThanOrEqual(m); m = n; } expect(m).toBe(FULL); });
  it('has a surprise that fits', () => { for (const t of THEMES) for (let i = 0; i < 12; i++) { const s = surpriseOf(i, t.id, 1); expect(s).not.toBe('conga'); if (t.out) expect(s).not.toBe('dark'); } });
  it('plays cushions fairly', () => { const p = ['me', 'a', 'b', 'c']; expect(cushionRound(p, 'me', true).out).not.toBe('me'); expect(cushionRound(p, 'me', false).out).toBe('me'); expect(cushionRound(p, 'me', true).players).toHaveLength(3); });
  it('asks riddles with one right answer', () => { const used: string[] = []; for (let i = 0; i < 20; i++) { const r = riddle(used); used.push(r.it.id); expect(new Set(r.from).size).toBe(3); expect(r.from).toContain(r.it.pic); } });
  it('lets everybody under the limbo bar', () => { for (const b of LIMBO) { expect(under(b, leanFor(b))).toBe('clean'); expect(under(b, 0.96)).toBe('clean'); } expect(under(LIMBO[2], 0)).toBe('wobble'); });
  it('unwraps with a few swipes', () => { let left = 1; let n = 0; while (left > 0) { left = tear(left, 60, 390); n++; } expect(n).toBeLessThan(6); });
  it('thanks her, with a star once for each theme', () => { const a = thanks({ parties: {} }, 'disco', 6, 4); expect(a.stars).toBe(1); expect(a.coins).toBeGreaterThan(10); const p = counted({}, 'disco'); expect(thanks({ parties: p }, 'disco', 6, 4).stars).toBe(0); expect(counted(p, 'disco')).toEqual({ disco: 2 }); });
  it('gives presents that exist and that she does not have', () => { for (const p of PRESENTS) expect(ITEMS[p], p).toBeTruthy(); const got = presents(PRESENTS.slice(3), 2, 5); for (const g of got) expect(PRESENTS.slice(0, 3)).toContain(g); expect(presents(PRESENTS, 2, 1).length).toBeGreaterThan(0); expect(allItems({ a: { items: [] } })).toEqual([]); });
});
