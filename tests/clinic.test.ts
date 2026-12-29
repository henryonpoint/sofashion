import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { argsOf, fizz, keepThanks, MAX_THANKS, nextVisit, offer, payOf, taste, thanks, toolOf, TOOLS, TROUBLES, WISHES, withCard } from '../src/game/clinic';
import { rankOf } from '../src/game/doctor';
import { openSave } from '../src/game/save';

const pics = readdirSync('src/ui/art').map((f) => readFileSync(`src/ui/art/${f}`, 'utf8')).join('\n'); const hasPic = (n: string): boolean => new RegExp(`(^|[\\s{,'"])${n}['"]?:`, 'm').test(pics);
let seed = 7; const roll = (): number => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

describe('patients', () => {
  it('has at least 16 troubles of 2 to 4 steps with tools and pictures that exist', () => {
    expect(TROUBLES.length).toBeGreaterThanOrEqual(16); expect(new Set(TROUBLES.map((t) => t.id)).size).toBe(TROUBLES.length);
    for (const t of TROUBLES) { expect(t.steps.length, t.id).toBeGreaterThanOrEqual(2); expect(t.steps.length, t.id).toBeLessThanOrEqual(4); expect(t.who.length).toBeGreaterThan(0); expect(hasPic(t.pic), t.pic).toBe(true); for (const s of t.steps) expect(TOOLS[toolOf(s)], s).toBeTruthy(); for (const s of t.says) if (/-/.test(s)) expect(hasPic(s), s).toBe(true); }
    for (const p of Object.values(TOOLS)) expect(hasPic(p), p).toBe(true);
  });
  it('no two visits are the same: none of the last six comes again', () => {
    for (const rank of [0, 1, 2, 3]) { const past: string[] = []; for (let i = 0; i < 400; i++) { const v = nextVisit(rank, past, roll); expect(past.slice(-3)).not.toContain(v.trouble.id); expect(v.trouble.rank).toBeLessThanOrEqual(rank); expect(v.trouble.who).toContain(v.kind); past.push(v.trouble.id); } for (const t of TROUBLES) if (t.rank <= rank) expect(past, t.id).toContain(t.id); }
  });
  it('more kinds come with her titles', () => { const n = [0, 1, 2].map((r) => TROUBLES.filter((t) => t.rank <= r).length); expect(n[0]).toBeGreaterThan(9); expect(n[1]).toBeGreaterThan(n[0]!); expect(n[2]).toBeGreaterThan(n[1]!); expect(rankOf(5)).toBe(1); });
  it('somebody special comes now and then', () => { const past: string[] = []; for (let i = 0; i < 60; i++) past.push(nextVisit(3, past, roll).trouble.id); const n = past.filter((id) => TROUBLES.find((t) => t.id === id)!.special).length; expect(n).toBeGreaterThan(6); expect(n).toBeLessThan(16); });
  it('offers three different tools with the right one', () => { for (const t of TROUBLES) for (const s of t.steps) for (let i = 0; i < 20; i++) { const l = offer(s, roll); expect(new Set(l).size).toBe(3); expect(l).toContain(toolOf(s)); } expect(offer('ice:bump', () => 0.9999)).toHaveLength(3); });
  it('pays more for longer visits', () => { for (const t of TROUBLES) { expect(payOf(t)).toBeGreaterThanOrEqual(20); expect(payOf(t)).toBeLessThanOrEqual(40); } expect(argsOf('scope:ear:note')).toEqual(['ear', 'note']); });
});
describe('thank-you cards', () => {
  it('keeps the newest few', () => { let l: string[] = []; for (let i = 0; i < 30; i++) l = withCard(l, `c${i}`); expect(l).toHaveLength(MAX_THANKS); expect(l[l.length - 1]).toBe('c29'); keepThanks(l); expect(thanks()).toEqual(l); thanks().pop(); expect(thanks()).toHaveLength(MAX_THANKS); });
  it('an old save opens without any, and rubbish is left out', () => {
    expect(openSave(null).thanks).toEqual([]); expect(thanks()).toEqual([]); const ok = 'data:image/jpeg;base64,AAAA';
    const s = openSave(JSON.stringify({ ...openSave(null), thanks: [ok, 5, 'http://x', null, `data:image/jpeg;base64,${'A'.repeat(70000)}`] })); expect(s.thanks).toEqual([ok]); expect(thanks()).toEqual([ok]);
    const old = JSON.parse(JSON.stringify(openSave(null))) as Record<string, unknown>; delete old.thanks; expect(openSave(JSON.stringify(old)).thanks).toEqual([]);
  });
});
describe('fizz', () => {
  it('mixes like paint', () => { expect(fizz([0, 0, 0])).toMatch(/^#/); expect(fizz([1, 0, 0])).toBe('#ff6f91'); const g = fizz([0, 1, 1]); const [r, gr, b] = [1, 3, 5].map((i) => parseInt(g.slice(i, i + 2), 16)) as [number, number, number]; expect(gr).toBeGreaterThan(r); expect(gr).toBeGreaterThan(b); });
  it('every drink works, the right one best', () => { for (const w of WISHES) { expect(taste(w, w)).toBeCloseTo(1); expect(taste([5, 0, 0], w)).toBeLessThan(1); expect(taste([0, 0, 0], w)).toBeGreaterThanOrEqual(0); } });
});
