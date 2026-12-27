import { describe, expect, it } from 'vitest';
import { MOODS, moodFor, Q, type Moment } from '../src/audio/music';
import { hornNote, keyNotes, KEYS, ladder, nextBeat, stringNote } from '../src/world/france/jam';

/** Every chord the band in the club plays, as a moment of music. */
const m = MOODS.jazzclub; const mod = (n: number): number => ((n % 12) + 12) % 12;
const moments: Moment[] = [...m.A, ...m.B].map(([deg, kind]) => { const tones = Q[kind]!.map((q) => mod(m.key + deg + q)); const scale = [...new Set([...tones, ...[0, 3, 5, 7, 10].map((q) => mod(m.key + q)).filter((q) => !tones.some((k) => mod(k - q) === 1 || mod(q - k) === 1))])]; return { t0: 10, step: 0.238, swing: 0.32, s: 0, bar: 1, half: 0, root: mod(m.key + deg), tones, scale }; });
describe('playing along', () => {
  it('only knows notes that go with the chord', () => { for (const q of moments) { for (let k = 0; k < KEYS; k++) for (const s of [true, false]) for (const n of keyNotes(q, k, s)) { expect(q.scale).toContain(n % 12); expect(n).toBeGreaterThan(45); expect(n).toBeLessThan(95); } for (let k = 0; k < 4; k++) expect([...q.tones, q.root]).toContain(stringNote(q, k) % 12); for (let h = 0; h <= 1; h += 0.05) { expect(q.scale).toContain(hornNote(q, h, false) % 12); expect(q.tones).toContain(hornNote(q, h, true) % 12); } } });
  it('keys go up from left to right', () => { for (const q of moments) { const l = ladder(q, 65, 8); expect([...l].sort((a, b) => a - b)).toEqual(l); expect(new Set(l).size).toBe(8); } });
  it('lands on the swing, soon', () => { const q = moments[0]!; for (let t = 10; t < 13; t += 0.013) for (const fine of [true, false]) { const n = nextBeat(q, t, fine); expect(n - t).toBeGreaterThan(-0.06); expect(n - t).toBeLessThan(fine ? 0.17 : 0.32); const s = ((n - q.t0) / q.step) % 2; expect(Math.min(...[0, 0.66, 1.32, 2].map((x) => Math.abs(x - s)))).toBeLessThan(0.001); } });
  it('France has its own music', () => { expect(moodFor('fr-champs', false)).toBe('musette'); expect(moodFor('fr-quarter', true)).toBe('jazzclub'); expect(moodFor('versailles', false)).toBe('baroque'); expect(moodFor('fr-jazz', false)).toBe('jazzclub'); expect(moodFor('home', false)).toBe('home'); expect(moodFor('park', false)).toBe('park'); });
  it('written rhythms fill their bar', () => { for (const [k, q] of Object.entries(MOODS)) { const N = 'three' in q ? 12 : 16; for (const p of [...q.comp.map((c) => c.p), q.bass.p, ...Object.values('drums' in q ? q.drums : {})]) expect(p.length, `${k} ${p}`).toBe(N); } });
});
