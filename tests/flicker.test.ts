import { describe, expect, it } from 'vitest';
import type { Part } from '../src/game/types';
import { buildParts } from '../src/view/shapes';

const fronts = (parts: Part[], apart?: number): number[] => {
  const g = [...buildParts(parts, ['#ffffff'], false, false, undefined, apart).values()][0]!; const p = g.attributes.position!; const n = g.attributes.normal!; const out = new Set<number>();
  for (let i = 0; i < p.count; i++) if (n.getZ(i) > 0.99) out.add(Math.round(p.getZ(i) * 1e6) / 1e6); return [...out].sort((a, b) => a - b);
};
const box = (z: number, c: string): Part => ({ s: 'box', d: [2, 1, 0.2], c, p: [0, 0, z], r: 0 } as unknown as Part);

describe('surfaces in the same spot', () => {
  it('are set a hair apart in a place, the later piece in front', () => {
    expect(fronts([box(0, '#ff0000'), box(0, '#00ff00')])).toHaveLength(1);
    const z = fronts([box(0, '#ff0000'), box(0, '#00ff00')], 0); expect(z).toHaveLength(2); expect(z[1]! - z[0]!).toBeGreaterThan(0.0001); expect(z[1]! - z[0]!).toBeLessThan(0.004);
  });
  it('are set apart between neighboring things too, never by more than four millimeters', () => {
    const a = fronts([box(0, '#ff0000')], 3)[0]!; const b = fronts([box(0, '#ff0000')], 4)[0]!; expect(Math.abs(a - b)).toBeGreaterThan(0.0001);
    for (let n = 0; n < 60; n++) expect(Math.abs(fronts([box(0, '#ff0000')], n)[0]! - 0.1)).toBeLessThan(0.004);
  });
});
