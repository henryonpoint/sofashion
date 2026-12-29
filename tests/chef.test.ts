import { describe, expect, it } from 'vitest';
import { dishOf, paysOf, rail, STEPS, TICKETS, wayOf } from '../src/game/chef';
import { BASES, FORM, GARNISHES, MAINS, PLATES, SAUCES } from '../src/game/menu';
import { art } from '../src/ui/art';

const has = (l: readonly { id: string }[], id: string): boolean => l.some((q) => q.id === id);
let n = 7; const roll = (): number => { n = (n * 1103515245 + 12345) % 2147483648; return n / 2147483648; };
describe('dinner service', () => {
  it('has only real food, steps and pictures on its tickets', () => {
    expect(new Set(TICKETS.map((t) => t.id)).size).toBe(TICKETS.length);
    for (const t of TICKETS) { expect(has(PLATES, t.plate) && has(BASES, t.base) && has(MAINS, t.main) && has(SAUCES, t.sauce) && t.garnish.every((g) => has(GARNISHES, g)), t.id).toBe(true); for (const s of wayOf(t)) expect(art[STEPS[s]!], s).toBeTruthy(); expect(art[t.pic], t.pic).toBeTruthy(); for (const m of t.mood) if (m !== '?') expect(art[m], m).toBeTruthy(); const d = dishOf(t); expect(d.bits.length).toBeGreaterThan(5); for (const b of d.bits) expect(FORM[b.k], b.k).toBeTruthy(); expect(t.steps.length).toBeGreaterThan(1); expect(t.steps.length).toBeLessThan(4); expect(paysOf(t)).toBeGreaterThan(20); }
  });
  it('uses every hands-on step, and every stage has veg, fish and something sweet', () => { const used = new Set(TICKETS.flatMap(wayOf)); for (const s of Object.keys(STEPS)) expect(used.has(s), s).toBe(true); const moods = TICKETS.filter((t) => !t.stars).flatMap((t) => t.mood); for (const m of ['x-ch-veg', 'x-ch-fish', 'x-ch-sweet']) expect(moods).toContain(m); });
  it('hangs three different tickets, never the last one again', () => {
    for (const stars of [0, 1, 2, 3]) { const past: string[] = []; for (let i = 0; i < 200; i++) { const l = rail(stars, past, roll); expect(l.length).toBe(3); expect(new Set(l.map((t) => t.id)).size).toBe(3); for (const t of l) { expect(t.id).not.toBe(past.at(-1)); expect(t.stars).toBeLessThanOrEqual(stars); } expect(l.filter((t) => t.special).length).toBeLessThan(2); past.push(l[i % 3]!.id); } }
  });
  it('brings special evenings after the first star, not every time', () => { expect(rail(0, [], roll).some((t) => t.special)).toBe(false); expect(rail(1, ['sea'], roll).some((t) => t.special)).toBe(true); expect(rail(3, ['critic'], roll).some((t) => t.special)).toBe(false); });
});
