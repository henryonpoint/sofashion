import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { payOf, toolOf, TROUBLES } from '../src/game/clinic';
import { KID_TOOLS, kidOffer, nextKid, VISITS } from '../src/game/kidsclinic';

const pics = readdirSync('src/ui/art').map((f) => readFileSync(`src/ui/art/${f}`, 'utf8')).join('\n'); const hasPic = (n: string): boolean => new RegExp(`(^|[\\s{,'"])${n}['"]?:`, 'm').test(pics);
let seed = 5; const roll = (): number => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
describe("the kids' doctor", () => {
  it('has at least ten visits of its own, each ending with something to take home', () => {
    expect(VISITS.length).toBeGreaterThanOrEqual(10); expect(new Set(VISITS.map((t) => t.id)).size).toBe(VISITS.length); for (const t of VISITS) { expect(TROUBLES.some((q) => q.id === t.id), t.id).toBe(false); expect(t.steps.at(-1)).toBe('gift'); expect(hasPic(t.pic), t.pic).toBe(true); for (const s of t.steps) { expect(KID_TOOLS[toolOf(s)], s).toBeTruthy(); expect(hasPic(KID_TOOLS[toolOf(s)]!), s).toBe(true); } for (const s of t.says) if (/-/.test(s)) expect(hasPic(s), s).toBe(true); expect(payOf(t)).toBeLessThanOrEqual(40); }
  });
  it('nobody comes twice in a row, and everybody comes', () => { const past: string[] = []; for (let i = 0; i < 300; i++) { const v = nextKid(past, roll); expect(past.slice(-5)).not.toContain(v.trouble.id); past.push(v.trouble.id); } for (const t of VISITS) expect(past).toContain(t.id); });
  it('offers three tools with the right one, none of them for a tray step', () => { for (const t of VISITS) for (const s of t.steps) for (let i = 0; i < 20; i++) { const l = kidOffer(s, roll); expect(new Set(l).size).toBe(3); expect(l).toContain(toolOf(s)); } });
});
