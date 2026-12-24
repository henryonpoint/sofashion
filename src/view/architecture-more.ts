import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Part, RoomDef } from '../game/types';
import { wallTop } from '../game/placement';
import { paint } from './material';

/** More bones for homes: a bay window with a seat, a pointed roof, and a courtyard wall with arches. */

/** How far back the window at `x` stands. */
export const deepOf = (r: RoomDef, x: number): number => (r.arch?.bay && x === r.window.x ? r.arch.bay.deep : 0);
const SEAT = 0.42; const SLANT = 0.7;
const topOf = (r: RoomDef): number => r.window.y + r.window.h / 2 + 0.2;
const half = (r: RoomDef): number => r.window.w / 2 + 0.12;
/** The opening of the bay in the back wall. */
export function cutBay(r: RoomDef): THREE.Path { const s = new THREE.Path(); const X = half(r) + r.arch!.bay!.deep * SLANT; const x = r.window.x; s.moveTo(x - X, 0.002); s.lineTo(x + X, 0.002); s.lineTo(x + X, topOf(r)); s.lineTo(x - X, topOf(r)); s.lineTo(x - X, 0.002); return s; }
/** The two windows on the slanting sides. */
export function bayFaces(r: RoomDef): { x: number; y: number; z: number; w: number; h: number; turn: number }[] {
  const b = r.open ? undefined : r.arch?.bay; if (!b) return []; const long = b.deep * Math.hypot(1, SLANT); const a = Math.atan2(1, SLANT);
  return [-1, 1].map((k) => ({ x: r.window.x + k * (half(r) + b.deep * SLANT / 2), y: r.window.y, z: -r.d / 2 - b.deep / 2, w: long - 0.36, h: r.window.h, turn: -k * a }));
}
/** The woodwork of the bay, and the seat in it. */
export function bayParts(r: RoomDef): Part[] {
  const b = r.arch?.bay; if (!b) return []; const B = -r.d / 2; const x = r.window.x; const X0 = half(r); const X1 = X0 + b.deep * SLANT; const H = topOf(r); const t = r.arch!.trim ?? 'white'; const p: Part[] = []; const long = b.deep * Math.hypot(1, SLANT);
  const box = (w: number, h: number, d: number, u: number, y: number, z: number, c = t, o: Partial<Part> = {}): void => { p.push({ s: 'box', d: [w, h, d], r: Math.min(0.015, w / 4, h / 4, d / 4), p: [u, y, z], c, ...o }); };
  box(X0 * 2 + 0.1, H, 0.08, x, 0, B - b.deep - 0.04); for (const f of bayFaces(r)) { const k = Math.sign(f.x - x); box(long + 0.06, H, 0.08, f.x + k * 0.033, 0, f.z - 0.023, t, { e: [0, f.turn * 180 / Math.PI, 0] }); }
  box(X1 * 2, 0.1, b.deep + 0.1, x, H, B - b.deep / 2 - 0.05); box(X1 * 2 - 0.02, SEAT - 0.04, 0.04, x, 0, B - 0.02); const n = Math.max(2, Math.round(X1 * 2 / 0.75)); for (let i = 0; i < n; i++) { const w = X1 * 2 / n - 0.16; box(w, 0.022, 0.014, x - X1 + (i + 0.5) * X1 * 2 / n, 0.07, B + 0.004); box(w, 0.022, 0.014, x - X1 + (i + 0.5) * X1 * 2 / n, SEAT - 0.13, B + 0.004); for (const s of [-1, 1]) box(0.022, SEAT - 0.18, 0.014, x - X1 + (i + 0.5) * X1 * 2 / n + s * (w / 2 - 0.011), 0.07, B + 0.004); }
  // The seat follows the slanting sides in three steps, hidden under a soft cushion.
  const c = b.c ?? '#efe6d6'; for (const [z, w, d] of [[-0.02, X1 * 2, 0.1], [-b.deep * 0.3, X1 * 2 - b.deep * 0.42, b.deep * 0.6], [-b.deep * 0.75, X0 * 2 + 0.02, b.deep * 0.5]] as const) { box(w, 0.04, d + 0.02, x, SEAT - 0.04, B + z); box(w - 0.06, 0.11, d + 0.02, x, SEAT, B + z - 0.02, c, { r: 0.04 }); }
  for (const s of [-1, 1]) { box(0.11, H + 0.06, 0.05, x + s * (X1 + 0.045), 0, B + 0.02); } box(X1 * 2 + 0.3, 0.15, 0.07, x, H - 0.02, B + 0.03); box(X1 * 2 + 0.38, 0.045, 0.11, x, H + 0.13, B + 0.045); return p;
}
/** The pointed roof: two slopes that come a little way over the back wall, of boards or of glass between white ribs. */
export function gableParts(r: RoomDef): { g: THREE.BufferGeometry; clear?: boolean }[] {
  const a = r.arch?.gable; if (!a) return []; const W = r.w / 2 + 0.17; const E = wallTop(r, 'left') - (r.h - a.eave) * 0.17 / (r.w / 2); const H = r.h; const B = -r.d / 2 - 0.16; const out: { g: THREE.BufferGeometry; clear?: boolean }[] = [];
  const band = (over: number, y0: number, y1: number, z0: number, z1: number, c: string, clear = false): void => { const s = new THREE.Shape(); const k = (H - E) / W; const X = W + over; const F = H - k * X; s.moveTo(-X, F + y0); s.lineTo(0, H + y0); s.lineTo(X, F + y0); s.lineTo(X, F + y1); s.lineTo(0, H + y1); s.lineTo(-X, F + y1); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: z1 - z0, bevelEnabled: false }); g.translate(0, 0, z0); out.push({ g: paint(g, c), ...(clear ? { clear } : {}) }); };
  const c = a.c ?? '#fbf8f2'; const end = -r.d / 2 + a.out;
  if (a.glass) {
    band(0, 0.03, 0.05, B, end, '#d9eef2', true); band(0.05, 0, 0.11, B, B + 0.2, c); band(0.05, 0, 0.09, end, end + 0.06, c); const n = Math.max(3, Math.round(W / 0.62)); const L = end - B; const bars: THREE.BufferGeometry[] = [];
    for (let i = 0; i <= n; i++) for (const s of i ? [-1, 1] : [1]) { const g = new THREE.BoxGeometry(i ? 0.045 : 0.09, i ? 0.045 : 0.1, L).toNonIndexed(); g.translate(s * W * i / n, H - (H - E) * i / n + 0.05, B + L / 2); bars.push(paint(g, c)); } for (const g of bars) out.push({ g });
  } else { band(0.28, 0.07, 0.2, B - 0.1, end, a.top ?? '#5f5750'); band(0.2, 0, 0.075, B, end - 0.05, c); band(0.3, -0.03, 0.17, end, end + 0.05, r.arch?.trim ?? 'white'); }
  const solid = out.filter((q) => !q.clear).map((q) => q.g); const one = mergeGeometries(solid)!; for (const g of solid) g.dispose(); return [{ g: one }, ...out.filter((q) => q.clear)];
}
/** A white garden wall with round arches along one side of a terrace, tiles on top. */
export function arcade(r: RoomDef, side: 'back' | 'left' | 'right'): THREE.BufferGeometry[] {
  const len = side === 'back' ? r.w : r.d; const H = 2.75; const s = new THREE.Shape(); const X = len / 2; s.moveTo(-X, 0); s.lineTo(X, 0); s.lineTo(X, H); s.lineTo(-X, H); s.closePath(); const n = Math.max(1, Math.round(len / 1.75)); const u = len / n; const w = u - 0.5; const foot = 0.62; const up = 1.55;
  for (let i = 0; i < n; i++) { const x = -X + (i + 0.5) * u; const q = new THREE.Path(); q.moveTo(x - w / 2, foot); q.lineTo(x + w / 2, foot); q.lineTo(x + w / 2, up); q.absellipse(x, up, w / 2, w / 2, 0, Math.PI, false); q.lineTo(x - w / 2, foot); s.holes.push(q); }
  const wall = paint(new THREE.ExtrudeGeometry(s, { depth: 0.24, bevelEnabled: false, curveSegments: 14 }), '#f7efe1'); const out = [wall]; const m = Math.round(len / 0.3); const base = new THREE.CylinderGeometry(0.1, 0.1, 0.46, 8, 1, false, 0, Math.PI).rotateX(Math.PI / 2).rotateZ(-Math.PI / 2).toNonIndexed();
  const cop = new THREE.BoxGeometry(len + 0.06, 0.06, 0.4).toNonIndexed(); cop.translate(0, H + 0.03, 0.12); out.push(paint(cop, '#b9775a')); const pos: number[] = []; const nor: number[] = []; for (let i = 0; i < m; i++) { const P = base.attributes.position!; const Q = base.attributes.normal!; for (let k = 0; k < P.count; k++) { pos.push(P.getX(k) - X + (i + 0.5) * len / m, P.getY(k) + H + 0.04, P.getZ(k) + 0.12); nor.push(Q.getX(k), Q.getY(k), Q.getZ(k)); } } base.dispose();
  const row = new THREE.BufferGeometry(); row.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); row.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); out.push(paint(row, '#c98262'));
  for (const g of out) { g.deleteAttribute('uv'); if (side === 'back') g.translate(0, 0, -r.d / 2 - 0.2); else { g.rotateY((side === 'left' ? 1 : -1) * Math.PI / 2); g.translate((side === 'left' ? -1 : 1) * (r.w / 2 + 0.2), 0, 0); } } const one = mergeGeometries(out)!; for (const g of out) g.dispose(); return [one];
}
