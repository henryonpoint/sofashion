import { describe, expect, it } from 'vitest';
import { breath, Glow, GLIDE } from '../src/game/clublight';

/** How often it gets clearly brighter in the worst second, and the biggest change within a quarter of a second. */
function watch(want: (t: number) => number, fps = 60, secs = 40, calm = false): { flashes: number; jump: number } {
  const g = new Glow(0); const v: number[] = []; for (let i = 0; i < secs * fps; i++) v.push(g.step(want(i / fps), 1 / fps, calm));
  const rises: number[] = []; let low = v[0]!; let high = v[0]!; let up = false; v.forEach((x, i) => { if (up) { high = Math.max(high, x); if (x < high - 0.1) { up = false; low = x; } } else { low = Math.min(low, x); if (x > low + 0.1) { up = true; high = x; rises.push(i / fps); } } });
  let flashes = 0; for (const r of rises) flashes = Math.max(flashes, rises.filter((q) => q >= r && q < r + 1).length); let jump = 0; for (let i = 0; i + fps / 4 < v.length; i++) jump = Math.max(jump, Math.abs(v[i + fps / 4]! - v[i]!)); return { flashes, jump };
}
describe('the lights of the club', () => {
  const wild: [string, (t: number) => number][] = [['a strobe', (t) => (Math.floor(t * 24) % 2)], ['every beat', (t) => (t * 2.07 % 1 < 0.3 ? 1 : 0)], ['noise', (t) => Math.abs(Math.sin(t * 9301.7) * 43758.5) % 1], ['three a second', (t) => 0.5 + 0.5 * Math.sin(t * 18.8)], ['one jump', (t) => (t > 3 ? 1 : 0)]];
  it.each(wild)('never flash, whatever is asked: %s', (_, f) => { for (const fps of [20, 60, 120]) { const r = watch(f, fps); expect(r.flashes).toBeLessThanOrEqual(2); expect(r.jump).toBeLessThanOrEqual(0.25 / GLIDE + 0.01); } });
  it('still get where they are asked to go', () => { const g = new Glow(0); for (let i = 0; i < 180; i++) g.step(1, 1 / 60); expect(g.now).toBeGreaterThan(0.95); for (let i = 0; i < 180; i++) g.step(0, 1 / 60); expect(g.now).toBeLessThan(0.05); });
  it('hardly move for somebody who asked for calm', () => { expect(watch(wild[1]![1], 60, 40, true).jump).toBeLessThan(0.12); });
  it('breathe about once a second at most', () => { let n = 0; let was = breath(0); let up = false; const per = 128 / 60 / 60; for (let i = 1; i <= 3600; i++) { const v = breath(i * per); if (v > was && !up) n++; up = v > was; was = v; } expect(n / 60).toBeLessThan(1.2); });
});
