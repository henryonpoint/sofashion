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
  return null;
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
  return p;
}
/** Sheer linen on a thin pole, in many slim folds down to the floor or `drop` below the window. Halves "l" and "r" like other curtains. */
export function sheerParts(w: number, h: number, drop: number): Part[] {
  const half = w / 2 + 0.24; const top = h / 2 + 0.2; const y0 = -h / 2 - drop; const n = Math.round(half / 0.085); const p: Part[] = [{ s: 'cyl', d: [0.014, w + 0.7], p: [0, top + 0.02 - (w + 0.7) / 2, 0.17], e: [0, 0, 90], c: 'b' }, { s: 'ball', d: [0.028], p: [w / 2 + 0.35, top - 0.008, 0.17], c: 'b', mir: 'x' }];
  for (const [g, s] of [['l', -1], ['r', 1]] as const) for (let i = 0; i < n; i++) { const x = s * (half - (i + 0.5) * half / n); p.push({ s: 'cyl', d: [half / n * 0.62, top - y0, half / n * 0.46], p: [x, y0, [0.15, 0.185, 0.165, 0.2][i % 4]!], c: i % 3 ? 'a' : 'c', g, n: 7, sc: [1, 1, 0.7] }); }
  return p;
}
