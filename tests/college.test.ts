import { describe, expect, it } from 'vitest';
import { MAJORS } from '../src/game/campus';
import { CLASS_IDS, CLASSES, CLASS_NAME, diplomaFor, fitWorks, ROOM_OF } from '../src/game/works';
import { incoming, outgoing } from '../src/game/cloud';
import { pictureOf, slotOf, workItem } from '../src/game/painting';
import { fresh, openSave } from '../src/game/save';
import { SUN } from '../src/world/college/sun';
import { outline, pieces, sewn } from '../src/world/trim';
import { items } from './data';
import colors from '../src/data/colors-college.json';

describe('college life', () => {
  it('has two classes for every major, next to each other as they hang in the hall', () => { MAJORS.forEach((m, i) => { for (const id of CLASS_IDS.slice(i * 2, i * 2 + 2)) expect(CLASSES[id], id).toBe(m); }); for (const id of CLASS_IDS) { expect(ROOM_OF[id]).toBeTruthy(); expect(CLASS_NAME[id].split(' ').length).toBeLessThan(4); } });
  it('has a diploma for every major and one for all', () => { expect(colors['college-major']).toHaveLength(MAJORS.length + 1); });
  it('keeps only real pictures', () => { const pic = 'data:image/jpeg;base64,AAAA'; expect(fitWorks({ clay: pic, nothing: pic, dye: 'http://x.y/z' })).toEqual({ clay: pic }); expect(fitWorks(null)).toEqual({}); });
  it('takes her work home in a frame that keeps its picture', () => {
    const pic = 'data:image/jpeg;base64,AAAA'; const all = new Set(items.map((d) => d.id)); CLASS_IDS.forEach((id, i) => { expect(all.has(workItem(id)), id).toBe(true); expect(slotOf(workItem(id))).toBe(6 + i); }); expect(slotOf('own-work-nothing')).toBe(-1);
    const s = openSave(JSON.stringify({ ...fresh(), works: {}, framed: { clay: pic, dye: 'x' } })); expect(s.framed).toEqual({ clay: pic }); expect(pictureOf(s, slotOf(workItem('clay')))).toBe(pic); expect(pictureOf(s, slotOf(workItem('dye')))).toBe(''); expect(openSave(JSON.stringify({ v: 1, coins: 5 })).framed).toEqual({});
    expect(openSave(incoming(outgoing(s, 2), s)).framed).toEqual({ clay: pic });
  });
  it('has another kind of diploma for the second and the third degree', () => { const l = [0, 1, 2].map(diplomaFor); expect(new Set(l).size).toBe(3); for (const id of l) expect(items.some((d) => d.id === id), id).toBe(true); expect(diplomaFor(3)).toBe(l[0]); });
  it('lets the sun reach every bed of the cat', () => {
    const inside = (l: number[][], x: number, z: number): boolean => { let on = false; l.forEach(([a, b], i) => { const [e, f] = l[(i + l.length - 1) % l.length]!; if (b! > z !== f! > z && x < (e! - a!) * (z - b!) / (f! - b!) + a!) on = !on; }); return on; };
    const wide = (win: number, shape: 'round' | 'arch' | 'wide', bed: [number, number]): number => { let n = 0; for (let q = 6; q <= 94; q++) { const d = SUN.from(q / 100); if (inside(SUN.shape(shape).map(([a, b]) => { const t = (b + SUN.mid) / d.y; return [a + win - d.x * t, -SUN.d / 2 - d.z * t]; }), ...bed)) n++; } return n; };
    expect(wide(SUN.back[0], 'arch', SUN.beds[0]!)).toBeGreaterThan(8); for (const s of ['round', 'arch', 'wide'] as const) { expect(wide(SUN.back[1], s, SUN.beds[1]!), s).toBeGreaterThan(8); for (const w of SUN.back) expect(wide(w, s, SUN.beds[2]!), s).toBeGreaterThan(8); }
  });
  it('makes a letter simple without bending it', () => {
    // a bar with many points along it, on the chest
    const pos: number[] = []; const ix: number[] = []; const N = 20; for (let i = 0; i <= N; i++) for (const [y, z] of [[0, 0], [0.01, 0], [0.01, 0.005], [0, 0.005]] as const) pos.push(i / N * 0.08 - 0.04, 0.8 + y, 0.13 + z); for (let i = 0; i < N; i++) for (let k = 0; k < 4; k++) { const a = i * 4 + k; const b = i * 4 + (k + 1) % 4; ix.push(a, a + 4, b, b, a + 4, b + 4); }
    const [p, ...more] = pieces(pos, ix); expect(more).toHaveLength(0); expect(sewn(p!, pos)).toBe(true); const l = outline(pos, p!, 0.001); expect(l.length).toBeGreaterThan(5); expect(l.length).toBeLessThan(ix.length / 6); const xs = l.map((i) => pos[i * 3]!); expect(Math.min(...xs)).toBeCloseTo(-0.04); expect(Math.max(...xs)).toBeCloseTo(0.04);
  });
});
