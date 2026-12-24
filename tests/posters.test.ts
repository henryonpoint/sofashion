import { readFileSync, statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { shelfOf } from '../src/game/catalog';
import { buildParts } from '../src/view/shapes';
import { hangPart, printOn } from '../src/view/posters';
import { items, json, looks, sets } from './data';

const sheet = json<{ w: number; h: number; at: Record<string, number[]> }>('src/data/posters.json'); const list = items.filter((d) => d.hung);

describe('posters', () => {
  it('has a picture for every poster, and a poster for every picture', () => { expect(list.map((d) => d.id).sort()).toEqual(Object.keys(sheet.at).sort()); expect(list.length).toBeGreaterThanOrEqual(30); });
  it('keeps every picture on the sheet, apart from the others, and in the shape of its poster', () => {
    const all = Object.entries(sheet.at) as [string, [number, number, number, number]][];
    for (const [id, [x, y, w, h]] of all) {
      expect(x >= 0 && y >= 0 && x + w <= sheet.w && y + h <= sheet.h, id).toBe(true); const d = list.find((q) => q.id === id)!; expect(Math.abs(w / h - d.size[0] / d.size[1]), id).toBeLessThan(0.03);
      for (const [other, [a, b, c, e]] of all) if (other !== id) expect(x + w <= a || a + c <= x || y + h <= b || b + e <= y, `${id} over ${other}`).toBe(true);
    }
  });
  it('is one small file that phones can hold', () => {
    const b = readFileSync('public/posters.webp'); expect(b.toString('latin1', 8, 12)).toBe('WEBP'); expect(statSync('public/posters.webp').size).toBeLessThan(900_000); expect(Math.max(sheet.w, sheet.h)).toBeLessThanOrEqual(4096);
  });
  it('hangs in the wall shelf under its own name, about half of them free', () => {
    for (const d of list) { expect(shelfOf(d), d.id).toEqual(['wall', 'poster']); if (d.price) expect(d.price >= 10 && d.price <= 40, d.id).toBe(true); }
    const free = list.filter((d) => !d.price).length / list.length; expect(free).toBeGreaterThan(0.4); expect(free).toBeLessThan(0.6);
  });
  it('comes in frames, with tape and with clips, always flat against the wall and with the whole picture', () => {
    for (const d of list) {
      const cols = sets[d.cols]!; expect(d.hung!.length, d.id).toBe(cols.length); for (const how of ['frame', 'tape', 'clip'] as const) expect(d.hung, d.id).toContain(how);
      const [x, y, w, h] = sheet.at[d.id] as [number, number, number, number];
      for (const how of ['frame', 'tape', 'clip'] as const) {
        const col = d.hung!.indexOf(how); const g = printOn(d, buildParts(hangPart(d, col), cols[col]!, true)); expect([...g.keys()].sort(), `${d.id} ${how}`).toEqual(['', 'art'].map((k) => [...g.keys()].find((q) => (k === 'art') === (q === 'art'))!).sort());
        const art = g.get('art')!; const uv = art.attributes.uv!.array; let u0 = 9, u1 = -9, v0 = 9, v1 = -9; for (let i = 0; i < uv.length; i += 2) { u0 = Math.min(u0, uv[i]!); u1 = Math.max(u1, uv[i]!); v0 = Math.min(v0, uv[i + 1]!); v1 = Math.max(v1, uv[i + 1]!); }
        expect(u0 * sheet.w).toBeCloseTo(x, 1); expect(u1 * sheet.w).toBeCloseTo(x + w, 1); expect((1 - v1) * sheet.h).toBeCloseTo(y, 1); expect((1 - v0) * sheet.h).toBeCloseTo(y + h, 1);
        for (const q of g.values()) { q.computeBoundingBox(); expect(q.boundingBox!.min.z, d.id).toBeGreaterThanOrEqual(-0.001); expect(q.boundingBox!.max.z, d.id).toBeLessThan(0.035); }
      }
    }
  });
  it('leaves other things as they were', () => { for (const d of items) if (!d.hung) expect(hangPart(d, 3)).toBe(d.parts); });
  it('is up in the dorm and in some ready-made looks', () => {
    const dorm = json<{ start: { items: { item: string }[] } }>('src/data/rooms/dorm.json'); expect(dorm.start.items.filter((i) => i.item.startsWith('poster-')).length).toBe(2);
    expect(Object.values(looks).filter((l) => JSON.stringify(l).includes('"poster-')).length).toBeGreaterThanOrEqual(3);
  });
});
