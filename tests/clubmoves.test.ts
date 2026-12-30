import { describe, expect, it } from 'vitest';
import { figure, gesture, move, MOVES } from '../src/world/club/moves';
import { reset } from '../src/view/poses';

describe('dancing at the club', () => {
  it('has plenty of moves, each with its own name and picture', () => { expect(MOVES.length).toBeGreaterThanOrEqual(12); expect(new Set(MOVES.map((m) => m.id)).size).toBe(MOVES.length); expect(new Set(MOVES.map((m) => figure(m, '#fff', '#000', '#321'))).size).toBe(MOVES.length); });
  it.each(MOVES)('$id flows: no numbers missing, no jumps, feet above the floor, hands within reach', (m) => {
    let was: number[] | null = null; const step = 0.04;
    for (let b = 0; b <= m.len * 2; b += step) {
      const f = reset(); m.pose(f, b); const l = [...f.hip, ...Object.values(f.r).flat(), ...f.leg.flatMap((q) => [...q.p, ...q.r]), ...f.arm.flatMap((a) => [...a.h])] as number[]; for (const x of l) expect(Number.isFinite(x), `${m.id} at ${b}`).toBe(true);
      for (const q of f.leg) expect(q.p[1]!, `${m.id} at ${b}`).toBeGreaterThan(-0.012); for (const a of f.arm) expect(Math.hypot(a.h[0]! - 0.13, a.h[1]! - 0.9, a.h[2]!), `${m.id} hand at ${b}`).toBeLessThan(0.62);
      // A full turn is allowed to begin again; everything else goes on from where it was. 0.04 beats are 20 ms.
      if (was) l.forEach((x, i) => expect(Math.abs(x - was![i]!), `${m.id} at ${b.toFixed(2)}, value ${i}`).toBeLessThan(0.42)); was = l;
    }
    reset();
  });
  it('understands the way her finger goes', () => { expect(gesture(0, -80, 0)).toBe('jump'); expect(gesture(80, 5, 0.2)).toBe('glide'); expect(gesture(4, 3, 6)).toBe('spin'); expect(gesture(5, 5, 0)).toBeNull(); for (const id of ['jump', 'glide', 'spin', 'roll']) expect(move.has(id)).toBe(true); });
});
