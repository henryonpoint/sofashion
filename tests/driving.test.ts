import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CARS, fitCars, MAX_CARS, lookOf, nextCar, plateText, renamedCars, unnamed, type Car } from '../src/game/cars';
import { drive, follow, VERGE, type CarState } from '../src/game/driving';
import { lengthOf, Roads, type RoadMapDef } from '../src/game/roads';
import type { PlaceDef } from '../src/game/types';

describe('cars', () => {
  it('has different ones, each priced and seated', () => { expect(new Set(CARS.map((c) => c.id)).size).toBe(CARS.length); for (const c of CARS) { expect(c.seats).toBeGreaterThan(1); expect(c.price).toBeGreaterThan(0); } });
  it('mends a broken save', () => { const l = fitCars([{ id: 'car:1', model: 'mini', look: { a: 'red', plate: 'hey you!!', wheel: 'x' } }, { id: 'car:1', model: 'mini' }, { id: 'car:2', model: 'spaceship' }, 7]); expect(l.length).toBe(1); expect(l[0]!.look.a).toBe(lookOf('mini').a); expect(l[0]!.look.plate).toBe('HEY YOU'); expect(nextCar(l)).toBe('car:2'); });
  it('opens a save with every model and more, up to the limit', () => { const many = Array.from({ length: MAX_CARS + 3 }, (_, i) => ({ id: `car:${i + 1}`, model: CARS[i % CARS.length]!.id })); const l = fitCars(many); expect(l).toHaveLength(MAX_CARS); expect(MAX_CARS).toBeGreaterThanOrEqual(CARS.length); expect(new Set(l.map((c) => c.model)).size).toBe(CARS.length); });
  it('goes from small to grand', () => { const p = CARS.map((c) => c.price); expect(p).toEqual([...p].sort((x, y) => x - y)); expect(p[0]).toBeGreaterThanOrEqual(40); expect(p.at(-1)).toBeLessThanOrEqual(750); });
  it('keeps what she typed on the device', () => { const c: Car = { id: 'car:1', model: 'mini', name: 'Peach', look: { ...lookOf('mini'), plate: plateText('peachy') } }; const out = unnamed(c); expect(JSON.stringify(out)).not.toMatch(/peach/i); expect(renamedCars([out], [c])[0]).toEqual(c); });
});
describe.each(['home', 'france', 'italy'])('the roads of %s', (id) => {
  const map = JSON.parse(readFileSync(`src/data/roads/${id}.json`, 'utf8')) as RoadMapDef; const roads = new Roads(map);
  it('stops at real places, on the road', () => { for (const s of map.stops) { const n = roads.near(...s.at); expect(n.d, s.id).toBeLessThan(n.w + VERGE); if (s.to) { const [p, door] = s.to.split('.') as [string, string?]; const d = JSON.parse(readFileSync(`src/data/places/${p}.json`, 'utf8')) as PlaceDef; if (door) expect(d.arrive[door], s.to).toBeTruthy(); } else expect(s.act, s.id).toBeTruthy(); } });
  it('has level ground at stops and pull-in spots', () => { if (map.id !== 'home') return; const flat = (at: readonly [number, number], r: number): void => { for (let a = 0; a < 16; a++) for (const k of [0, 0.5, 1]) expect(Math.abs(roads.height(at[0] + Math.cos(a / 16 * 6.2832) * r * k, at[1] + Math.sin(a / 16 * 6.2832) * r * k)), String(at)).toBeLessThan(0.05); }; for (const y of map.yards!) if (y.r !== 9) flat(y.at, y.r); /* the lookout, r 9, is on its hill */ for (const s of map.stops) flat(s.at, 9.5); });
  it('drives from every stop to every other by itself', () => {
    const def = { top: 17, zip: 1, turn: 1 }; for (const a of map.stops) for (const b of map.stops) if (a !== b) {
      const line = roads.way(a.at, b.at); expect(line.length, `${a.id} to ${b.id}`).toBeGreaterThan(3); const c: CarState = { x: a.at[0], z: a.at[1], a: a.face * Math.PI / 180, v: 0, steer: 0 }; let at = 0; let left = 1e9; let t = 0; let worst = 0;
      while (left > 2.5 && t < 200) { const f = follow(c, line, at, def.top); at = f.at; left = f.left; drive(c, f.wish, 1 / 30, def, roads); t += 1 / 30; const n = roads.near(c.x, c.z); worst = Math.max(worst, n.d - n.w); }
      expect(left, `${a.id} to ${b.id}`).toBeLessThan(2.6); expect(worst, `${a.id} to ${b.id} stays on the road`).toBeLessThan(VERGE + 1); expect(t).toBeLessThan(lengthOf(line) / 5 + 25);
    }
  }, 60000);
  it('never lets her get lost or stuck', () => { const c: CarState = { x: map.stops[0]!.at[0], z: map.stops[0]!.at[1], a: 0, v: 0, steer: 0 }; let r = 7; for (let i = 0; i < 9000; i++) { r = (r * 16807) % 2147483647; drive(c, { gas: 1, turn: Math.sin(i / 90 + r % 3) }, 1 / 30, { top: 21, zip: 1.4, turn: 1 }, roads); const n = roads.near(c.x, c.z); expect(n.d < n.w + VERGE + 1.5 || map.yards!.some((y) => Math.hypot(c.x - y.at[0], c.z - y.at[1]) < y.r + 0.1)).toBe(true); expect(Number.isFinite(c.x + c.z + c.a)).toBe(true); } });
});
