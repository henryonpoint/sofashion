import { describe, expect, it } from 'vitest';
import { addStem, EMPTY, has, inSeason, makeOrder, matches, MOST, pay, STEMS, undoStem, vaseColors } from '../src/game/bouquet';
import { colorOf, LOOKS_EACH, newWish, priceOf, ROOM_SETS } from '../src/game/showhome';
import { surprise, THEMES } from '../src/game/closet';
import { CLOTHES } from '../src/game/outfit';
import { newPlan, score } from '../src/game/runway';
import { openSave, SEASONS } from '../src/game/save';
import { art } from '../src/ui/art';
import { STORIES } from '../src/ui/stories';
import { EARNED, FREE, fitJournal, pageAt, PAPERS, turnBy, withPage } from '../src/game/journal';

describe('bouquets', () => {
  it('every season has enough flowers and leaves', () => { expect(new Set(STEMS.map((s) => s.id)).size).toBe(STEMS.length); for (const s of SEASONS) { const l = inSeason(s); expect(l.filter((q) => !q.green).length).toBeGreaterThanOrEqual(8); expect(l.filter((q) => q.green).length).toBeGreaterThanOrEqual(3); } });
  it('an order can always be filled, with room to spare', () => {
    for (const s of SEASONS) for (let i = 0; i < 60; i++) {
      const o = makeOrder(s); expect(new Set(o.want.map(([id]) => id)).size).toBe(3); expect(o.want.reduce((n, [, k]) => n + k, 0)).toBeLessThanOrEqual(MOST); for (const [id] of o.want) expect(inSeason(s).some((q) => q.id === id)).toBe(true);
      let b = { ...EMPTY, paper: o.paper, ribbon: o.ribbon }; expect(matches(b, o)).toBe(false); expect(pay(b, o).coins).toBeGreaterThan(0); for (const [id, n] of o.want) for (let k = 0; k < n; k++) b = { ...b, ...addStem(b, id) }; expect(matches(b, o)).toBe(true); expect(pay(b, o)).toEqual({ coins: 18, stars: 1 });
    }
  });
  it('stops when it is full, and undo takes the last one out', () => { let b = EMPTY; for (let i = 0; i < 30; i++) b = addStem(b, 'red'); expect(has(b, 'red')).toBe(MOST); expect(undoStem(b).stems.length).toBe(MOST - 1); expect(undoStem(EMPTY).stems).toEqual([]); expect(vaseColors(EMPTY).a).toMatch(/^#/); expect(vaseColors({ stems: ['red', 'mist', 'sun', 'sun'], paper: 0, ribbon: 0 }).a).toBe('#ffb81f'); });
});
describe('the sticker journal', () => {
  it('opens anything that was saved', () => { expect(fitJournal(undefined)).toEqual([]); expect(fitJournal([{ p: 99, l: [{ s: 'nothing' }, { s: 'heart', x: 7, y: 'a', k: 9, r: 1 }] }, 4])).toEqual([{ p: PAPERS.length - 1, l: [{ s: 'heart', x: 1, y: 0.5, k: 2.4, r: 1 }] }]); expect(openSave('{"v":5}').journal).toEqual([]); expect(openSave(null).journal).toEqual([]); });
  it('keeps every page in its place', () => { const l = withPage([], 2, { p: 3, l: [] }); expect(l.length).toBe(3); expect(pageAt(l, 2).p).toBe(3); expect(turnBy(170, 20)).toBe(-170); });
  it('every sticker and story picture is there', () => { for (const s of [...FREE, ...EARNED.flat()]) expect(art[s], s).toBeTruthy(); expect(STORIES.length).toBe(EARNED.length); for (const s of STORIES) { expect(s.pages.length).toBeGreaterThanOrEqual(6); expect(s.pages.length).toBeLessThanOrEqual(8); for (const q of [s.cover, ...s.pages]) { expect(q).not.toMatch(/NaN|undefined/); expect(q).not.toMatch(/<text/); } } });
});
describe('the fashion show', () => {
  it('never plans the same theme or picture twice in a row', () => { let p = newPlan(null); for (let i = 0; i < 80; i++) { const n = newPlan(p); expect(n.theme).not.toBe(p.theme); expect(n.back).not.toBe(p.back); expect(THEMES[n.theme]).toBeTruthy(); expect(art[`t-bd${n.back}`]).toBeTruthy(); p = n; } });
  it('every show pays, and at most twenty coins', () => { for (const t of THEMES) for (let i = 0; i < 10; i++) { const s = score([0, 1, 2].map(() => surprise(CLOTHES)), t); expect(s.hearts.length).toBe(3); expect(s.coins).toBeGreaterThanOrEqual(9); expect(s.coins).toBeLessThanOrEqual(20); } });
});
describe('the show rooms', () => {
  it('every piece is a real thing for the home in a real color', () => { const defs = Object.assign({}, ...Object.values(import.meta.glob<{ id: string; cols: string }[]>('../src/data/items*.json', { eager: true, import: 'default' })).map((l) => Object.fromEntries(l.map((d) => [d.id, d])))) as Record<string, { cols: string }>; const cols = Object.assign({}, ...Object.values(import.meta.glob<Record<string, string[][]>>('../src/data/colors-*.json', { eager: true, import: 'default' }))) as Record<string, string[][]>;
    expect(ROOM_SETS.length).toBe(4); for (const s of ROOM_SETS) { expect(s.wall[1].length).toBe(LOOKS_EACH); expect(s.floor[1].length).toBe(LOOKS_EACH); for (const q of s.l) { expect(defs[q[0]], q[0]).toBeTruthy(); for (let k = 0; k < LOOKS_EACH; k++) expect(cols[defs[q[0]]!.cols]?.[colorOf(q, k)], `${q[0]} ${k}`).toBeTruthy(); } } });
  it('a guest always wants a change, somewhere new', () => { let last = -1; const now = [0, 1, 2, 0]; for (let i = 0; i < 100; i++) { const v = newWish(now, last); expect(v.set).not.toBe(last); expect(v.look).not.toBe(now[v.set]); now[v.set] = v.look; last = v.set; } });
  it('costs a little', () => { expect(priceOf('small')).toBe(5); expect(priceOf('rest')).toBe(20); });
});
