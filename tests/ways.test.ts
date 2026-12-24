import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { doorSign, walksIn, type PlaceDef } from '../src/game/types';
import { arrival, front, WAYS, wayTaps } from '../src/game/ways';
import { Grid } from '../src/game/grid';

const place = (id: string): PlaceDef => JSON.parse(readFileSync(`src/data/places/${id}.json`, 'utf8')) as PlaceDef;
describe('from one place to the next', () => {
  for (const [id, ways] of Object.entries(WAYS)) it(`${id} leads on and back again`, () => {
    const d = place(id); const taps = wayTaps(d); const g = new Grid(d.area[0], d.area[1], d.area[2], front(d)); for (const q of d.props) if (Array.isArray(q.block) && q.at) g.block(q.at[0], q.at[q.at.length - 1]!, q.block[0]!, q.block[1]!);
    for (const [i, w] of ways.entries()) {
      const [to, door] = w.to.split('.') as [string, string]; const there = arrival(place(to), door)!; expect(there, w.to).toBeTruthy(); expect(WAYS[to]!.find((x) => x.side === door)!.to).toBe(`${id}.${w.side}`);
      const t = taps[i]!; expect(doorSign(t)).toBe(w.name); expect(walksIn(t, t.stand!, t.stand![0], t.stand![1], w.side === 'west' ? -1 : 1, 0)).toBe(true); expect(walksIn(t, t.stand!, t.stand![0], t.stand![1], w.side === 'west' ? 1 : -1, 0)).toBe(false);
      const a = arrival(d, w.side)!; expect(g.free(...a.at), `${id}.${w.side}`).toBe(true); expect(g.free(...t.stand!), `${id} ${w.side} end`).toBe(true); expect(Math.hypot(a.at[0] - t.stand![0], a.at[1] - t.stand![1])).toBeGreaterThan(0.9);
    }
  });
});
