import * as THREE from 'three';
import type { Part } from '../game/types';

/** Window and curtain styles of the dream homes: steel panes, a row of arches, one grand arch with rays, and sheer linen. */
const box = (w: number, h: number, d: number, x: number, y: number, z: number, o: Partial<Part> = {}): Part => ({ s: 'box', d: [w, h, d], r: Math.min(0.006, w / 3, d / 3), p: [x, y, z], c: 'a', ...o });
export const archesIn = (w: number, h: number): number => Math.max(1, Math.round(w / h * 1.7));

/** Outline of the glass, or null for a style that is not from here. */
export function dreamGlass(style: string, w: number, h: number): THREE.Shape | null {
  const s = new THREE.Shape(); const x = w / 2; const y = h / 2;
  if (style === 'arches') {
    const n = archesIn(w, h); const r = w / n / 2; const up = Math.min(r, h * 0.6); s.moveTo(-x, -y); s.lineTo(x, -y); s.lineTo(x, y - up);
    for (let i = n - 1; i >= 0; i--) s.absellipse(-x + r * (2 * i + 1), y - up, r, up, 0, Math.PI, false); s.lineTo(-x, -y); return s;
  }
  if (style === 'grand') { const up = Math.min(x, h * 0.55); s.moveTo(-x, -y); s.lineTo(x, -y); s.lineTo(x, y - up); s.absellipse(0, y - up, x, up, 0, Math.PI, false); s.lineTo(-x, -y); return s; }
  if (style === 'peak') { const up = peakOf(w, h); s.moveTo(-x, -y); s.lineTo(x, -y); s.lineTo(x, y - up); s.lineTo(0, y); s.lineTo(-x, y - up); s.lineTo(-x, -y); return s; }
  // Big timbers: a low window is square, a tall one follows the slope of the roof.
  if (style === 'timber' && h > 2.9) { const up = peakOf(w, h); s.moveTo(-x, -y); s.lineTo(x, -y); s.lineTo(x, y - up); s.lineTo(0, y); s.lineTo(-x, y - up); s.lineTo(-x, -y); return s; }
  return null;
}
/** How high the point of a gable window is. */
const peakOf = (w: number, h: number): number => Math.min(h * 0.45, w * 0.3);
/** Outline of the frame round a row of arches, `t` wide. Other styles just use a bigger glass. */
export function dreamRing(style: string, w: number, h: number, t: number): THREE.Shape | null {
  if (style !== 'arches') return null; const s = new THREE.Shape(); const n = archesIn(w, h); const r = w / n / 2; const up = Math.min(r, h * 0.6); const y = h / 2 - up; const e = Math.acos(r / (r + t)); s.moveTo(-w / 2 - t, -h / 2 - t); s.lineTo(w / 2 + t, -h / 2 - t); s.lineTo(w / 2 + t, y);
  for (let i = n - 1; i >= 0; i--) s.absellipse(-w / 2 + r * (2 * i + 1), y, r + t, up + t, i === n - 1 ? 0 : e, i === 0 ? Math.PI : Math.PI - e, false); s.lineTo(-w / 2 - t, -h / 2 - t); return s;
}
/** Bars in front of the glass. `steel` fills any size with narrow upright panes. */
export function dreamBars(style: string, w: number, h: number): Part[] {
  const p: Part[] = [];
  if (style === 'steel') {
    const n = Math.max(2, Math.round(w / 0.62)); const m = Math.max(2, Math.round(h / 0.8)); const u = w / n; const v = h / m; const post = n >= 6 ? Math.round(n / 3) : 0;
    for (let i = 1; i < n; i++) { const big = post && i % post === 0; p.push(box(big ? 0.07 : 0.028, h, big ? 0.075 : 0.045, -w / 2 + i * u, -h / 2, 0.045)); } p.push(box(w, 0.028, 0.045, 0, -h / 2 + v - 0.014, 0.045, { rep: [m - 1, 0, v, 0] }));
    if (h > 2.4) p.push(box(w, 0.07, 0.075, 0, -h / 2 + v * Math.max(1, Math.round(m * 0.7)) - 0.035, 0.045));
  }
  if (style === 'arches') { const n = archesIn(w, h); const u = w / n; const up = Math.min(u / 2, h * 0.6); for (let i = 0; i < n; i++) { const x = -w / 2 + u * (i + 0.5); if (i) p.push(box(0.11, h - up + 0.05, 0.1, x - u / 2, -h / 2, 0.05, { r: 0.02 })); p.push(box(0.035, h, 0.045, x, -h / 2, 0.045), box(u, 0.035, 0.045, x, h / 2 - up - 0.0175, 0.045)); if (h - up > 1.1) p.push(box(u, 0.035, 0.045, x, -h / 2 + (h - up) / 2, 0.045)); } }
  if (style === 'grand') { const up = Math.min(w / 2, h * 0.55); const y = h / 2 - up; const n = Math.max(2, Math.round(w / 0.8)); for (let i = 1; i < n; i++) p.push(box(0.04, h - up, 0.05, -w / 2 + i * w / n, -h / 2, 0.045)); p.push(box(w, 0.055, 0.06, 0, y - 0.0275, 0.045), { s: 'torus', d: [w * 0.2, 0.018, 180], p: [0, y, 0.05], c: 'a', n: 20, sc: [1, up / (w / 2), 1] }); for (const a of [-54, -18, 18, 54]) { const L = Math.hypot(Math.sin(a * Math.PI / 180) * w / 2, Math.cos(a * Math.PI / 180) * up); const t = Math.atan2(Math.sin(a * Math.PI / 180) * w / 2, Math.cos(a * Math.PI / 180) * up); const m = L * 0.7; p.push(box(0.035, L * 0.6, 0.045, Math.sin(t) * m, y + Math.cos(t) * m - L * 0.3, 0.045, { e: [0, 0, -t * 180 / Math.PI] })); } if (h - up > 1.2) p.push(box(w, 0.035, 0.045, 0, (y - h / 2) / 2, 0.045)); }
  if (style === 'peak') { const up = peakOf(w, h); const n = Math.max(2, Math.round(w / 0.95 / 2) * 2); for (let i = 1; i < n; i++) { const x = -w / 2 + i * w / n; const big = i === n / 2; p.push(box(big ? 0.09 : 0.045, h - up * Math.abs(x) / (w / 2) - 0.01, big ? 0.09 : 0.06, x, -h / 2, 0.045)); } p.push(box(w, 0.09, 0.09, 0, h / 2 - up - 0.045, 0.045)); if (h - up > 1.7) p.push(box(w, 0.04, 0.05, 0, -h / 2 + (h - up) * 0.36, 0.045)); }
  if (style === 'shoji') { const n = Math.max(2, Math.round(w / 0.85)); const u = w / n; const low = Math.min(0.34, h * 0.18); for (let i = 0; i < n; i++) { const x = -w / 2 + u * (i + 0.5); if (i) p.push(box(0.055, h, 0.07, x - u / 2, -h / 2, 0.05)); const paper = i === 0 || i === n - 1; if (paper) p.push(box(u - 0.03, h, 0.012, x, -h / 2, 0.026, { c: 'b' })); p.push(box(u, low, 0.03, x, -h / 2, 0.035, { c: 'a' })); if (paper) { p.push(box(0.016, h - low, 0.03, x - u / 6, -h / 2 + low, 0.045), box(0.016, h - low, 0.03, x + u / 6, -h / 2 + low, 0.045)); const m = Math.max(2, Math.round((h - low) / 0.36)); p.push(box(u, 0.016, 0.03, x, -h / 2 + low + (h - low) / m, 0.045, { rep: [m - 1, 0, (h - low) / m, 0] })); } } }
  // A wall of glass high over a city: slim posts, wide panes, and a rail she can lean on low down.
  if (style === 'skyglass') { const n = Math.max(1, Math.round(w / 1.45)); for (let i = 1; i < n; i++) p.push(box(0.035, h, 0.07, -w / 2 + i * w / n, -h / 2, 0.045)); }
  if (style === 'timber') {
    const tall = h > 2.9; const up = tall ? peakOf(w, h) : 0; const n = Math.max(1, Math.round(w / 1.15 / (tall ? 2 : 1)) * (tall ? 2 : 1)); const y = h / 2 - up; const t = tall ? 0.15 : 0.09;
    for (let i = 1; i < n; i++) { const u = -w / 2 + i * w / n; const big = !tall || i === n / 2 || i % 2 === 0; p.push(box(big ? t : 0.07, h - up * Math.abs(u) / (w / 2) - 0.01, big ? 0.13 : 0.08, u, -h / 2, 0.055)); }
    if (tall) { p.push(box(w, 0.2, 0.15, 0, y - 0.2, 0.065), box(w, 0.07, 0.09, 0, -h / 2 + 0.62, 0.055)); if (y + h / 2 > 2.6) p.push(box(w, 0.09, 0.1, 0, -h / 2 + (h - up) * 0.62, 0.055)); for (const k of [-1, 1]) { const L = Math.hypot(w / 4, up * 0.5); p.push(box(0.12, L, 0.11, k * w / 8 , y + up * 0.25 - L / 2, 0.07, { e: [0, 0, -k * Math.atan2(w / 4, up * 0.5) * 180 / Math.PI] })); for (const m of [-0.12, 0.12]) p.push({ s: 'cyl', d: [0.022, 0.02], p: [m, y - 0.11, 0.14], e: [90, 0, 0], c: '#33302e', n: 8 }); } }
    else if (h > 1.3) p.push(box(w, 0.05, 0.08, 0, h / 2 - h * 0.28, 0.055));
  }
  return p;
}
/** Sheer linen on a thin pole, in many slim folds down to the floor or `drop` below the window. Halves "l" and "r" like other curtains. */
export function sheerParts(w: number, h: number, drop: number): Part[] {
  const half = w / 2 + 0.24; const top = h / 2 + 0.15; const y0 = -h / 2 - drop; const n = Math.round(half / 0.085); const p: Part[] = [{ s: 'cyl', d: [0.014, w + 0.7], p: [0, top + 0.02 - (w + 0.7) / 2, 0.17], e: [0, 0, 90], c: 'b' }, { s: 'ball', d: [0.028], p: [w / 2 + 0.35, top - 0.008, 0.17], c: 'b', mir: 'x' }];
  for (const [g, s] of [['l', -1], ['r', 1]] as const) for (let i = 0; i < n; i++) { const x = s * (half - (i + 0.5) * half / n); p.push({ s: 'cyl', d: [half / n * 0.62, top - y0, half / n * 0.46], p: [x, y0, [0.15, 0.185, 0.165, 0.2][i % 4]!], c: i % 3 ? 'a' : 'c', g, n: 7, sc: [1, 1, 0.7] }); }
  return p;
}
/** Leaves of the doors from here, on a door of w by h: `steel` with many small panes, `arched` oak with a round-topped window. Null for other styles. */
export function dreamDoor(style: string, w: number, h: number): Part[] | null {
  const Z = 0.085; const pane = '#cfe3ec';
  if (style === 'steel') { const p: Part[] = [box(w * 0.8, h * 0.62, 0.012, 0, h * 0.32, Z, { c: pane }), box(w * 0.8, h * 0.22, 0.014, 0, h * 0.06, Z, { c: 'b' })]; for (const x of [-0.4, -0.133, 0.133, 0.4]) p.push(box(0.026, h * 0.62, 0.03, x * w, h * 0.32, Z + 0.004)); for (let i = 0; i <= 4; i++) p.push(box(w * 0.82, 0.026, 0.03, 0, h * (0.32 + i * 0.155) - 0.013, Z + 0.004)); return p; }
  if (style === 'arched') { const W = w * 0.6; return [{ s: 'arch', d: [W + 0.1, h * 0.52, 0.03], p: [0, h * 0.4, Z], c: 'b', n: 16 }, { s: 'arch', d: [W, h * 0.52 - 0.09, 0.03], p: [0, h * 0.4 + 0.045, Z + 0.006], c: pane, n: 16 }, box(0.03, h * 0.5, 0.03, 0, h * 0.4, Z + 0.012, { c: 'b' }), box(W, 0.03, 0.03, 0, h * 0.62, Z + 0.012, { c: 'b' }), { s: 'arch', d: [W + 0.1, h * 0.29, 0.03, 0.035], p: [0, h * 0.065, Z], c: 'b', n: 14, flare: 0.5 }]; }
  // Paper behind a wooden lattice, and lacquer with a round brass plate where the two halves meet.
  if (style === 'paperdoor') { const p: Part[] = [box(w * 0.86, h * 0.68, 0.012, 0, h * 0.28, Z, { c: 'b' }), box(w * 0.84, h * 0.2, 0.016, 0, h * 0.05, Z)]; for (const x of [-0.43, -0.215, 0, 0.215, 0.43]) p.push(box(x % 0.43 ? 0.018 : 0.03, h * 0.68, 0.026, x * w, h * 0.28, Z + 0.004)); for (let i = 0; i <= 7; i++) p.push(box(w * 0.86, i % 7 ? 0.016 : 0.04, 0.026, 0, h * (0.28 + i * 0.68 / 7) - 0.01, Z + 0.004)); return p; }
  if (style === 'moondoor') { const y = h * 0.52; return [box(0.012, h * 0.92, 0.012, 0, h * 0.03, Z, { c: '#3f1f1c' }), { s: 'cyl', d: [w * 0.27, 0.014], p: [0, y - 0.007, Z + 0.006], e: [90, 0, 0], c: 'b', n: 30 }, { s: 'torus', d: [w * 0.35, 0.012], p: [0, y, Z + 0.004], c: 'b', n: 30 }, box(0.01, w * 0.54, 0.02, 0, y - w * 0.27, Z + 0.006, { c: '#5a3f2a' }), { s: 'torus', d: [0.035, 0.008], p: [0.07, y - 0.03, Z + 0.026], c: 'b', n: 14, mir: 'x' }, ...[0.06, 0.84].map((k) => box(w * 0.8, 0.03, 0.014, 0, h * k, Z, { c: 'b' }))]; }
  // Thick planks with a window at eye level, long iron hinges and a ring to pull.
  if (style === 'lodgedoor') { const p: Part[] = []; for (let i = 0; i < 5; i++) p.push(box(w * 0.18, h * 0.94, 0.014, (i - 2) * w * 0.188, h * 0.02, Z)); for (const k of [0.13, 0.86]) p.push(box(w * 0.66, 0.05, 0.02, -w * 0.13, h * k, Z + 0.006, { c: 'b' }), { s: 'cyl', d: [0.045, 0.02], p: [w * 0.2, h * k + 0.015, Z + 0.006], e: [90, 0, 0], c: 'b', n: 10 }); p.push(box(w * 0.46, h * 0.22, 0.03, 0, h * 0.58, Z + 0.004, { c: 'b' }), box(w * 0.4, h * 0.19, 0.03, 0, h * 0.595, Z + 0.008, { c: '#ffe3ad' }), box(0.02, h * 0.19, 0.03, 0, h * 0.595, Z + 0.014, { c: 'b' }), box(w * 0.4, 0.02, 0.03, 0, h * 0.69, Z + 0.014, { c: 'b' })); return p; }
  return null;
}
