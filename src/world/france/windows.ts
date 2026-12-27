import * as THREE from 'three';
import type { Season, TimeOfDay, Vec3 } from '../../game/types';
import { store } from '../../store';
import { viewMaterial } from '../../view/openings';
import { mixHex } from '../../view/patterns';
import type { Place } from '../world';

/* What is outside the windows of the rooms in Paris, painted at the right time of day: the great avenue with the arch at its end, and the steps up the hill. */
type X = CanvasRenderingContext2D; type Pt = [number, number];
const LEAF: Record<Season, [string, string]> = { spring: ['#7cc06a', '#a5d982'], summer: ['#5aa75c', '#83c76c'], autumn: ['#dd8f3c', '#f2b552'], winter: ['#b9a7ab', '#d8ccd0'] };
const rnd = (i: number): number => { const s = Math.sin(i * 127.1 + 3.7) * 43758.5453; return s - Math.floor(s); };
const shade = (t: TimeOfDay) => (c: string, k = 0): string => mixHex(mixHex(c, { day: '#ffffff', sunset: '#e5805f', night: '#20265e' }[t], { day: 0, sunset: 0.24, night: 0.64 }[t]), { day: '#dcefff', sunset: '#ffc2a0', night: '#3b3a86' }[t], k);
const poly = (x: X, c: string, p: Pt[]): void => { x.fillStyle = c; x.beginPath(); p.forEach(([u, v], i) => (i ? x.lineTo(u, v) : x.moveTo(u, v))); x.fill(); };
const disc = (x: X, c: string, u: number, v: number, r: number): void => { x.fillStyle = c; x.beginPath(); x.arc(u, v, r, 0, 7); x.fill(); };
function sky(x: X, W: number, y0: number, t: TimeOfDay, sun: Pt): void {
  const g = x.createLinearGradient(0, 0, 0, y0); const S = { day: ['#5fb4f2', '#d9f0ff'], sunset: ['#8a78d6', '#ffbf8c'], night: ['#14153f', '#5a4aa0'] }[t]; g.addColorStop(0, S[0]!); g.addColorStop(1, S[1]!); x.fillStyle = g; x.fillRect(0, 0, W, y0 * 2.2);
  if (t === 'night') { for (let i = 0; i < 60; i++) disc(x, '#fff3cf', rnd(i) * W, rnd(i + 80) * y0 * 0.8, 0.8 + rnd(i + 9) * 1.4); disc(x, '#fff4cc', ...sun, W * 0.022); return; }
  x.globalAlpha = 0.35; disc(x, '#fff3c0', ...sun, W * 0.07); x.globalAlpha = 1; disc(x, '#fff4c2', ...sun, W * 0.038); x.fillStyle = t === 'day' ? '#ffffff' : '#ffd2c2';
  for (let i = 0; i < 4; i++) { const u = (i + 0.3 + rnd(i) * 0.4) * W / 4; const v = y0 * (0.14 + rnd(i + 5) * 0.36); const k = W * 0.02; for (const [a, b, r] of [[-1.4, 0.2, 0.7], [-0.4, -0.3, 1], [0.7, 0, 0.85], [1.5, 0.3, 0.5]] as const) disc(x, x.fillStyle as string, u + a * k, v + b * k, r * k); }
}
function glow(x: X, u: number, v: number, r: number, c = '#ffd27a'): void { const g = x.createRadialGradient(u, v, 0, u, v, r); g.addColorStop(0, c); g.addColorStop(1, `${c.slice(0, 7)}00`); x.fillStyle = g; x.fillRect(u - r, v - r, r * 2, r * 2); }

/** Along the avenue: two rows of trees, stone houses with grey roofs, and the arch. */
function avenue(x: X, W: number, H: number, t: TimeOfDay, s: Season): void {
  const vx = W * 0.5; const y0 = H * 0.66; const f = H * 0.62; const c = shade(t); const lit = t !== 'day'; const P = (X: number, Y: number, Z: number): Pt => [vx + X * f / Z, y0 - (Y - 1.7) * f / Z];
  sky(x, W, y0, t, [W * 0.63, H * 0.2]);
  // The arch, drawn a little nearer than it is.
  const aw = W * 0.23; const ah = aw * 1.04; const L = vx - aw / 2; const T = y0 - ah; const st = c('#f3dfb8', 0.12); const dk = c('#d3b583', 0.12);
  x.fillStyle = st; x.fillRect(L, T, aw, ah); x.fillStyle = dk; x.fillRect(L - aw * 0.03, T + ah * 0.17, aw * 1.06, ah * 0.045); x.fillRect(L - aw * 0.02, T - ah * 0.02, aw * 1.04, ah * 0.035); x.fillRect(L, T + ah * 0.4, aw, ah * 0.025); for (let i = 0; i < 12; i++) x.fillRect(L + aw * (0.045 + i * 0.079), T + ah * 0.055, aw * 0.035, ah * 0.085);
  for (const q of [-1, 1]) { x.fillRect(vx + q * aw * 0.345 - aw * 0.075, T + ah * 0.47, aw * 0.15, ah * 0.36); x.fillRect(vx + q * aw * 0.345 - aw * 0.06, T + ah * 0.25, aw * 0.12, ah * 0.11); }
  x.fillStyle = lit ? '#ffc978' : c('#bcd9ee', 0.3); x.beginPath(); x.moveTo(vx - aw * 0.165, y0); x.lineTo(vx - aw * 0.165, T + ah * 0.6); x.arc(vx, T + ah * 0.6, aw * 0.165, Math.PI, 0); x.lineTo(vx + aw * 0.165, y0); x.fill(); x.strokeStyle = dk; x.lineWidth = aw * 0.022; x.stroke(); if (lit) glow(x, vx, y0 - ah * 0.2, aw * 0.75, '#ffc87055');
  // Pavement and road.
  poly(x, c('#efdfc8'), [P(-60, 0, 90), P(60, 0, 90), [W * 1.6, H], [W * 1.6, H * 1.2], [-W * 0.6, H * 1.2], [-W * 0.6, H]]); poly(x, c('#a9a3b8'), [P(-7.5, 0, 90), P(7.5, 0, 90), P(7.5, 0, 2.4), P(-7.5, 0, 2.4)]);
  for (let z = 4; z < 80; z *= 1.35) poly(x, c('#fff8ec'), [P(-0.16, 0, z), P(0.16, 0, z), P(0.16, 0, z * 1.14), P(-0.16, 0, z * 1.14)]);
  // Houses: six floors, tall windows, a line of balconies, and roofs that lean back.
  for (const q of [-1, 1]) {
    const X = 15.5 * q; const near = 9; const far = 88; poly(x, c('#f7e6c9'), [P(X, 0, near), P(X, 19, near), P(X, 19, far), P(X, 0, far)]); poly(x, c('#7f8ca6'), [P(X, 19, near), P(X + q * 2, 23.5, near), P(X + q * 2, 23.5, far), P(X, 19, far)]);
    for (const [y, h] of [[4.3, 0.35], [7.4, 0.5], [16.2, 0.5], [18.8, 0.5]] as const) poly(x, c(h > 0.4 ? '#cfae7c' : '#e6cda4'), [P(X, y, near), P(X, y + h, near), P(X, y + h, far), P(X, y, far)]);
    let n = 0; for (let z = near; z < far; z += 3.1) { n++; const b = z + 1.5; poly(x, c(['#c23a4c', '#2f6f63', '#e2a63c', '#3a5fa8'][(n + (q > 0 ? 2 : 0)) % 4]!), [P(X, 3.9, z + 0.1), P(X - q * 1.6, 2.9, z + 0.1), P(X - q * 1.6, 2.9, z + 2.8), P(X, 3.9, z + 2.8)]); for (let j = 0; j < 6; j++) { const y = j ? 2.1 + j * 2.9 : 0.4; const on = lit && rnd(n * 7 + j * 3 + q) > (t === 'night' ? 0.35 : 0.6); poly(x, on || (lit && !j) ? '#ffd98c' : c('#8fa9c4'), [P(X, y, z + 0.5), P(X, y + (j ? 1.95 : 2.5), z + 0.5), P(X, y + (j ? 1.95 : 2.5), b + 0.3), P(X, y, b + 0.3)]); } poly(x, c('#f7e6c9'), [P(X + q * 0.7, 19.6, z + 0.6), P(X + q * 0.7, 21.6, z + 0.6), P(X + q * 0.7, 21.6, b), P(X + q * 0.7, 19.6, b)]); poly(x, lit ? '#ffd98c' : c('#8fa9c4'), [P(X + q * 0.6, 19.8, z + 0.8), P(X + q * 0.6, 21.2, z + 0.8), P(X + q * 0.6, 21.2, b - 0.2), P(X + q * 0.6, 19.8, b - 0.2)]); }
  }
  // Cars, then trees and lamps from far to near.
  for (const [X, z, k] of [[-2.4, 34, '#c23a4c'], [3.4, 26, '#fff3dc'], [-3.6, 17, '#7fa9c9'], [3, 11.5, '#e2b64c']] as const) { const [u, v] = P(X, 0, z); const m = f / z; x.fillStyle = c('#4a4560'); x.fillRect(u - m * 0.85, v - m * 0.35, m * 1.7, m * 0.35); x.fillStyle = c(k); x.beginPath(); x.roundRect(u - m * 0.95, v - m * 1.0, m * 1.9, m * 0.75, m * 0.2); x.roundRect(u - m * 0.7, v - m * 1.55, m * 1.4, m * 0.7, m * 0.3); x.fill(); x.fillStyle = lit ? '#ffe9b0' : c('#cfe6f2'); x.fillRect(u - m * 0.55, v - m * 1.4, m * 1.1, m * 0.38); for (const e of [-0.7, 0.7]) disc(x, X < 0 ? '#fff0b8' : '#ff6a5c', u + e * m, v - m * 0.65, m * 0.14); }
  const [g1, g2] = LEAF[s]; for (const z of [70, 52, 40, 31, 24, 18.5, 14, 10.6]) for (const q of [-1, 1]) { const [u, v] = P(10.4 * q, 0, z); const m = f / z; const far = Math.min(0.5, z / 120); x.fillStyle = c('#8a6a58', far); x.fillRect(u - m * 0.17, v - m * 4, m * 0.34, m * 4); for (const [a, b, r, k] of [[0, 6.2, 2.5, 0], [-1.3, 5, 1.8, 0], [1.3, 5, 1.8, 0], [-0.6, 7, 1.6, 1], [0.7, 6, 1.4, 1]] as const) disc(x, c(k ? g2 : g1, far), u + a * m, v - b * m, r * m); if (s === 'winter' && lit) for (let i = 0; i < 12; i++) disc(x, '#ffe6a8', u + (rnd(i) - 0.5) * m * 4.4, v - m * (4 + rnd(i + 30) * 4), Math.max(1, m * 0.1)); const [lu, lv] = P(8.2 * q, 0, z * 0.88); const n = f / (z * 0.88); x.fillStyle = c('#2f4a48'); x.fillRect(lu - n * 0.06, lv - n * 4.2, n * 0.12, n * 4.2); if (lit) glow(x, lu, lv - n * 4.4, n * 1.7); disc(x, lit ? '#fff0c0' : c('#fffaf0'), lu, lv - n * 4.4, n * 0.3); }
}
/** The hill: a long flight of steps with iron rails and lamps, houses with shutters, white domes at the top. */
function steps(x: X, W: number, H: number, t: TimeOfDay, s: Season): void {
  const c = shade(t); const lit = t !== 'day'; const m = W / 2; const top = H * 0.4; const [g1, g2] = LEAF[s]; sky(x, W, H * 0.45, t, [W * 0.2, H * 0.16]);
  // White domes.
  const dome = (u: number, r: number, y: number, h: number): void => { const w1 = c('#fff9ee', 0.1); const w2 = c('#dcd3d4', 0.15); x.fillStyle = w1; x.fillRect(u - r * 0.82, y, r * 1.64, h); x.fillStyle = w2; for (const i of [-0.5, 0, 0.5]) x.fillRect(u + i * r - r * 0.11, y + r * 0.3, r * 0.22, r * 0.6); x.fillStyle = w1; x.beginPath(); x.moveTo(u - r, y); x.bezierCurveTo(u - r * 1.05, y - r * 1.4, u - r * 0.3, y - r * 1.75, u, y - r * 2.05); x.bezierCurveTo(u + r * 0.3, y - r * 1.75, u + r * 1.05, y - r * 1.4, u + r, y); x.fill(); x.strokeStyle = w2; x.lineWidth = r * 0.07; x.beginPath(); for (const i of [-0.5, 0, 0.5]) { x.moveTo(u + i * r * 1.1, y); x.quadraticCurveTo(u + i * r * 1.1, y - r * 1.2, u, y - r * 1.95); } x.stroke(); x.fillStyle = w1; x.fillRect(u - r * 0.13, y - r * 2.45, r * 0.26, r * 0.5); };
  if (lit) glow(x, m, H * 0.26, W * 0.36, '#ffdf9e66'); dome(m - W * 0.115, W * 0.036, H * 0.26, H * 0.2); dome(m + W * 0.115, W * 0.036, H * 0.26, H * 0.2); dome(m, W * 0.066, H * 0.215, H * 0.24); x.fillStyle = c('#fff9ee', 0.1); x.fillRect(m - W * 0.15, H * 0.33, W * 0.3, H * 0.1); x.fillStyle = c('#c9bfc6', 0.1); for (const i of [-1, 0, 1]) { x.beginPath(); x.arc(m + i * W * 0.045, H * 0.385, W * 0.014, Math.PI, 0); x.lineTo(m + i * W * 0.045 + W * 0.014, H * 0.43); x.lineTo(m + i * W * 0.045 - W * 0.014, H * 0.43); x.fill(); }
  // The steps.
  const half = (v: number): number => W * (0.085 + 0.2 * ((v - top) / (H - top))); const N = 26; for (let i = 0; i < N; i++) { const a = (i / N) ** 1.45; const b = ((i + 1) / N) ** 1.45; const v = top + (H - top) * a; const u = top + (H - top) * b; x.fillStyle = c('#f0e0c8'); x.fillRect(m - half(v), v, half(v) * 2, u - v + 1); x.fillStyle = c('#c9b199'); x.fillRect(m - half(v), u - (u - v) * 0.42, half(v) * 2, (u - v) * 0.42); }
  // Houses climb with them.
  const wall = ['#f3c9a4', '#f7e3b8', '#e9b3a4', '#f5dcc4']; const shut = ['#4f7fb0', '#5e9a78', '#c2555c', '#6d7fae'];
  for (const q of [-1, 1]) for (let i = 2; i >= 0; i--) {
    const u0 = m + q * W * (0.115 + [0.21, 0.09, 0][i]!); const wide = W * [0.36, 0.15, 0.1][i]!; const hi = H * [0.03, 0.16, 0.25][i]!; const lo = H * [1.02, 0.78, 0.6][i]!; const k = (i + (q > 0 ? 1 : 0)) % 4; const L = q > 0 ? u0 : u0 - wide; x.fillStyle = c(wall[k]!, i * 0.08); x.fillRect(L, hi, wide, lo - hi); x.fillStyle = c('#7f8ca6', i * 0.08); x.fillRect(L - W * 0.008, hi - H * 0.045, wide + W * 0.016, H * 0.055); x.fillStyle = c('#c96f55'); x.fillRect(L + wide * 0.65, hi - H * 0.1, wide * 0.09, H * 0.06);
    const n = i ? 2 : 3; const ww = wide / n * 0.36; const hh = ww * 1.55; for (let r = 0; hi + H * 0.05 + r * hh * 1.75 + hh < lo; r++) for (let j = 0; j < n; j++) { const a = L + wide * (j + 0.5) / n; const v = hi + H * 0.05 + r * hh * 1.75; x.fillStyle = c('#fffaf0'); x.fillRect(a - ww * 0.58, v - ww * 0.08, ww * 1.16, hh + ww * 0.16); x.fillStyle = lit && rnd(r * 5 + j + i * 11 + q) > 0.35 ? '#ffd98c' : c('#9fc4dc'); x.fillRect(a - ww / 2, v, ww, hh); x.fillStyle = c('#fffaf0'); x.fillRect(a - ww * 0.05, v, ww * 0.1, hh); x.fillStyle = c(shut[k]!); for (const e of [-1, 1]) x.fillRect(a + e * ww * 0.86 - ww * 0.27, v - ww * 0.05, ww * 0.54, hh + ww * 0.1); x.fillStyle = c('#5aa75c'); x.fillRect(a - ww * 0.6, v + hh * 0.93, ww * 1.2, ww * 0.24); for (let b = 0; b < 4; b++) disc(x, c(b % 2 ? '#e8485e' : '#ff8fa8'), a + (b - 1.5) * ww * 0.32, v + hh * 0.94, ww * 0.15); }
  }
  // Trees, rails and lamps.
  for (const [q, v, r] of [[-1, 0.52, 0.05], [1, 0.56, 0.055]] as const) { const u = m + q * (half(v * H) + W * 0.03); x.fillStyle = c('#8a6a58'); x.fillRect(u - r * W * 0.08, v * H, r * W * 0.16, r * W * 2.2); for (const [a, b, k, g] of [[0, 0, 1, 0], [-0.7, 0.5, 0.75, 0], [0.7, 0.5, 0.75, 0], [-0.2, -0.3, 0.55, 1]] as const) disc(x, c(g ? g2 : g1), u + a * r * W, v * H + b * r * W, k * r * W); }
  x.strokeStyle = c('#2f3f52'); for (const e of [-1, 0, 1]) { x.lineWidth = W * 0.005; x.beginPath(); x.moveTo(m + e * half(top) * 0.98, top - H * 0.02); x.lineTo(m + e * half(H) * 0.98, H - H * 0.13); x.stroke(); for (let i = 1; i < 8; i++) { const v = top + (H - top) * (i / 8) ** 1.4; x.lineWidth = W * 0.003; x.beginPath(); x.moveTo(m + e * half(v) * 0.98, v); x.lineTo(m + e * half(v) * 0.98, v - H * (0.02 + 0.11 * (v - top) / (H - top))); x.stroke(); } }
  for (const v of [0.5, 0.66, 0.92]) for (const e of [-1, 1]) { const k = 0.04 + (v - 0.4) * 0.12; const u = m + e * half(v * H) * 1.04; const y = v * H; const h = k * W * 3; x.fillStyle = c('#2f3f52'); x.fillRect(u - k * W * 0.05, y - h, k * W * 0.1, h); if (lit) glow(x, u, y - h, k * W * 2.2); disc(x, lit ? '#fff0c0' : c('#fffaf0'), u, y - h - k * W * 0.2, k * W * 0.32); x.fillStyle = c('#2f3f52'); x.fillRect(u - k * W * 0.24, y - h - k * W * 0.62, k * W * 0.48, k * W * 0.12); }
}
const KIND = { avenue, steps };
/** Hangs the view behind a window: its middle, how wide and high. It changes with the time of day, and goes when she leaves. */
export function outside(p: Place, kind: keyof typeof KIND, [x, y, z]: Vec3, wide: number, high: number): void {
  const W = 1024; const H = Math.round(W * high / wide); const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const map = new THREE.CanvasTexture(cv); map.colorSpace = THREE.NoColorSpace; const mat = viewMaterial(map); const geo = new THREE.PlaneGeometry(wide, high); geo.setAttribute('color', new THREE.BufferAttribute(new Uint8Array(16).fill(255), 4, true)); const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); p.built.root.add(m);
  let was: TimeOfDay | null = null; p.each(() => { const t = store.get().time; if (t === was) return; was = t; const c = cv.getContext('2d')!; c.save(); KIND[kind](c, W, H, t, store.get().season); c.restore(); map.needsUpdate = true; }); p.leave(() => { geo.dispose(); mat.dispose(); map.dispose(); });
}
