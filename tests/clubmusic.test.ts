import { expect, it } from 'vitest';
import { recordOf } from '../src/audio/club-mix';
import { BAR, BARS, bassStep, KINDS, spread, stem, STEMS, tones, type Track } from '../src/audio/club-synth';
import { FAMILY, MEOW, TRACKS } from '../src/audio/club-tracks';
import { knob, share } from '../src/audio/club';
import { BANDS, clear, empty, fitMixes, flip, freeId, isOn, keepMix, LAYERS, lucky, MAX_MIXES, newMix, ROWS } from '../src/game/mixes';

const white = new Set([0, 2, 4, 5, 7, 9, 11]); const ALL: Track[] = [...TRACKS, MEOW];
const seeded = (n: number) => (): number => { n = (n * 16807) % 2147483647; return n / 2147483647; };
const pcs = (t: Track, bar: number): number[] => { const [r, k] = t.chords[bar % t.chords.length]!; return KINDS[k]!.map((q) => (r + q) % 12).concat(r % 12); };
it('has eight records and a hidden one, all written out whole', () => {
  expect(TRACKS.length).toBeGreaterThanOrEqual(8); expect(new Set(ALL.map((t) => t.id)).size).toBe(ALL.length);
  for (const t of ALL) { expect(t.lead.n.length).toBe(8); for (const n of [...t.lead.n, ...t.voice.n]) tones(n); for (const p of [...Object.values(t.drums).flat(), ...t.bass.p, ...t.comp.flatMap((c) => c.p)]) expect(p, t.id).toHaveLength(16); }
});
it('every note of every record is in the one scale', () => {
  for (const t of ALL) {
    for (const n of [...t.lead.n, ...t.voice.n].flatMap(tones)) expect(white.has(n.key % 12), `${t.id} ${n.key}`).toBe(true);
    t.chords.forEach(([r, k], b) => { for (const n of spread(r, k, 57)) expect(white.has(n % 12), `${t.id} bar ${b}`).toBe(true); for (const p of t.bass.p) for (const c of p) if (c !== '.' && c !== '-') expect(white.has((r + bassStep(c, k)) % 12), `${t.id} bass ${c} bar ${b}`).toBe(true); });
  }
});
it('any two records fit together in every bar', () => {
  for (const t of ALL) t.chords.forEach(([r], b) => expect(FAMILY[b], `${t.id} bar ${b}`).toContain(r));
  for (const a of ALL) for (const b of ALL) for (let bar = 0; bar < 4; bar++) { const x = new Set(pcs(a, bar)); expect(pcs(b, bar).filter((q) => x.has(q)).length, `${a.id} ${b.id} ${bar}`).toBeGreaterThanOrEqual(2); expect(pcs(b, bar), `${b.id} rubs against the bass of ${a.id}, bar ${bar}`).not.toContain((a.chords[bar % 4]![0] + 1) % 12); }
});
it('one of the two kicks always has the floor, whatever the slider does', () => {
  for (let x = -1; x <= 1; x += 0.05) { expect(share(x, 0, 'drums') + share(x, 1, 'drums')).toBeCloseTo(1, 1); const s = share(x, 0, 'lead') + share(x, 1, 'lead'); expect(s).toBeGreaterThan(0.75); expect(s).toBeLessThan(1.7); }
  expect(share(-1, 1, 'voice')).toBe(0); expect(share(1, 0, 'voice')).toBe(0);
});
it('the filter knob is open in the middle and never closes altogether', () => { expect(knob(0)).toEqual({ low: 15500, high: 20 }); expect(knob(-1).low).toBeGreaterThan(200); expect(knob(1).high).toBeLessThan(3000); });
it('draws loops of a whole length without a click at the seam, never above full', () => {
  for (const s of STEMS) { const o = stem(TRACKS[0]!, s); expect(o.n).toBe(BARS[s] * BAR); let top = 0; let jump = 0; for (let i = 1; i < o.n; i++) { top = Math.max(top, Math.abs(o.L[i]!), Math.abs(o.R[i]!)); jump = Math.max(jump, Math.abs(o.L[i]! - o.L[i - 1]!)); } expect(top).toBeLessThanOrEqual(1); expect(top).toBeGreaterThan(0.1); expect(Math.abs(o.L[0]! - o.L[o.n - 1]!)).toBeLessThan(jump * 0.5 + 1e-4); }
}, 30000);

it('her grid turns tiles on and off and remembers them in little space', () => {
  let m = newMix('mix-1', seeded(3)); expect(isOn(m, 'beat', 0, 0)).toBe(true);
  for (const l of LAYERS) for (let r = 0; r < ROWS[l]; r++) for (const c of [0, 7, 15]) { const was = isOn(m, l, r, c); m = flip(m, l, r, c); expect(isOn(m, l, r, c)).toBe(!was); }
  expect(JSON.stringify(m).length).toBeLessThan(190); for (const l of LAYERS) m = clear(m, l); expect(empty(m)).toBe(true);
});
it('lucky throws always make a whole record in the scale', () => {
  for (let i = 1; i < 60; i++) {
    const d = seeded(i * 77); let m = newMix('mix-2', d); for (const l of LAYERS) m = lucky(m, l, d);
    for (const l of LAYERS) expect(empty(LAYERS.filter((q) => q !== l).reduce(clear, m))).toBe(false);
    const t = recordOf({ ...m, band: i % BANDS }); for (const n of [t.lead.n, ...(t.lead.also ?? []), t.voice.n, ...(t.voice.also ?? [])].flat().flatMap(tones)) expect(white.has(n.key % 12)).toBe(true);
    for (const p of [...t.bass.p, ...Object.values(t.drums).flat()]) expect(p).toHaveLength(16);
    t.chords.forEach(([r, k], b) => { expect(FAMILY[b]).toContain(r); for (const c of t.bass.p.join('')) if (!'.-'.includes(c)) expect(white.has((r + bassStep(c, k)) % 12), `${c} on ${r}${k}`).toBe(true); });
  }
});
it('an empty grid is still a record that can be drawn', () => { const m = LAYERS.reduce(clear, newMix('mix-3', seeded(9))); for (const s of STEMS) expect(stem(recordOf(m), s).L.some(Number.isNaN)).toBe(false); }, 30000);
it('has one signature track at most', () => { const a = { ...newMix('mix-1', seeded(1)), star: true as const }; const b = { ...newMix('mix-2', seeded(2)), star: true as const }; expect(keepMix([a], b).map((m) => !!m.star)).toEqual([false, true]); expect(fitMixes([a, b]).map((m) => !!m.star)).toEqual([true, false]); });
it('opens only whole tracks from a save', () => {
  const good = newMix('mix-1', seeded(5));
  expect(fitMixes([good, { ...good }, null, 7, { ...good, id: 'mix-9' }, { ...good, id: 'mix-2', g: 'zz' }, { ...good, id: 'mix-3', band: 99, name: ['x'], cover: -1 }])).toEqual([good, { ...good, id: 'mix-3', band: 0, name: [0, 0], cover: 0 }]);
  expect(fitMixes('no')).toEqual([]); let l = [good]; for (let i = 0; i < 9; i++) { const id = freeId(l); if (id) l = keepMix(l, { ...good, id }); }
  expect(l).toHaveLength(MAX_MIXES); expect(freeId(l)).toBeNull(); expect(fitMixes(JSON.parse(JSON.stringify(l)))).toEqual(l);
});
