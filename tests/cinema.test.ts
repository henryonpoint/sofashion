import { describe, expect, it } from 'vitest';
import { cost, DRINKS, FLAVORS, heap, munch, SHOWS, thanks, upNext } from '../src/game/cinema';
import { FILMS } from '../src/films';
import { drawFilm, total } from '../src/films/kit';

describe('the movies', () => {
  it('always has something free, and nothing dear', () => { expect(cost(0, null)).toBe(0); expect(cost(0, 0)).toBe(0); for (let f = 0; f < FLAVORS.length; f++) for (let d = 0; d < DRINKS.length; d++) expect(cost(f, d)).toBeLessThanOrEqual(20); });
  it('shows what she has not seen yet, then starts again', () => { const seen = new Set<string>(); let last: (typeof SHOWS)[number]['id'] | null = null; for (let i = 0; i < SHOWS.length; i++) { last = upNext((id) => seen.has(id), last); expect(seen.has(last)).toBe(false); seen.add(last); } expect(upNext(() => true, last)).toBe(SHOWS[0]!.id); });
  it('has a film for every poster, between 40 and 76 seconds long, with scenes that add up', () => { for (const s of SHOWS) { const f = FILMS[s.id]!; expect(f.id).toBe(s.id); expect(f.secs).toBeGreaterThan(40); expect(f.secs).toBeLessThan(76); expect(total(f.shots)).toBeCloseTo(f.secs); for (const [t] of f.feels) expect(t).toBeLessThan(f.secs); } expect(typeof drawFilm).toBe('function'); });
  it('gives more the first time', () => { expect(thanks(true).coins).toBeGreaterThan(thanks(false).coins); expect(thanks(true).stars).toBe(1); });
  it('never runs below an empty bucket', () => { let s = { flavor: 0, drink: null, left: 0.1 }; s = munch(munch(munch(s))) as typeof s; expect(s.left).toBe(0); });
  it('piles kernels up inside the bucket', () => { let top = 0; for (let i = 0; i < 150; i++) { const [x, y, z] = heap(i); expect(Math.hypot(x, z)).toBeLessThan(0.17); expect(y).toBeGreaterThanOrEqual(top - 0.001); top = y; } expect(top).toBeGreaterThan(0.2); expect(top).toBeLessThan(0.36); });
});
