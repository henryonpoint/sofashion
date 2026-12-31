import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import data from '../src/data/places/mt-slopes.json';

// The store listens to the page; there is none here.
const g = globalThis as unknown as Record<string, unknown>; g.addEventListener ??= () => {}; g.document ??= { addEventListener: () => {} };
const { ground, HILL, path, UP, walk } = await import('../src/world/montana/slopes/land'); const { shade } = await import('../src/world/montana/slopes/smores'); const { BLOOMS } = await import('../src/world/montana/slopes/wild');
const code = readFileSync('src/places/mt-slopes.ts', 'utf8');
describe('the slopes of Lone Peak', () => {
  it('gives all four passport stamps', () => { for (const k of ['ski', 'tube', 'zip', 'smores']) expect(code).toContain(`'mt:${k}'`); });
  it('lets her stand at every spot, on ground without steps', () => {
    const [x0, z0, x1, z1] = data.area as [number, number, number, number];
    for (const t of data.taps as unknown as { id: string; stand: [number, number] }[]) { const [x, z] = t.stand; expect(x, t.id).toBeGreaterThanOrEqual(x0); expect(x, t.id).toBeLessThanOrEqual(x1); expect(z, t.id).toBeGreaterThanOrEqual(z0); expect(z, t.id).toBeLessThanOrEqual(z1); }
    for (let x = x0; x < x1; x += 0.25) { expect(Math.abs(walk(x + 0.25, 1) - walk(x, 1))).toBeLessThan(0.2); expect(Number.isFinite(ground(x, -100))).toBe(true); }
  });
  it('climbs to the lookout, and the ground falls away before it', () => { expect(path(26)).toBe(0); expect(path(-60)).toBeCloseTo(UP); expect(ground(-60, -25)).toBeLessThan(path(-60) - 3); });
  it('has a tubing hill that only goes down', () => { const c = (HILL[0] + HILL[1]) / 2; for (let z = -39; z < -8; z++) expect(ground(c, z + 1)).toBeLessThanOrEqual(ground(c, z) + 1e-6); });
  it('toasts from white to gold to dark, and never past the end', () => { const light = (k: number): number => { const v = parseInt(shade(k).slice(1), 16); return (v >> 16) + ((v >> 8) & 255) + (v & 255); }; let was = 999; for (const k of [0, 0.3, 0.52, 0.74, 1, 1.3]) { expect(light(k)).toBeLessThan(was); was = light(k); } expect(shade(9)).toBe(shade(1.3)); });
  it('has four different flowers', () => { expect(new Set(BLOOMS.map(([id]) => id)).size).toBe(4); });
});
