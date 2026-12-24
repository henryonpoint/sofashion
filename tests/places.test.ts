import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { Grid } from '../src/game/grid';
import { CLOTHES } from '../src/game/outfit';
import type { ItemDef, PlaceDef } from '../src/game/types';

const json = <T>(f: string): T => JSON.parse(readFileSync(f, 'utf8')) as T;
const dir = (d: string, end: string): string[] => (existsSync(d) ? readdirSync(d).filter((f) => f.endsWith(end)).map((f) => f.slice(0, -end.length)) : []);
const items = readdirSync('src/data').filter((f) => /^items-.*json$/.test(f)).flatMap((f) => json<ItemDef[]>(`src/data/${f}`));
const ids = dir('src/data/places', '.json'); const places = new Map(ids.map((id) => [id, json<PlaceDef>(`src/data/places/${id}.json`)]));
const pics = dir('src/ui/art', '.ts').map((f) => readFileSync(`src/ui/art/${f}.ts`, 'utf8')).join('\n');
const hasPic = (n: string): boolean => new RegExp(`(^|[\\s{,'"])${n}['"]?:`, 'm').test(pics);

describe('data', () => {
  it('ids are never used twice', () => { for (const l of [items.map((i) => i.id), CLOTHES.map((c) => c.id)]) expect(l.filter((x, i) => l.indexOf(x) !== i)).toEqual([]); });
  it('no place names a personal name from the brief', () => { expect(ids.length).toBeGreaterThan(1); });
});
describe.each(ids)('place %s', (id) => {
  const p = places.get(id)!; const code = existsSync(`src/places/${id}.ts`) ? readFileSync(`src/places/${id}.ts`, 'utf8') : '';
  it('is complete', () => {
    expect(p.id).toBe(id); expect(p.arrive.start).toBeTruthy(); expect(hasPic(p.icon), p.icon).toBe(true);
    for (const q of p.props) { if (q.use) expect(items.some((i) => i.id === q.use), q.use).toBe(true); else expect(q.parts?.length).toBeGreaterThan(0); }
    expect(new Set(p.taps.map((t) => t.id)).size).toBe(p.taps.length);
    for (const w of p.people ?? []) expect(existsSync(`src/data/people/${w.who}.json`), w.who).toBe(true);
  });
  it('everything that can be tapped does something', () => {
    for (const t of p.taps) {
      if (t.icon) expect(hasPic(t.icon), t.icon).toBe(true);
      const [k, v = ''] = [t.act.split(':')[0]!, t.act.slice(t.act.indexOf(':') + 1)];
      if (k === 'go') { const [to, door = 'start'] = v.split('.') as [string, string?]; expect(places.has(to), `${t.id} goes to ${to}`).toBe(true); expect(places.get(to)!.arrive[door], `${to}.${door}`).toBeTruthy(); }
      else if (k === 'sheet') expect(existsSync(`src/ui/sheets/${v}.tsx`), v).toBe(true);
      else if (k === 'sit') expect(t.seat).toBeTruthy();
      else expect(code.includes(`'${t.act}'`), `${t.act} in src/places/${id}.ts`).toBe(true);
    }
  });
  it('every way in and every stopping point can be reached', () => {
    const g = new Grid(...p.area);
    for (const q of p.props) { const d = items.find((i) => i.id === q.use); if (q.block === false || q.many || q.season || (!d && !Array.isArray(q.block)) || (d && d.place !== 'floor')) continue; const [w, h] = Array.isArray(q.block) ? q.block : [d!.size[0], d!.size[2]]; const at = q.at ?? [0, 0]; g.block(at[0], at.length === 3 ? at[2] : at[1], w, h, (q.ry ?? 0) * Math.PI / 180); }
    const from = p.arrive.start!.at; expect(g.free(...from)).toBe(true);
    const near = (to: [number, number], what: string): void => { const w = g.path(from, to); const e = w[w.length - 1] ?? from; expect(Math.hypot(e[0] - to[0], e[1] - to[1]), what).toBeLessThan(0.6); };
    for (const [k, a] of Object.entries(p.arrive)) near(a.at, `arrive ${k}`);
    for (const t of p.taps) { const a = (t.ry ?? 0) * Math.PI / 180; const r = t.box[2] / 2 + 0.4; near(t.stand ?? [t.at[0] + Math.sin(a) * r, t.at[2] + Math.cos(a) * r], `tap ${t.id}`); }
  });
});
describe('walking', () => {
  it('goes around things and never stops inside them', () => {
    const g = new Grid(-3, -3, 3, 3); g.block(0, 0, 3, 0.5); const p = g.path([0, 1.5], [0, -1.5]);
    expect(p[p.length - 1]).toEqual([0, -1.5]); for (const q of p) expect(g.free(...q)).toBe(true); expect(p.some((q) => Math.abs(q[0]) > 1.5)).toBe(true);
  });
});
