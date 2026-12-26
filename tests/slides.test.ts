import { describe, expect, it } from 'vitest';
import { Grid } from '../src/game/grid';
import { START } from '../src/game/look';
import { START_OUTFIT, type Outfit } from '../src/game/outfit';
import { BRIDGES, bridgeAt, CANNON, depthAt, drinkName, frameAt, hits, inside, isSwim, JETS, lightsOf, pathOf, POOLS, RAFT_UP, river, RIVER, SLIDE_IDS, SLIDES, slip, START_RIDE, suits, swimLook, swimOutfit, TARGETS, timed, untilWave, wallAt, waterAt, WAVES, waveAt, wavesLast, within, type Rider } from '../src/game/slides';
import type { Part, PropDef, Vec3 } from '../src/game/types';
import place from '../src/data/places/waterpark.json';
import { buildParts } from '../src/view/shapes';

const far = (a: Vec3, b: Vec3): number => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const down = (id: typeof SLIDE_IDS[number], lean: (t: number) => number, gentle = false): { t: number; l: Rider[] } => { let q = { ...START_RIDE }; let t = 0; const l = [q]; const L = pathOf(id).len; while (q.s < L && t < 60) { q = slip(id, q, 1 / 60, lean(t), gentle); t += 1 / 60; l.push(q); } return { t, l }; };

describe.each(SLIDE_IDS)('slide %s', (id) => {
  const d = SLIDES[id]; const p = pathOf(id); const L = p.len;
  it('goes down all the way, without kinks, into its own pool', () => {
    for (let s = 0; s < L; s += 0.2) { expect(p.at(s + 0.2)[1]).toBeLessThanOrEqual(p.at(s)[1] + 0.012); const a = p.dir(s); const b = p.dir(s + 0.2); expect(a[0] * b[0] + a[1] * b[1] + a[2] * b[2]).toBeGreaterThan(0.985); expect(Math.abs(p.turn(s)) * (d.r * Math.sin(Math.min(90, d.wall) * Math.PI / 180) + 0.1)).toBeLessThan(1); }
    const e = p.at(L); expect(within(POOLS[d.pool], e[0], e[2])).toBeGreaterThan(0.4); expect(e[1]).toBeLessThan(0.2); expect(waterAt(...d.out)).toBe('land');
  });
  it('always reaches the water, in a good time, however she leans', () => {
    for (const f of [() => 0, () => 1, () => -1, (t: number) => Math.sign(Math.sin(t * 2.5))]) for (const g of [false, true]) { const r = down(id, f, g); expect(r.t).toBeGreaterThan(2.5); expect(r.t).toBeLessThan(17); for (const q of r.l) expect(Number.isFinite(q.a) && Number.isFinite(q.v)).toBe(true); }
  });
  it('keeps everyone inside its walls', () => {
    for (const f of [() => 1, () => -1]) for (const q of down(id, f).l) { const k = q.s / L; const edge = wallAt(d, k) * Math.PI / 180; const half = id === 'comet' ? 0.24 : id === 'coral' ? 0.56 : 0.9; expect(Math.abs(q.a) + Math.asin(Math.min(1, half / d.r))).toBeLessThan(edge); const F = frameAt(id, q.s); const c = inside(F, d.r, 0, d.r); for (const h of [0.05, id === 'comet' ? 0.3 : id === 'coral' ? 1.45 : 0.9]) if (id !== 'raft') expect(far(inside(F, d.r, q.a, h), c)).toBeLessThan(d.r + 1e-6); }
  });
  it('has room to the other slides and stands over open ground', () => {
    for (const o of SLIDE_IDS) if (o !== id) { const e = SLIDES[o]; for (let s = 1.2; s < L; s += 0.4) for (let u = 1.2; u < pathOf(o).len; u += 0.4) { const a = p.at(s); const b = pathOf(o).at(u); const flat = Math.hypot(a[0] - b[0], a[2] - b[2]); const [lo, hi] = a[1] < b[1] ? [d, e] : [e, d]; void hi; expect(flat > d.r + e.r - 0.1 || Math.abs(a[1] - b[1]) > lo.r * 1.05, `${id} ${s.toFixed(1)} near ${o} ${u.toFixed(1)}`).toBe(true); } }
    for (const k of d.posts) { const [x, , z] = p.at(k * L); expect(['land', 'river'].includes(waterAt(x, z)), `post ${k}`).toBe(true); }
  });
});
describe('the park', () => {
  it('has lights only inside the tunnel', () => { const l = lightsOf('coral'); expect(l.length).toBeGreaterThan(6); for (const s of l) expect(wallAt(SLIDES.coral, s / pathOf('coral').len)).toBeGreaterThan(178); expect(lightsOf('comet')).toEqual([]); });
  it('has pools that keep apart, and a river that closes', () => {
    const ids = Object.keys(POOLS) as (keyof typeof POOLS)[]; for (const a of ids) for (const b of ids) if (a !== b) { const q = POOLS[a]; for (let x = q.x - q.w; x <= q.x + q.w; x += 0.3) for (let z = q.z - q.d; z <= q.z + q.d; z += 0.3) if (within(q, x, z) > 0) expect(within(POOLS[b], x, z)).toBeLessThan(0); }
    const r = river(); expect(far(r.at(0), r.at(r.len))).toBeLessThan(0.15); expect(r.len).toBeGreaterThan(30); expect(waterAt(-5.5, RIVER.z + RIVER.b)).toBe('river'); expect(waterAt(-7.7, -5.6)).toBe('land'); expect(depthAt(0, 3)).toBe(0);
  });
  it('lets her walk everywhere on foot over the bridges, with room to float below', () => {
    const g = new Grid(-24, -14, 24, 5); for (let x = -23.9; x < 24; x += 0.25) for (let z = -13.9; z < 5; z += 0.25) if (waterAt(x, z) !== 'land') g.block(x, z, 0.02, 0.02, 0, 0.13);
    const go = (a: [number, number], b: [number, number]): number => { const w = g.path(a, b); const e = w.at(-1) ?? a; return Math.hypot(e[0] - b[0], e[1] - b[1]); };
    for (const to of [[-9.7, -2.4], [-7.4, -5], [-0.3, -2.1], [3.4, -8.6], [20.6, -10.2], [-14.6, -10.4], [16.9, -5.9], [16.1, -2]] as [number, number][]) expect(go([-20, 3], to), String(to)).toBeLessThan(0.4);
    for (const b of BRIDGES) { expect(bridgeAt(b.x, b.z)).toBeCloseTo(b.top); expect(bridgeAt(b.x, b.z + (b.along === 'z' ? b.len : 0) + 3)).toBeNull(); }
  });
  it('sends waves that rise and go by', () => {
    expect(waveAt(-2, -1)).toBe(0); let top = 0; for (let t = 0; t < wavesLast; t += 0.05) { const h = waveAt(-2, t); expect(h).toBeGreaterThanOrEqual(0); top = Math.max(top, h); } expect(top).toBeGreaterThan(0.3); expect(waveAt(-2, wavesLast + 0.1)).toBe(0);
    const t = WAVES.first + (-2 - (POOLS.wave.z - POOLS.wave.d - 1.2)) / WAVES.speed; expect(untilWave(-2, t)).toBeCloseTo(0, 3); expect(untilWave(-2, t - 0.5)).toBeCloseTo(0.5, 3); expect(timed(0.1)).toBe('just right'); expect(timed(1.4)).toBe('splash');
  });
  it('has cannon flowers that can all be hit', () => { const got = new Set<number>(); for (let y = -0.4; y < 1.2; y += 0.03) for (let u = 0; u < 1; u += 0.03) got.add(hits(y, u)); for (let i = 0; i < TARGETS.length; i++) expect(got.has(i), `flower ${i}`).toBe(true); expect(waterAt(CANNON[0], CANNON[2])).toBe('splash'); for (const j of JETS) expect(waterAt(j.x, j.z)).toBe('splash'); });
  it('names drinks', () => { expect(drinkName([0, 1])).toBe(drinkName([0, 1])); expect(drinkName([])).toBe(''); expect(drinkName([3, 4, 5]).split(' ')).toHaveLength(2); });
});
describe('swimwear', () => {
  it('is hers when she has some, a loan otherwise, and never touches her outfit', () => {
    const l = suits((_, p) => p === 0); expect(l.length).toBeGreaterThan(4); expect(isSwim({ dress: l[0]! })).toBe(true); const mine = suits(() => true); expect(mine.length).toBeGreaterThan(l.length);
    const o: Outfit = { ...START_OUTFIT, hat: { id: 'sun-hat', col: 0 }, clip: { id: 'hair-bow', col: 0 } }; const before = JSON.stringify(o); const s = swimOutfit(o, l[0]!); expect(JSON.stringify(o)).toBe(before); expect(Object.keys(s).sort()).toEqual(['clip', 'dress']); expect(swimOutfit(s, l[2]!).dress).toEqual(l[0]);
  });
  it('ties up long hair only', () => { expect(swimLook({ ...START, hair: 1 }).hair).toBe(14); expect(swimLook({ ...START, hair: 0 }).hair).toBe(0); });
});

it('the raft fits between the walls of its slide', () => { const r = SLIDES.raft.r; expect(Math.hypot(0.86, r - (RAFT_UP + 0.2)) + 0.2).toBeLessThan(r + 0.03); });

describe('nothing pokes into a slide', () => {
  // Every corner of every prop, in each season, against the room that riders and the camera behind them need.
  const lines = SLIDE_IDS.map((id) => { const d = SLIDES[id]; const L = pathOf(id).len; return { id, d, L, at: Array.from({ length: Math.floor(L / 0.2) }, (_, i) => frameAt(id, i * 0.2)) }; }); const boxes = place.props as unknown as PropDef[];
  it.each(boxes.map((p, i) => [i, p] as const).filter(([, p]) => p.parts))('prop %i', (i, p) => {
    const c = ['#fff', '#fff', '#fff', '#fff']; const D = Math.PI / 180; const spots = p.many ? p.many.map((m) => [m[0]!, 0, m[1]!, m[2] ?? 0, m[3] ?? 1]) : [[p.at![0]!, p.at!.length > 2 ? p.at![1]! : 0, p.at![p.at!.length - 1]!, p.ry ?? 0, p.sc ?? 1]]; const bad: string[] = [];
    for (const g of buildParts(p.parts as Part[], c, false, false).values()) { const q = g.attributes.position!; for (const [x0, y0, z0, ry, k] of spots as [number, number, number, number, number][]) for (let v = 0; v < q.count; v += 1) { const [a, b, e] = [q.getX(v) * k, q.getY(v) * k, q.getZ(v) * k]; const X = x0 + a * Math.cos(ry * D) + e * Math.sin(ry * D); const Y = y0 + b; const Z = z0 - a * Math.sin(ry * D) + e * Math.cos(ry * D);
      for (const { id, d, L, at } of lines) for (let n = 8; n < at.length - 3; n++) { const f = at[n]!; const w = [X - f.p[0], Y - f.p[1], Z - f.p[2]]; if (Math.abs(w[0]!) > 3 || Math.abs(w[2]!) > 3 || Math.abs(w[0]! * f.t[0] + w[1]! * f.t[1] + w[2]! * f.t[2]) > 0.12) continue; const side = w[0]! * f.right[0] + w[1]! * f.right[1] + w[2]! * f.right[2]; const up = w[0]! * f.up[0] + w[1]! * f.up[1] + w[2]! * f.up[2]; const open = wallAt(d, n * 0.2 / L) < 150; if (open ? Math.abs(side) < (up < 1.7 ? d.r : 0.8) && up > 0.25 && up < 2.9 : Math.hypot(side, up - d.r) < d.r + 0.02) bad.push(`${id} at ${(n * 0.2).toFixed(1)} m by ${x0},${z0}`); } } }
    expect([...new Set(bad)].slice(0, 60), `prop ${i}`).toEqual([]);
  }, 30000);
});
