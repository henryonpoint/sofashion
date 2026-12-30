import * as THREE from 'three';
import surfaces from '../data/surfaces.json';
import type { Own, Part, SurfaceChoice, SurfaceKind, TimeOfDay } from '../game/types';
import { toy, toyMaterial, toyPane } from './material';
import { dreamBars, dreamDoor, dreamGlass, dreamRing, sheerParts } from './openings-dream';
import { mixHex, PATTERNS } from './patterns';
import { buildParts, resolveColor } from './shapes';

export interface SurfaceDef { id: string; name: string; pat?: string; styles?: string[]; cols: string[][] }
type Surfaces = Record<SurfaceKind, SurfaceDef[]>;
/** surfaces.json first, then everything in surfaces-<name>.json. */
export const SURFACES: Surfaces = { ...(surfaces as unknown as Surfaces) };
for (const more of Object.values(import.meta.glob<Partial<Surfaces>>('../data/surfaces-*.json', { eager: true, import: 'default' }))) for (const [k, l] of Object.entries(more)) SURFACES[k as SurfaceKind] = [...SURFACES[k as SurfaceKind], ...l];
/** An unknown or removed choice falls back to the first one, so old saves always open. */
export const pick = (k: SurfaceKind, id: string): SurfaceDef => SURFACES[k].find((s) => s.id === id) ?? SURFACES[k][0]!;
export const slots = (d: SurfaceDef, col: number): string[] => d.cols[col % d.cols.length] ?? d.cols[0]!;

/** The two colors of a wall, floor, window, curtain or door, hers first. */
export const colorsOf = (k: SurfaceKind, c: SurfaceChoice): string[] => { const l = slots(pick(k, c.id), c.col).map((q) => resolveColor(q, [])); if (c.own?.a) l[0] = c.own.a; if (c.own?.b) l[1] = c.own.b; return l; };
/** Pattern and colors for a wall or floor. */
export const paperOf = (k: 'wall' | 'floor', c: SurfaceChoice): [string, string, string] => { const [a, b] = colorsOf(k, c); const d = pick(k, c.id).pat!; return [c.own?.pat && c.own.pat in PATTERNS ? c.own.pat : d, a!, b ?? a!]; };
/** The cloth of the curtains, when she chose one. */
export const clothOf = (c: SurfaceChoice): Own | undefined => { const o = c.own; if (!o?.f) return undefined; const q = { f: o.f, ...(o.b ? { c2: o.b } : {}), ...(o.k ? { k: o.k } : {}) }; return { a: q, c: q }; };

/** Outline of the glass for each window style, middle at 0,0. */
export function glassShape(style: string, w: number, h: number): THREE.Shape {
  const own = dreamGlass(style, w, h); if (own) return own; const s = new THREE.Shape(); const x = w / 2; const y = h / 2;
  if (style === 'round') s.absellipse(0, 0, Math.min(x, y * 1.15), y, 0, Math.PI * 2, false);
  else if (style === 'arch') { const r = Math.min(x, h * 0.5); s.moveTo(-x, -y); s.lineTo(x, -y); s.lineTo(x, y - r); s.absellipse(0, y - r, x, r, 0, Math.PI, false); s.lineTo(-x, -y); }
  else { s.moveTo(-x, -y); s.lineTo(x, -y); s.lineTo(x, y); s.lineTo(-x, y); s.closePath(); }
  return s;
}
const box = (w: number, h: number, d: number, x: number, y: number, z: number, c: string, o: Partial<Part> = {}): Part => ({ s: 'box', d: [w, h, d], r: Math.min(0.02, w / 2.5, h / 2.5, d / 2.5), p: [x, y, z], c, ...o });

/** Frame, bars and sill. The origin is the middle of the window, on the wall. */
export function windowMesh(style: string, col: string[], w: number, h: number): THREE.Group {
  const out = new THREE.Group(); const T = style === 'skyglass' ? 0.05 : 0.09;
  const ring = dreamRing(style, w, h, T) ?? glassShape(style, w + T * 2, h + T * 2); ring.holes.push(new THREE.Path(glassShape(style, w - 0.02, h - 0.02).getPoints(28)));
  const g = new THREE.ExtrudeGeometry(ring, { depth: 0.1, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2, curveSegments: 28 });
  const frame = tint(g, col[0]!); const p: Part[] = dreamBars(style, w, h); const b = 0.045;
  if (style === 'grid') p.push(box(b, h, 0.05, 0, -h / 2, 0.05, 'a'), box(w, b, 0.05, 0, -b / 2, 0.05, 'a'));
  if (style === 'french') p.push(box(b, h, 0.05, -w / 6, -h / 2, 0.05, 'a', { mir: 'x' }), box(w, b, 0.05, 0, h / 6, 0.05, 'a'), box(w, b, 0.05, 0, -h / 6 - b, 0.05, 'a'));
  if (style === 'arch') { p.push(box(b, h, 0.05, 0, -h / 2, 0.05, 'a'), box(w, b, 0.05, 0, h / 2 - Math.min(w / 2, h / 2) - b, 0.05, 'a')); }
  if (style === 'round') p.push(box(b, h, 0.05, 0, -h / 2, 0.05, 'a'), box(Math.min(w, h * 1.15), b, 0.05, 0, -b / 2, 0.05, 'a'));
  if (style === 'lattice') for (const q of [-1, 1]) for (let i = -2; i <= 2; i++) { const c = i / 3; const x0 = Math.max(-0.5, -0.5 - c) * w; const x1 = Math.min(0.5, 0.5 - c) * w; const L = (x1 - x0) * Math.hypot(1, h / w); const x = (x0 + x1) / 2; p.push(box(0.022, L, 0.03, q * x, (x / w + c) * h - L / 2, 0.05, 'a', { e: [0, 0, -q * Math.atan2(w, h) * 57.2958] })); }
  // A wall of glass stands on the floor: a low rail, no sill.
  if (style === 'skyglass') p.push(box(w + 0.12, 0.05, 0.13, 0, -h / 2 - 0.05, 0.05, 'a'));
  else p.push(box(w + 0.34, 0.06, 0.24, 0, -h / 2 - T - 0.03, 0.11, 'a', { r: 0.025 }), box(w + 0.16, 0.05, 0.12, 0, -h / 2 - T - 0.075, 0.06, 'b', { r: 0.02 }));
  out.add(frame); for (const [k, q] of buildParts(p, col, false)) { const m = new THREE.Mesh(q, toy); m.userData.g = k; out.add(m); }
  return out;
}
function tint(g: THREE.BufferGeometry, hex: string): THREE.Mesh {
  const q = g.index ? g.toNonIndexed() : g; if (q !== g) g.dispose(); q.deleteAttribute('uv'); const c = new THREE.Color(hex); const n = q.attributes.position!.count; const a = new Uint8Array(n * 4);
  for (let i = 0; i < n; i++) { a[i * 4] = c.r * 255; a[i * 4 + 1] = c.g * 255; a[i * 4 + 2] = c.b * 255; } q.setAttribute('color', new THREE.BufferAttribute(a, 4, true)); return new THREE.Mesh(q, toy);
}

/**
 * Curtains for a window. Groups "l" and "r" are the two halves, built closed; the room squeezes them to the sides to open them.
 * "t" is a blind that rolls up. Anything else stays still.
 */
export const curtainSlots = (c: string[]): string[] => [c[0]!, c[1]!, mixHex(c[0]!, '#6b3f7d', 0.14)];
/** `drop` is how far long ones hang below the window. */
export function curtainParts(style: string, w: number, h: number, drop = 0.72): Part[] {
  if (style === 'none') return []; if (style === 'sheer') return sheerParts(w, h, drop);
  const half = w / 2 + 0.2; const top = h / 2 + 0.26; const p: Part[] = [];
  const rod = (y: number): void => { p.push({ s: 'cyl', d: [0.022, w + 0.62], p: [0, y - (w + 0.62) / 2, 0.2], e: [0, 0, 90], c: 'gold' }, { s: 'ball', d: [0.05], p: [w / 2 + 0.31, y - 0.05, 0.2], c: 'gold', mir: 'x' }); };
  const pleats = (y0: number, y1: number, c: string, c2: string, few = 7): void => { const n = Math.max(few, Math.round(half / 0.17));
    for (const [g, s] of [['l', -1], ['r', 1]] as const) for (let i = 0; i < n; i++) { const x = s * (half - (i + 0.5) * half / n); p.push({ s: 'cap', d: [half / n * 0.62, y1 - y0], p: [x, y0, i % 2 ? 0.16 : 0.19], c: i % 2 ? 'c' : c, g }); }
    for (const [g, s] of [['l', -1], ['r', 1]] as const) p.push(box(half, 0.07, 0.11, s * half / 2, y0 + 0.05, 0.21, c2, { g, r: 0.03 }));
  };
  if (style === 'drapes') { rod(top); pleats(-h / 2 - drop, top, 'a', 'b'); }
  if (style === 'cafe') { rod(0.06); pleats(-h / 2 - 0.02, 0.05, 'a', 'b', 6); p.push(box(w + 0.3, 0.2, 0.09, 0, top - 0.22, 0.14, 'a', { r: 0.04 })); for (let i = 0; i < 9; i++) p.push({ s: 'ball', d: [(w + 0.3) / 18, 0.07, 0.045], p: [-(w + 0.3) / 2 + (i + 0.5) * (w + 0.3) / 9, top - 0.3, 0.14], c: i % 2 ? 'b' : 'a' }); }
  if (style === 'swag') { pleats(-h / 2 - drop, top, 'a', 'b'); p.push(box(w + 0.6, 0.13, 0.2, 0, top - 0.02, 0.17, 'b', { r: 0.05 })); for (const x of [-1, 0, 1]) { const W = (w + 0.5) / 3; for (const [k, y, c] of [[0.5, 0.06, 'a'], [0.42, 0.02, 'b'], [0.36, 0, 'a']] as const) p.push({ s: 'torus', d: [W * k, 0.055, 180], p: [x * W, top + y - 0.02, 0.24], e: [0, 0, 180], sc: [1, 0.72, 1], c }); } p.push({ s: 'ball', d: [0.05, 0.09, 0.05], p: [(w + 0.5) / 6, top - 0.3, 0.27], c: 'b', mir: 'x' }); }
  if (style === 'ruffle') { rod(top); pleats(-h / 2 - 0.12, top, 'a', 'b', 6); const n = 14; for (const r of [0, 1]) for (let i = 0; i < n; i++) p.push({ s: 'ball', d: [(w + 0.44) / n * 0.62, 0.1, 0.05], p: [-(w + 0.44) / 2 + (i + 0.5) * (w + 0.44) / n, top - 0.17 - r * 0.13, 0.25 - r * 0.02], c: r ? 'b' : 'a' }); }
  if (style === 'blinds') { p.push(box(w + 0.24, 0.12, 0.13, 0, top - 0.14, 0.13, 'b', { r: 0.05 })); const n = 11; for (let i = 0; i < n; i++) p.push(box(w + 0.16, 0.022, 0.12, 0, top - 0.2 - i * (h + 0.16) / n, 0.15, 'a', { e: [34, 0, 0], g: 't', r: 0.008 })); p.push(box(w + 0.16, 0.05, 0.06, 0, top - 0.24 - (h + 0.16), 0.15, 'b', { g: 't' })); }
  if (style === 'beads') { rod(top); for (const [g, s] of [['l', -1], ['r', 1]] as const) for (let i = 0; i < 6; i++) { const x = s * (half - (i + 0.5) * half / 6); const L = h + 0.5 - Math.abs(3 - i) * 0.03; p.push({ s: 'cyl', d: [0.005, L], p: [x, top - L, 0.18], c: 'gold', g }); for (let j = 0; j < 11; j++) p.push({ s: 'ball', d: [j % 3 ? 0.02 : 0.034], p: [x, top - 0.12 - j * (L - 0.1) / 11, 0.18], c: ['a', 'b', 'gold'][(i + j) % 3]!, g }); } }
  return p;
}

/** A front door, standing on 0,0 with its frame. Group "o" swings. */
export function doorParts(style: string, w: number, h: number, frame = 'white'): Part[] {
  const p: Part[] = [box(0.1, h + 0.06, 0.12, w / 2 + 0.05, 0, 0.05, frame, { mir: 'x', r: 0.025 }), box(w + 0.26, 0.12, 0.15, 0, h + 0.02, 0.05, frame, { r: 0.03 }), box(w, h, 0.02, 0, 0, 0.005, 'dark')];
  const o = (q: Part[]): void => { for (const k of q) p.push({ ...k, g: 'o' }); }; const Z = 0.065;
  o([box(w, h, 0.07, 0, 0.01, 0.045, 'a', { r: 0.02 }), { s: 'ball', d: [0.045], p: [w / 2 - 0.12, h * 0.46, 0.13], c: 'gold' }, { s: 'cyl', d: [0.045, 0.02], p: [w / 2 - 0.12, h * 0.46 + 0.035, 0.085], e: [90, 0, 0], c: 'gold' }]);
  const inset = (x: number, y: number, W: number, H: number, c = 'b'): Part[] => [box(W, H, 0.02, x, y, Z + 0.008, c, { r: 0.012 }), box(W - 0.06, H - 0.06, 0.02, x, y + 0.03, Z + 0.014, 'a', { r: 0.012 })];
  o(dreamDoor(style, w, h) ?? []); if (style === 'panel') o([...inset(-w / 4, h * 0.56, w * 0.36, h * 0.34), ...inset(w / 4, h * 0.56, w * 0.36, h * 0.34), ...inset(-w / 4, h * 0.1, w * 0.36, h * 0.32), ...inset(w / 4, h * 0.1, w * 0.36, h * 0.32)]);
  if (style === 'peek') o([{ s: 'torus', d: [0.2, 0.035], p: [0, h * 0.72, 0.09], c: 'b' }, { s: 'cyl', d: [0.19, 0.02], p: [0, h * 0.72 - 0.01, 0.085], e: [90, 0, 0], c: '#cfeeff' }, box(0.03, 0.36, 0.02, 0, h * 0.72 - 0.18, 0.09, 'b'), box(0.36, 0.03, 0.02, 0, h * 0.72 - 0.015, 0.09, 'b'), ...inset(0, h * 0.12, w * 0.66, h * 0.34)]);
  if (style === 'heart') o([{ s: 'flat', d: [0.5, 0.48, 0.05], shape: 'heart', p: [0, h * 0.7, 0.085], c: 'b' }, { s: 'flat', d: [0.38, 0.36, 0.05], shape: 'heart', p: [0, h * 0.7, 0.1], c: '#cfeeff' }, ...inset(0, h * 0.1, w * 0.7, h * 0.36), { s: 'flat', d: [0.3, 0.22, 0.07], shape: 'bow', p: [0, h * 0.5, 0.1], c: 'b' }]);
  if (style === 'barn') o([box(0.012, h - 0.1, 0.01, -w / 2 + w / 5, 0.05, 0.08, 'dark', { rep: [4, w / 5, 0, 0], r: 0.003 }), box(w - 0.06, 0.13, 0.03, 0, h * 0.06, 0.09, 'b'), box(w - 0.06, 0.13, 0.03, 0, h * 0.47, 0.09, 'b'), box(w - 0.06, 0.13, 0.03, 0, h * 0.86, 0.09, 'b'), box(0.11, h * 0.41, 0.025, 0, h * 0.085, 0.088, 'b', { e: [0, 0, -50] }), box(0.11, h * 0.41, 0.025, 0, h * 0.485, 0.088, 'b', { e: [0, 0, 50] })]);
  if (style === 'glass') { for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) o([box(w * 0.34, h * 0.21, 0.02, (i ? 1 : -1) * w * 0.2, h * (0.28 + j * 0.23), Z + 0.012, 'b', { r: 0.01 }), box(w * 0.28, h * 0.21 - 0.06, 0.02, (i ? 1 : -1) * w * 0.2, h * (0.28 + j * 0.23) + 0.03, Z + 0.02, '#cfeeff', { r: 0.008 })]); o([box(w * 0.74, h * 0.15, 0.02, 0, h * 0.07, Z + 0.012, 'b', { r: 0.012 })]); }
  if (style === 'stripe') o([box(w / 7, h - 0.02, 0.02, -w / 2 + w / 7 * 1.5, 0.02, Z + 0.008, 'b', { rep: [3, w / 7 * 2, 0, 0], r: 0.004 }), { s: 'flat', d: [0.3, 0.3, 0.05], shape: 'star', p: [0, h * 0.72, 0.1], c: 'yellow' }]);
  return p;
}

/** The view outside: a painted city that changes with the time of day. */
export function drawView(c: HTMLCanvasElement, time: TimeOfDay): void {
  c.width = 512; c.height = 512; const x = c.getContext('2d')!; const W = 512; const H = 512; const S = { day: ['#7fcdfb', '#e4f6ff'], sunset: ['#a07fdc', '#ffb890'], night: ['#1d1b4a', '#5a4ba0'] }[time]; const far = { day: '#b5d4f0', sunset: '#c58fc0', night: '#3a3478' }[time]; const near = { day: ['#ffb9a0', '#ffd98a', '#a9b9f0', '#ff9ec4', '#93dcc4'], sunset: ['#c4688a', '#d98468', '#8a62b0', '#c25a8c', '#7a70b8'], night: ['#4a3a80', '#5a3f86', '#3a3f86', '#63407c', '#3f4a86'] }[time];
  const g = x.createLinearGradient(0, 0, 0, H * 0.75); g.addColorStop(0, S[0]!); g.addColorStop(1, S[1]!); x.fillStyle = g; x.fillRect(0, 0, W, H);
  if (time === 'night') { x.fillStyle = '#fff6d8'; for (let i = 0; i < 40; i++) x.fillRect((i * 131) % W, (i * 71) % 230, i % 4 ? 3 : 5, i % 4 ? 3 : 5); x.beginPath(); x.arc(390, 95, 36, 0, 7); x.fill(); x.fillStyle = '#26235a'; x.beginPath(); x.arc(374, 86, 31, 0, 7); x.fill(); }
  else { x.fillStyle = time === 'day' ? '#fff3b0' : '#ffe0a0'; x.beginPath(); x.arc(400, time === 'day' ? 90 : 215, 38, 0, 7); x.fill(); x.fillStyle = time === 'day' ? '#ffffff' : '#ffd3c8'; for (const [u, v, k] of [[120, 90, 1], [270, 150, 0.7], [470, 180, 0.6]] as const) for (const [a, b, r] of [[-34, 8, 20], [-6, -6, 28], [26, 4, 22], [46, 12, 13]] as const) { x.beginPath(); x.arc(u + a * k, v + b * k, r * k, 0, 7); x.fill(); } }
  x.fillStyle = far; for (let i = 0; i < 12; i++) { const h = 90 + (i * 53) % 110; x.beginPath(); x.roundRect(i * 46 - 12, H - 150 - h, 40, h + 200, 6); x.fill(); }
  const lit = time === 'day' ? '#ffffff' : '#ffe58a'; let u = -10;
  for (let i = 0; u < W; i++) { const w = 62 + (i * 29) % 36; const h = 120 + (i * 67) % 120; const y = H - 50 - h; x.fillStyle = near[i % 5]!; x.beginPath(); x.roundRect(u, y, w, h + 80, [10, 10, 0, 0]); x.fill(); x.fillStyle = mixHex(near[i % 5]!, '#ffffff', 0.25); x.fillRect(u, y + 14, w, 7);
    for (let a = 0; a < 3; a++) for (let b = 0; b < 9; b++) { const q = (i * 5 + a * 7 + b * 11) % 5; x.globalAlpha = time === 'day' ? 0.75 : q < 3 ? 1 : 0.16; x.fillStyle = lit; x.beginPath(); x.roundRect(u + 9 + a * (w - 14) / 3, y + 32 + b * 27, (w - 14) / 3 - 8, 16, 3); x.fill(); } x.globalAlpha = 1;
    if (i % 3 === 0) { x.fillStyle = '#ff6b8f'; x.beginPath(); x.moveTo(u + w / 2 - 20, y + 2); x.lineTo(u + w / 2, y - 30); x.lineTo(u + w / 2 + 20, y + 2); x.fill(); } if (i % 3 === 1) { x.fillStyle = far; x.fillRect(u + w / 2 - 2, y - 34, 4, 36); x.fillStyle = '#ff5a92'; x.beginPath(); x.arc(u + w / 2, y - 36, 5, 0, 7); x.fill(); } u += w + 5; }
  x.fillStyle = { day: '#6fcf97', sunset: '#6a9a90', night: '#2f5a6e' }[time]; for (let i = 0; i < 15; i++) { x.beginPath(); x.arc(i * 38, H - 8 - (i % 3) * 9, 32, 0, 7); x.fill(); }
}
export const viewMaterial = (map: THREE.Texture): THREE.ShaderMaterial => toyMaterial({ map, glow: true });
/** One window, curtain or door on its own, for the menu pictures. */
export function sample(kind: 'window' | 'curtain' | 'door', id: string, col: number): THREE.Object3D {
  const c0 = slots(pick(kind, id), col); const s = kind === 'curtain' ? curtainSlots(c0) : c0; const W = 1.3; const H = 1.3; const out = new THREE.Group();
  const add = (p: Part[]): void => { for (const [k, g] of buildParts(p, s, false)) { const m = new THREE.Mesh(g, toy); if (k === 'l' || k === 'r') { const q = k === 'l' ? -1 : 1; const x = q * (W / 2 + 0.2); m.scale.x = 0.55; m.position.x = x * 0.45; } if (k === 't') { m.scale.y = 0.6; m.position.y = (H / 2 + 0.2) * 0.4; } out.add(m); } };
  if (kind === 'door') { add(doorParts(id, 1, 2.1)); return out; }
  const glass = new THREE.Mesh(tint(new THREE.ShapeGeometry(glassShape(kind === 'window' ? id : 'grid', W, H), 24), '#bfe6ff').geometry, toyPane); glass.position.z = 0.01; out.add(glass, windowMesh(kind === 'window' ? id : 'grid', kind === 'window' ? s : ['#fffaf6', '#ffc4d9'], W, H));
  if (kind === 'curtain') add(curtainParts(id, W, H)); return out;
}
