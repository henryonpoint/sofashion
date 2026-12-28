import { describe, expect, it } from 'vitest';
import { incoming, outgoing } from '../src/game/cloud';
import { BREEDS, COATS, fitHorses, GENTLE, HORSE_LOOKS, MAX_HORSES, myHorse, nextHorse, PLAIN, tacked, type Horse } from '../src/game/horses';
import { fresh, openSave } from '../src/game/save';
import { HOP, Near, beside, paceFor, ride, rideTalk, type Land2, type Log, type RideState } from '../src/game/riding';
import { art } from '../src/ui/art';
import { GAITS, Steps } from '../src/view/horse/gait';

const horse = (n: number, name = ''): Horse => ({ id: `horse:${n}`, name, look: PLAIN, love: 1, dust: 0 });
describe('horses in the save', () => {
  it('opens a save from before horses', () => { const old = JSON.parse(JSON.stringify(fresh())) as Record<string, unknown>; delete old.horses; delete old.horse; const s = openSave(JSON.stringify(old)); expect(s.horses).toEqual([]); expect(s.horse).toBe(''); expect(myHorse(s)).toBeNull(); });
  it('keeps at most four, and mends nonsense', () => { const l = fitHorses([horse(1), horse(1), { id: 'x' }, null, { ...horse(2), look: { coat: 'plasma', padA: 'red', saddle: 'western' }, love: 99, dust: -3 }, horse(3), horse(4), horse(5)]); expect(l.map((h) => h.id)).toEqual(['horse:1', 'horse:2', 'horse:3', 'horse:4']); expect(MAX_HORSES).toBe(4); expect(l[1]!.look).toMatchObject({ coat: PLAIN.coat, padA: PLAIN.padA, saddle: 'western' }); expect(l[1]).toMatchObject({ love: 5, dust: 0 }); expect(nextHorse(l)).toBe('horse:5'); });
  it('names never leave the device and come back to the same horse', () => { const s = { ...fresh(), horses: [horse(1, 'Biscuit'), horse(2, 'Juniper')], horse: 'horse:2' }; const out = outgoing(s); expect(out).not.toMatch(/Biscuit|Juniper/); const back = openSave(incoming(out, s)!); expect(back.horses.map((h) => h.name)).toEqual(['Biscuit', 'Juniper']); expect(back.horse).toBe('horse:2'); });
});
describe('horse data', () => {
  it('has every breed and coat once', () => { for (const l of [BREEDS, COATS]) expect(new Set(l.map((x) => x.id)).size).toBe(l.length); expect(BREEDS.length).toBe(4); expect(COATS.length).toBeGreaterThanOrEqual(10); });
  it('is always saddled for a ride, with no rug underneath', () => { for (const h of [GENTLE, PLAIN, ...HORSE_LOOKS.map((q) => ({ ...PLAIN, ...q.look }))]) { const t = tacked(h); expect(t.saddle).not.toBe('none'); expect(['english', 'western']).toContain(t.bridle); expect(['none', 'garland']).toContain(t.over); } });
});

const REST = [[0.12, 0.35], [-0.12, 0.35], [0.12, -0.4], [-0.12, -0.4]] as const; const flat = (): number => 0;
describe('gaits', () => {
  it('never slide a hoof that is on the ground, in any gait or turn', () => {
    const S = new Steps(REST); let [x, z, a] = [0, 0, 0]; let was = S.foot.map((f) => ({ ...f })); let steps = 0;
    for (let i = 0; i < 3600; i++) { const v = 3.1 + 3.1 * Math.sin(i / 210); const w = Math.sin(i / 170) * 0.9; a += w / 60; x += Math.sin(a) * v / 60; z += Math.cos(a) * v / 60; S.update(1 / 60, x, z, a, v, w, flat); S.foot.forEach((f, k) => { const o = was[k]!; if (i && f.k < 0 && o.k < 0) { expect(Math.hypot(f.x - o.x, f.z - o.z)).toBe(0); expect(f.y).toBe(0); } if (f.hit) steps++; expect(f.y).toBeGreaterThan(-1e-9); }); was = S.foot.map((f) => ({ ...f })); }
    expect(steps).toBeGreaterThan(150);
  });
  it('land in the beats of a real horse: four in walk, two in trot, three in canter', () => {
    const beats = (v: number): number => { const S = new Steps(REST); let z = 0; const at: number[] = []; let round = -1; for (let i = 0; i < 1200; i++) { z += v / 120; const p = S.phase; S.update(1 / 120, 0, z, 0, v, 0, flat); if (S.phase < p) round++; if (round === 4) for (const f of S.foot) if (f.hit) at.push(i); } at.sort((q, r) => q - r); return at.filter((t, i) => !i || t - at[i - 1]! > 5).length; };
    expect(beats(1.3)).toBe(4); expect(beats(3)).toBe(2); expect(beats(5.8)).toBe(3); expect(Object.keys(GAITS)).toEqual(['walk', 'trot', 'canter']);
  });
});
describe('riding', () => {
  const pace = { walk: 1.35, trot: 3.1, canter: 6.2 }; const land = (o: Partial<Land2> = {}): Land2 => ({ edge: 100, trunks: new Near(), logs: [], wet: flat, y: flat, ...o }); const start = (o: Partial<RideState> = {}): RideState => ({ x: 0, z: 0, a: 0, v: 0, w: 0, air: 0, over: null, ...o });
  it('walks, trots and canters by how far the stick is pushed', () => { expect(paceFor(0.04, pace)).toBe(0); expect(paceFor(0.3, pace)).toBeLessThan(1.5); expect(paceFor(0.6, pace)).toBeCloseTo(3.0, 0); expect(paceFor(1, pace)).toBe(6.2); });
  it('never leaves the country, never goes through a tree and never sticks', () => { const l: { x: number; z: number; r: number }[] = []; let r = 5; const n = (): number => (r = r * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 260; i++) l.push({ x: n() * 180 - 90, z: n() * 180 - 90, r: 0.3 + n() * 0.6 }); const L = land({ trunks: new Near(l) }); const s = start(); let path = 0; let out = 0; let deep = 0; for (let i = 0; i < 20000; i++) { const [x, z] = [s.x, s.z]; ride(s, { a: Math.sin(i / 700) * 4 + i / 2600, m: 1 }, 1 / 40, pace, L); path += Math.hypot(s.x - x, s.z - z); out = Math.max(out, Math.hypot(s.x, s.z)); for (const t of l) deep = Math.max(deep, t.r - Math.hypot(s.x - t.x, s.z - t.z)); } expect(out).toBeLessThan(100.001); expect(deep).toBe(0); expect(path / 500).toBeGreaterThan(2.5); });
  it('always clears a log at a trot or canter, and is in the air above it', () => { const log: Log = { x: 0, z: 20, a: 0, w: 3, h: 0.45 }; for (const m of [0.6, 0.8, 1]) for (const dt of [1 / 60, 1 / 25]) { const s = start(); let jumps = 0; let above = -1; for (let i = 0; i < 40 / dt && s.z < 26; i++) { const z = s.z; if (ride(s, { a: 0, m }, dt, pace, land({ logs: [log] })).jump) jumps++; if (z < 20 && s.z >= 20) above = s.air / HOP; } expect(s.z).toBeGreaterThan(25); expect(jumps).toBe(1); expect(above).toBeGreaterThan(0.25); expect(above).toBeLessThan(0.75); } });
  it('goes round a log at a walk', () => { const s = start({ x: 0.4 }); const L = land({ logs: [{ x: 0, z: 4, a: 0, w: 3, h: 0.4 }] }); for (let i = 0; i < 1500 && s.z < 6; i++) ride(s, { a: 0, m: 0.3 }, 1 / 60, pace, L); expect(s.z).toBeGreaterThan(5.9); });
  it('a long stretch turns her back softly on every side', () => { const L = land({ box: [-60, -8, 60, 14] }); for (let k = 0; k < 8; k++) { const s = start(); for (let i = 0; i < 2400; i++) { ride(s, { a: k * 0.785, m: 1 }, 1 / 60, pace, L); expect(Math.abs(s.x)).toBeLessThanOrEqual(60); expect(s.z).toBeGreaterThanOrEqual(-8); expect(s.z).toBeLessThanOrEqual(14); } expect(s.v).toBeGreaterThan(1); } });
  it('a friend keeps beside her at every pace, never rides through her, and stands when she stands', () => {
    for (const side of [1, -1]) { const L = land(); const her = start({ v: 0 }); const s = start({ x: side * 2, z: -6 }); let near = 9; let off = 0; let n = 0; for (let i = 0; i < 60 * 80; i++) { const T = i / 60; const m = T % 20 < 5 ? 0 : [0.3, 0.6, 1, 0.75][Math.floor(T / 20)]!; ride(her, { a: Math.sin(T * 0.21) * 2.4, m }, 1 / 60, pace, L); beside(s, her, side, 1.3, 0, 1 / 60, { ...pace, canter: 5.6 }, L); const d = Math.hypot(s.x - her.x, s.z - her.z); if (T > 3) near = Math.min(near, d); if (T % 20 > 11) { off += d; n++; } if (T > 20 && T % 20 > 4.9 && T % 20 < 5) expect(s.v).toBeLessThan(0.05); }
      expect(near).toBeGreaterThan(1); expect(off / n).toBeLessThan(3.6); } });
  it('a friend starting on the wrong side goes round behind', () => { const L = land(); const her = start(); const s = start({ x: -2.2 }); let through = false; for (let i = 0; i < 900; i++) { ride(her, { a: 0, m: 0.3 }, 1 / 60, pace, L); beside(s, her, 1, 1.3, 0, 1 / 60, pace, L); if (Math.abs(s.x - her.x) < 0.8 && Math.abs(s.z - her.z) < 2) through = true; } expect(through).toBe(false); expect(s.x - her.x).toBeGreaterThan(1.4); });
  it('talks in pictures that exist', () => { for (let k = 0; k < 40; k++) for (const o of [{ night: true, season: 'winter', fast: false, still: true }, { near: 'h-hill', night: false, season: 'spring', fast: true, still: false }, { night: false, season: 'autumn', fast: true, still: false }]) { const t = rideTalk(k, o); for (const p of [...t.pics, ...t.answer]) expect(p === 'question' || !!art[p], p).toBe(true); } });
});

describe('riding places', () => {
  it('every spot to ride to has a picture', async () => {
    const { readFileSync } = await import('node:fs'); let n = 0;
    for (const f of ['ride/map', 'ride/shore', 'france/vale']) for (const [, icon] of readFileSync(`src/world/${f}.ts`, 'utf8').matchAll(/icon: '([^']+)', at:/g)) { n++; expect(art[icon!], `${f}: ${icon}`).toBeTruthy(); }
    expect(n).toBeGreaterThan(10);
  });
});
