import { describe, expect, it } from 'vitest';
import { CARE, cutsFor, even, formOf, inkOf, layout, plan, spreadOut, stars, VERBS } from '../src/game/cooking';
import { INGREDIENTS, RECIPES, recipe } from '../src/game/pantry';

describe('cooking by hand', () => {
  it('knows what to do for every step of every recipe', () => {
    for (const r of RECIPES) { const l = plan(r); expect(l.length, r.id).toBe(r.steps.length); for (const t of l) { expect(t.n, `${r.id} ${t.do}`).toBeGreaterThan(0); expect(t.word.split(' ').length).toBeLessThanOrEqual(3); } }
    expect(Object.keys(VERBS).sort()).toEqual([...new Set([...RECIPES.flatMap((r) => r.steps.map((s) => s.do))])].sort());
  });
  it('goes on in the same pan, but takes fresh water to boil', () => {
    const at = (id: string, i: number) => plan(recipe(id)!)[i]!;
    expect(at('pomodoro', 3).keep).toBe(true); expect(at('gumbo', 2).keep).toBe(true); expect(at('gumbo', 4).keep).toBe(false); expect(at('butter-chicken', 6).keep).toBe(true); expect(at('shakshuka', 3).keep).toBe(true);
    expect(at('crepes', 1).keep).toBe(true); expect(at('pavlova', 4).keep).toBe(false);
  });
  it('lays things out in the paella pan and the tagine, and on a plate elsewhere', () => {
    const zone = (id: string, verb: string) => plan(recipe(id)!).find((t) => t.do === verb)!.zone;
    expect(zone('paella', 'arrange')).toBe('fire'); expect(zone('tagine', 'arrange')).toBe('fire'); expect(zone('misir-wat', 'arrange')).toBe('work'); expect(zone('ramen', 'arrange')).toBe('work');
  });
  it('puts the finishing touches on the finished dish', () => {
    const on = (id: string) => plan(recipe(id)!).filter((t) => t.onDish).map((t) => t.do);
    expect(on('pomodoro')).toEqual(['garnish']); expect(on('greek-salad')).toEqual(['drizzle', 'garnish']); expect(on('sushi')).toEqual(['sprinkle', 'pour']); expect(on('mac-cheese')).toEqual([]);
  });
  it('gives one to three stars, never none', () => { expect(stars([])).toBe(1); expect(stars([0, 0, 0])).toBe(1); expect(stars([1, 0, 0])).toBe(2); expect(stars([1, 1, 0])).toBe(3); expect(CARE).toBeLessThan(1); });
  it('sees even cuts and a plate well filled', () => { expect(even([1, 1, 1])).toBe(1); expect(even([1, 5, 0.2])).toBeLessThan(CARE); expect(spreadOut([[0, 0], [0, 0], [0, 0]], 1)).toBe(0); expect(spreadOut(layout('ring', 6), 1)).toBe(1); });
  it('keeps every mark of a layout on the plate', () => { for (const s of ['ring', 'spiral', 'line', 'mounds', 'cone', 'bowl', undefined]) for (let row = 0; row < 4; row++) for (const [x, z] of layout(s, 6, row, 4)) expect(Math.hypot(x, z), s).toBeLessThan(0.95); });
  it('knows the color and form of every ingredient', () => { for (const i of INGREDIENTS) { expect(inkOf(i.id), i.id).toMatch(/^#[0-9a-f]{6}$/); if (i.aisle === 'spice') expect(formOf(i.id)).not.toBe('solid'); } expect(cutsFor(1)).toBeGreaterThan(cutsFor(5)); });
});
