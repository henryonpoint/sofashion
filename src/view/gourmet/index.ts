import * as THREE from 'three';
import { DUSTS, FORM, luck, rest, topAt, type Bit, type Creation } from '../../game/menu';
import { FOOD } from './food';
import { gourmet, gourmetClear, gourmetShade } from './mat';
import { Mold, step, TAU } from './mold';
import { floorOf, layPlate } from './plates';
import { pour } from './sauce';

export type Dish = Pick<Creation, 'plate' | 'bits' | 'lines'>;
export interface CreationOptions { /** For a guest's table across the room: about a fifth of the triangles. */ far?: boolean; /** Without its plate, for when that is already there. */ bare?: boolean }
/** A number for each thing on the plate, so no two flowers are alike and a dish always looks the same. */
export const seedOf = (b: Bit): number => luck(b.x * 1.7 + b.t, b.z * 0.9 + 4);

/** Flowers, pearls and gems of one dish have colors that go together. */
export const toneOf = (d: Pick<Dish, 'plate' | 'bits'>): number => { const t = d.plate + (d.bits.find((b) => (FORM[b.k]?.[1] ?? 0) > 13)?.k ?? ''); let n = 0; for (const c of t) n += c.charCodeAt(0); return luck(n, 3); };
/** One of the small things that fall from her fingers. */
function dust(m: Mold, d: Dish, b: Bit, y: readonly number[], i: number): void {
  const s = seedOf(b); const n = b.k === 'd-petal' ? 9 : b.k === 'd-seed' ? 20 : 34; for (let j = 0; j < n; j++) {
    const a = luck(j, s) * TAU; const r = Math.sqrt(luck(j + 50, s)) * 24; const x = b.x + Math.sin(a) * r; const z = b.z + Math.cos(a) * r; const h = floorOf(d.plate, x, z) + topAt(d.bits, y, x, z, 0, i) + 0.35; const k = 0.5 + luck(j + 70, s) * 0.75;
    m.at(x, h, z, j * 67, () => { if (b.k === 'd-petal') m.surf(3, 4, (u, v) => { const q = (v * 2 - 1) * Math.sin(Math.PI * Math.min(0.96, u * 0.9 + 0.08)); return [q * 2, 0.5 + q * q * 0.9 + u * u, u * 5.4]; }, ['#ff9ab8', '#ffd04a', '#c79bf0'][j % 3]!, 'leaf'); else if (b.k === 'd-seed') m.surf(3, 5, (u, v) => { const p = u * Math.PI; const q = v * TAU; return [Math.sin(p) * Math.sin(q) * 0.8, 0.5 + Math.cos(p) * 0.55, Math.sin(p) * Math.cos(q) * 1.35]; }, j % 3 ? '#fdf0cf' : '#2a2228', 'moist', true); else m.surf(1, 4, (u, v) => { const q = v * TAU; return [Math.sin(q) * u * k, 0.25 * Math.sin(q * 2), Math.cos(q) * u * k]; }, b.k === 'd-gold' ? '#ffd673' : '#ffffff', b.k === 'd-gold' ? 'gold' : 'cream', true); }, (luck(j + 20, s) - 0.5) * 60, (luck(j + 30, s) - 0.5) * 60);
  }
}
/** One thing by itself, for her hand or a picture. Free it with `freeCreation`. */
export function buildBit(k: string, s = 0.5, fine = 1, tone = 0.3): THREE.Group { const m = new Mold(fine); const c = new Mold(fine); FOOD[k]?.(m, s, c, tone); if (!FOOD[k] && DUSTS.some((d) => d.id === k)) dust(m, { plate: '', bits: [], lines: [] }, { k, x: 0, z: 0, t: 0 }, [], 0); return pack(m, c, null); }
function pack(m: Mold, c: Mold, shade: Mold | null): THREE.Group { const g = new THREE.Group(); const add = (o: Mold, mat: THREE.Material, n: number): void => { if (o.empty) return; const q = new THREE.Mesh(o.build(), mat); q.renderOrder = n; g.add(q); }; add(m, gourmet, 0); if (shade) add(shade, gourmetShade, 1); add(c, gourmetClear, 2); return g; }
/** Her dish on its plate, 0.28 m across, standing on y = 0, with its best side to +z. Three draws at most; use `freeCreation` when it goes. */
export function buildCreation(d: Dish, o: CreationOptions = {}): THREE.Group {
  const fine = o.far ? 0.42 : 1; const m = new Mold(fine); const c = new Mold(fine); const shade = new Mold(1); if (!o.bare) layPlate(m, d.plate); const y = rest(d.bits); const cuts: [number, number][] = []; const tone = toneOf(d);
  for (const l of d.lines) pour(m, d.plate, l, d.bits, y); const from = m.size;
  d.bits.forEach((b, i) => { const [r = 8, h = 0] = FORM[b.k] ?? []; if (o.far && y[i]! > 0 && r < 7) return; const f = floorOf(d.plate, b.x, b.z); if (!h) dust(m, d, b, y, i); else { const tilt = y[i]! > 1 ? (luck(i, b.x) - 0.5) * 10 : 0; m.at(b.x, f + y[i]!, b.z, b.t, () => c.at(b.x, f + y[i]!, b.z, b.t, () => FOOD[b.k]?.(m, seedOf(b), c, tone)), tilt, tilt * 0.6);
    // Shadows fall towards her: the window is behind the plate.
    if (y[i]! < 9) { const R = r * 1.22 + Math.min(9, h * 0.16); const px = b.x + h * 0.12; const pz = b.z + h * 0.16; shade.surf(3, 14, (u, v) => { const a = v * TAU; const q = [0, 0.55, 0.8, 1][Math.round(u * 3)]!; const x = px + Math.sin(a) * R * q; const z = pz + Math.cos(a) * R * q; return [x, floorOf(d.plate, x, z) + y[i]! + 0.12, z]; }, '#000000', 'crumb', true); } }
    cuts.push([m.size, c.size]); });
  const g = pack(m, c, shade.empty ? null : shade); const s = g.children.find((q) => (q as THREE.Mesh).material === gourmetShade) as THREE.Mesh | undefined; if (s) { const col = s.geometry.getAttribute('color'); for (let i = 0; i < col.count; i++) col.setW(i, [0.62, 0.50, 0.24, 0][Math.floor((i % 56) / 14)]!); }
  g.userData.eat = { from, cuts }; return g;
}
/** How much has been eaten, 0 to 1. The last things that were put on go first; plate and sauce stay. */
export function eat(g: THREE.Object3D, k: number): void {
  const e = g.userData.eat as { from: number; cuts: [number, number][] } | undefined; if (!e) return; const n = Math.round((1 - Math.max(0, Math.min(1, k))) * e.cuts.length); for (const o of g.children) { const m = o as THREE.Mesh; if (m.material === gourmet) m.geometry.setDrawRange(0, n ? e.cuts[n - 1]![0] : e.from); else if (m.material === gourmetClear) m.geometry.setDrawRange(0, n ? e.cuts[n - 1]![1] : 0); else m.geometry.setDrawRange(0, n === e.cuts.length ? Infinity : Math.floor(m.geometry.index!.count * n / e.cuts.length / 210) * 210); }
}
export function freeCreation(g: THREE.Object3D): void { g.traverse((o) => { if (o instanceof THREE.Mesh) o.geometry.dispose(); }); g.removeFromParent(); }
export { FOOD, Mold, step };
