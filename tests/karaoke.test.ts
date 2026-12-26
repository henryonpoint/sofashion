import { describe, expect, it } from 'vitest';
import { notesOf } from '../src/audio/score';
import { band, chordAt, heightOf, melody, secsOf, SONGS, thanksFor, voice } from '../src/game/karaoke';

describe('karaoke', () => {
  for (const s of SONGS) it(`${s.name}: every bar is full, and the band ends with her`, () => {
    for (const b of s.tune.split('|')) expect(b.trim().split(/\s+/).reduce((n, w) => n + Number(w.split('*')[1] ?? 1), 0), b).toBeCloseTo(4); expect(s.tune.split('|').length).toBe(s.chords.split(' ').length); const T = secsOf(s); expect(T).toBeGreaterThan(30); expect(T).toBeLessThan(65);
    const all = notesOf(band(s)); expect(all.length).toBeGreaterThan(150); for (const n of all) { expect(n.t).toBeLessThan(T); if (n.n >= 0) { expect(n.n).toBeGreaterThan(26); expect(n.n).toBeLessThan(100); } } for (const n of melody(s)) { expect(heightOf(s, n.n)).toBeGreaterThan(0); expect(heightOf(s, n.n)).toBeLessThan(1); } });
  it('any height sounds right: the tune, or a note of the chord', () => { for (const s of SONGS) { const m = melody(s); for (let t = 0; t < secsOf(s); t += 0.37) for (let h = 0; h <= 1; h += 0.1) { const v = voice(s, m, t, h); if (v.hit >= 0) expect(v.n).toBe(m[v.hit]!.n); else expect(chordAt(s, t).map((n) => n % 12)).toContain(v.n % 12); } } });
  it('pays everyone', () => { expect(thanksFor(0, false)).toEqual({ coins: 7, stars: 0 }); expect(thanksFor(1, true).coins).toBeLessThanOrEqual(20); });
});
