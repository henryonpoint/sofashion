import { describe, expect, it } from 'vitest';
import { fresh, openSave } from '../src/game/save';
import { DOTS, FIRST, KINDS, MOST, read, ROCKS, write, type Dot } from '../src/world/asia/garden/pattern';

describe('her gravel garden', () => {
  it('keeps a pattern, close to how she drew it', () => {
    const back = read(write(FIRST)); expect(back.lines.length).toBe(FIRST.lines.length); expect(back.rocks.length).toBe(FIRST.rocks.length);
    back.rocks.forEach((r, i) => { const f = FIRST.rocks[i]!; expect(Math.abs(r.x - f.x)).toBeLessThan(0.02); expect(Math.abs(r.y - f.y)).toBeLessThan(0.02); expect(r.k).toBe(f.k); });
    expect(write(back)).toBe(write(read(write(back))));
  });
  it('stays small, whatever she draws', () => {
    const line = (k: number): Dot[] => Array.from({ length: 400 }, (_, i) => [0.5 + Math.sin(i * 0.3 + k) * 0.5, i / 400]); const s = { lines: Array.from({ length: 80 }, (_, k) => line(k)), rocks: Array.from({ length: 20 }, (_, i) => ({ x: i / 20, y: 0.5, k: i % KINDS })) };
    const t = write(s); expect(t.length).toBeLessThanOrEqual(1200); const b = read(t); expect(b.lines.length).toBeLessThanOrEqual(MOST); expect(b.rocks.length).toBeLessThanOrEqual(ROCKS); for (const l of b.lines) expect(l.length).toBeLessThanOrEqual(DOTS);
    expect(openSave(JSON.stringify({ ...fresh(), sand: t })).sand).toBe(t);
  });
  it('opens old saves and odd ones', () => {
    const old: Record<string, unknown> = { ...fresh() }; delete old.sand; expect(openSave(JSON.stringify(old)).sand).toBe('');
    for (const v of [5, null, [], {}, 'x'.repeat(5000)]) expect(openSave(JSON.stringify({ ...fresh(), sand: v })).sand).toBe('');
    for (const v of [undefined, 7, '', '???', ',,,,', 'A.B.C,zzz', '.,.']) { const s = read(v); for (const r of s.rocks) { expect(r.k).toBeLessThan(KINDS); expect(Number.isFinite(r.x + r.y)).toBe(true); } for (const l of s.lines) for (const [x, y] of l) expect(Number.isFinite(x + y)).toBe(true); }
  });
});
