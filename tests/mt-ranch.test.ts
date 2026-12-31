import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import art from '../src/ui/art/x-mt-ranch';
import { FIGURES } from '../src/world/montana/ranch/figures';
import { BR, SHOES, Valley } from '../src/world/montana/ranch/valley';

describe('the ride behind the ranch', () => {
  const l = new Valley();
  it('has paths that stay dry, only the bridge goes over the water', () => {
    for (const n of l.roads.nodes) if (Math.abs(n.z - BR.z) > BR.l || Math.abs(n.x - BR.x) > 3) expect(l.wet(n.x, n.z), `${n.x.toFixed()},${n.z.toFixed()}`).toBeLessThan(0.05);
  });
  it('reaches every spot from the gate, inside the valley', () => {
    for (const s of l.spots) { const way = l.roads.way([0, 84], s.at, 0.2); const end = way.at(-1)!; expect(Math.hypot(end[0] - s.at[0], end[1] - s.at[1]), s.id).toBeLessThan(s.r); expect(Math.hypot(...s.at)).toBeLessThan(l.edge); expect(l.wet(...s.at), s.id).toBe(0); }
  });
  it('has ten horseshoes close to a path, on dry land', () => {
    expect(SHOES).toHaveLength(10); for (const [x, z] of SHOES) { expect(l.path(x, z), `${x},${z}`).toBeLessThan(3); expect(l.wet(x, z)).toBe(0); }
  });
  it('carries hooves over the bridge above the water', () => { for (let z = BR.z - BR.l + 0.5; z < BR.z + BR.l; z += 0.5) expect(l.y(BR.x, z)).toBeGreaterThan(0); });
});
describe('the ranch', () => {
  it('has a picture for every figure in the stars and every icon it uses', () => {
    for (const f of FIGURES) expect(art[f.pic], f.pic).toBeTruthy();
    for (const f of ['care', 'dance', 'supper', 'gaze', 'fish', 'hands', 'raft', 'ridefun', 'country']) for (const [, q] of readFileSync(`src/world/montana/ranch/${f}.ts`, 'utf8').matchAll(/'(mr-[a-z-]+)'/g)) expect(art[q!], `${q} in ${f}`).toBeTruthy();
  });
  it('gives each page of the travel passport once', () => { const all = ['src/places/mt-ranch.ts', 'src/world/montana/ranch/ridefun.ts'].map((f) => readFileSync(f, 'utf8')).join(''); for (const k of ['raft', 'fish', 'ride', 'dance', 'stars']) expect(all).toContain(`'mt:${k}'`); });
});
