import { describe, expect, it } from 'vitest';
import { INGREDIENTS, RECIPES } from '../src/game/pantry';
import type { Part } from '../src/game/types';
import food from '../src/ui/art/x-food';
import italy from '../src/ui/art/x-italy';
import bay from '../src/ui/art/x-as-night';
import ranch from '../src/ui/art/x-mt-ranch';
import { dish, piece, PLACEHOLDER, whole } from '../src/view/food-parts';
import { buildParts } from '../src/view/shapes';

const pics: Record<string, string> = { ...food, ...italy, ...bay, ...ranch };
/** Builds the parts for real: counts the triangles and makes sure that no point is broken. */
function look(l: Part[]): { tris: number; low: number; wide: number } {
  let tris = 0; let low = 9; let wide = 0;
  for (const g of buildParts(l, [], false).values()) { const a = g.attributes.position!; tris += a.count / 3; for (let i = 0; i < a.count; i++) { const x = a.getX(i); const y = a.getY(i); const z = a.getZ(i); expect(Number.isFinite(x + y + z)).toBe(true); low = Math.min(low, y); wide = Math.max(wide, Math.abs(x), Math.abs(z)); } g.dispose(); }
  return { tris, low, wide };
}
const WRAPS = ['bun', 'taco', 'samosa', 'sushi', 'summer', 'crepe', 'dumpling', 'empanada', 'pocket'];

describe('food', () => {
  it('draws every ingredient as it is bought', () => { for (const i of INGREDIENTS) { const l = whole(i.id); expect(l, i.id).not.toBe(PLACEHOLDER); const v = look(l); expect(v.tris, i.id).toBeLessThan(1500); expect(v.low, i.id).toBeGreaterThan(-0.012); } });
  it('draws every piece the recipes ask for, raw and cooked', () => {
    const all = new Map<string, [string, string | undefined]>(); for (const r of RECIPES) for (const s of r.steps) { for (const o of s.of ?? []) all.set(`${o} ${s.cut ?? ''}`, [o, s.cut]); if (s.wrap) all.set(s.wrap, [s.wrap, undefined]); if (s.shape === 'nest' || s.shape === 'patty') all.set(s.shape, [s.shape, undefined]); } for (const w of WRAPS) all.set(w, [w, undefined]);
    for (const [key, [id, cut]] of all) { const n = [0, 0.5, 1].map((k) => { const l = piece(id, cut, k); expect(l, key).not.toBe(PLACEHOLDER); return look(l).tris; }); expect(Math.max(...n), key).toBeLessThan(320); expect(new Set(n).size, `${key}: raw and cooked must have the same points`).toBe(1); }
  });
  it('draws every finished dish on one plate, as one mesh', () => { for (const r of RECIPES) { const l = dish(r.id); expect(l, r.id).not.toBe(PLACEHOLDER); expect(l.some((p) => p.g), r.id).toBe(false); const v = look(l); expect(v.tris, r.id).toBeLessThan(5300); expect(v.low, r.id).toBeGreaterThan(-0.012); expect(v.wide, r.id).toBeLessThan(0.3); } });
  it('has a picture for every ingredient and dish', () => { for (const i of INGREDIENTS) expect(pics[`i-${i.id}`], i.id).toBeTruthy(); for (const r of RECIPES) expect(pics[`r-${r.id}`], r.id).toBeTruthy(); });
});
