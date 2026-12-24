import * as THREE from 'three';
import type { TimeOfDay } from '../game/types';
import { paint, toyMaterial } from './material';
import { mixHex } from './patterns';

type Kind = 'city' | 'sea';
const SKY = { day: ['#63bdf8', '#dff4ff', '#fff6e4'], sunset: ['#8f78e0', '#ffa3a6', '#ffd79a'], night: ['#15143f', '#3a3288', '#7d5fb4'] };
const FAR = { day: '#c3daf3', sunset: '#d99ac2', night: '#3f3a80' }; const MID = { day: '#a4c2ec', sunset: '#b57cb8', night: '#332f72' };
const NEAR = { day: ['#ffb9a0', '#ffd98a', '#a9b9f0', '#ff9ec4', '#93dcc4', '#c6b2f2', '#fff0dc'], sunset: ['#d0708c', '#e59068', '#8f68ba', '#cc5f90', '#7f76c2', '#a65fa6', '#f0a878'], night: ['#4a3a86', '#5e4190', '#37408c', '#69417f', '#3f4a90', '#53358a', '#2f3a7c'] };
const rnd = (i: number, k = 1): number => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };

function sky(x: CanvasRenderingContext2D, W: number, U: number, y0: number, time: TimeOfDay): void {
  const g = x.createLinearGradient(0, Math.max(0, y0 - U * 0.62), 0, y0); const S = SKY[time]; g.addColorStop(0, S[0]!); g.addColorStop(0.7, S[1]!); g.addColorStop(1, S[2]!); x.fillStyle = g; x.fillRect(0, 0, W, y0 + 2);
  const disc = (u: number, v: number, r: number, c: string): void => { x.fillStyle = c; x.beginPath(); x.arc(u, v, r, 0, 7); x.fill(); }; const cx = W * 0.62; const up = (f: number): number => y0 - Math.min(y0 * (1 - f), U * 0.3);
  if (time === 'night') { for (let i = 0; i < W / 11; i++) { x.globalAlpha = 0.45 + rnd(i, 3) * 0.55; const r = i % 6 ? U * 0.0022 : U * 0.004; disc(rnd(i) * W, rnd(i, 2) * y0 * 0.85, r, '#fff6d8'); } x.globalAlpha = 1; const r = U * 0.055; x.globalAlpha = 0.16; disc(cx, up(0.42), r * 1.9, '#d8ccff'); x.globalAlpha = 1; disc(cx, up(0.42), r, '#fff4cc'); x.globalAlpha = 0.5; for (const [a, b, q] of [[-0.3, -0.2, 0.2], [0.25, 0.3, 0.26], [0.3, -0.35, 0.13]] as const) disc(cx + a * r, up(0.42) + b * r, r * q, '#f2dca0'); x.globalAlpha = 1; return; }
  const sy = time === 'day' ? up(0.35) : y0 - Math.min(y0 * 0.16, U * 0.13); x.globalAlpha = 0.28; disc(cx, sy, U * 0.1, '#fff3c0'); x.globalAlpha = 1; disc(cx, sy, U * 0.055, time === 'day' ? '#fff6c4' : '#fff0b0');
  x.fillStyle = time === 'day' ? '#ffffff' : '#ffc9c4'; for (let i = 0; i * U * 0.62 < W + U; i++) { const u = i * U * 0.62 + rnd(i, 9) * U * 0.3; const v = y0 * (0.2 + rnd(i, 5) * 0.45); const k = U * (0.045 + rnd(i, 6) * 0.03); for (const [a, b, r] of [[-1.3, 0.25, 0.62], [-0.4, -0.2, 0.95], [0.6, 0.05, 0.8], [1.4, 0.3, 0.5]] as const) disc(u + a * k, v + b * k, r * k, x.fillStyle as string); x.fillRect(u - 1.75 * k, v + 0.35 * k, 3.5 * k, 0.5 * k); }
}
/** One row of buildings with lit windows. */
function row(x: CanvasRenderingContext2D, W: number, base: number, H: number, unit: number, tall: number, cols: string[], time: TimeOfDay, seed: number, windows: boolean): void {
  const lit = time === 'day' ? '#ffffff' : '#ffe58a'; let u = -unit * rnd(seed);
  for (let i = 0; u < W; i++) {
    const w = unit * (0.7 + rnd(i, seed) * 0.7); const h = tall * (0.45 + rnd(i, seed + 1) * 0.75); const y = base - h; const c = cols[Math.floor(rnd(i, seed + 2) * cols.length) % cols.length]!; const kind = Math.floor(rnd(i, seed + 3) * 5); x.fillStyle = c;
    x.beginPath(); x.roundRect(u, y, w, H - y, kind === 0 ? [w / 2, w / 2, 0, 0] : [w * 0.1, w * 0.1, 0, 0]); x.fill();
    if (kind === 1) { x.fillRect(u + w * 0.2, y - h * 0.1, w * 0.6, h * 0.12); x.fillRect(u + w * 0.47, y - h * 0.26, w * 0.06, h * 0.2); } if (kind === 2) { x.beginPath(); x.moveTo(u, y + 2); x.lineTo(u + w / 2, y - w * 0.55); x.lineTo(u + w, y + 2); x.fill(); }
    if (windows) {
      x.fillStyle = mixHex(c, '#ffffff', 0.22); if (kind > 2) x.fillRect(u, y + w * 0.12, w, w * 0.07);
      const n = Math.max(2, Math.round(w / unit * 4)); const s = w / (n + 0.4); x.fillStyle = lit; for (let a = 0; a < n; a++) for (let b = 0; y + w * (kind === 0 ? 0.55 : 0.32) + b * s * 1.35 < H; b++) { const on = rnd(i * 37 + a * 7 + b * 13, seed) < 0.62; x.globalAlpha = time === 'day' ? 0.7 : on ? (time === 'night' ? 0.95 : 0.8) : 0.13; x.fillRect(u + s * (0.42 + a), y + w * (kind === 0 ? 0.55 : 0.32) + b * s * 1.35, s * 0.56, s * 0.78); } x.globalAlpha = 1;
    }
    u += w * 1.03;
  }
}
/** Paints what is far away: a big bright city, or the sea. `horizon` is how far down the sky reaches, 0 to 1. `U` is the size of things. */
export function paintVista(c: HTMLCanvasElement, kind: Kind, time: TimeOfDay, W: number, H: number, horizon: number, U = H): void {
  c.width = W; c.height = H; const x = c.getContext('2d')!; const y0 = H * horizon; const night = time === 'night'; sky(x, W, U, y0 + (kind === 'city' ? U * 0.1 : 0), time);
  if (kind === 'city') {
    row(x, W, y0 + U * 0.05, H, U * 0.05, U * 0.17, [FAR[time]], time, 11, false);
    // A river with a long bridge, between the far side and this one.
    const g = x.createLinearGradient(0, y0 + U * 0.05, 0, y0 + U * 0.16); const wc = { day: ['#a9def7', '#74c3ee'], sunset: ['#ffc09a', '#c47ab8'], night: ['#4d479c', '#2a2766'] }[time]; g.addColorStop(0, wc[0]!); g.addColorStop(1, wc[1]!); x.fillStyle = g; x.fillRect(0, y0 + U * 0.05, W, U * 0.2);
    x.fillStyle = night ? '#ffe9a8' : '#ffffff'; x.globalAlpha = 0.55; for (let i = 0; i < W / 14; i++) x.fillRect(rnd(i, 21) * W, y0 + U * (0.055 + rnd(i, 22) * 0.09), U * (0.008 + rnd(i, 23) * 0.02), U * 0.0025); x.globalAlpha = 1;
    x.strokeStyle = night ? '#ff9ec4' : time === 'sunset' ? '#a3506f' : '#ff8f87'; x.lineCap = 'round'; const by = y0 + U * 0.075; const L = U * 0.42; x.lineWidth = U * 0.009; x.beginPath(); x.moveTo(0, by); x.lineTo(W, by); x.stroke();
    for (let i = 0; i * L < W + L; i++) { const u = i * L; x.lineWidth = U * 0.012; x.beginPath(); x.moveTo(u, by + U * 0.04); x.lineTo(u, by - U * 0.115); x.stroke(); x.lineWidth = U * 0.004; x.beginPath(); x.moveTo(u, by - U * 0.11); x.quadraticCurveTo(u + L / 2, by + U * 0.075, u + L, by - U * 0.11); x.stroke(); x.lineWidth = U * 0.002; for (let k = 1; k < 12; k++) { const f = k / 12; const v = by - U * 0.11 + U * 0.185 * 2 * f * (1 - f); x.beginPath(); x.moveTo(u + f * L, v); x.lineTo(u + f * L, by); x.stroke(); } if (night) { x.fillStyle = '#fff1b8'; for (let k = 0; k < 12; k++) { const f = k / 12; x.beginPath(); x.arc(u + f * L, by - U * 0.11 + U * 0.185 * 2 * f * (1 - f), U * 0.004, 0, 7); x.fill(); } } }
    row(x, W, y0 + U * 0.2, H, U * 0.075, U * 0.2, [MID[time], mixHex(MID[time], FAR[time], 0.5)], time, 31, true);
    x.fillStyle = { day: '#7fd1a0', sunset: '#7f8f98', night: '#2f5a72' }[time]; for (let i = 0; i * U * 0.05 < W; i++) { x.beginPath(); x.arc(i * U * 0.05, y0 + U * (0.2 + rnd(i, 41) * 0.02), U * 0.04, 0, 7); x.fill(); }
    row(x, W, y0 + U * 0.36, H, U * 0.14, U * 0.3, NEAR[time], time, 51, true);
    const m0 = y0 + U * 0.5; if (H - m0 > U * 0.2) { const m = x.createLinearGradient(0, m0, 0, H); const mc = { day: '#dcecff', sunset: '#e8a0b4', night: '#4b3f98' }[time]; m.addColorStop(0, `${mc}00`); m.addColorStop(0.6, `${mc}e6`); m.addColorStop(1, mc); x.fillStyle = m; x.fillRect(0, m0, W, H - m0); }
    return;
  }
  const S = { day: ['#8fdcf2', '#3fb4dc', '#2f9ccc'], sunset: ['#ffb99a', '#c777b0', '#7f5fb0'], night: ['#6a62b8', '#2f3f8e', '#1f2a66'] }[time]; const g = x.createLinearGradient(0, y0, 0, H); g.addColorStop(0, S[0]!); g.addColorStop(0.25, S[1]!); g.addColorStop(1, S[2]!); x.fillStyle = g; x.fillRect(0, y0, W, H - y0);
  // Glitter under the sun or moon, then long soft waves.
  for (let i = 0; i < W * 0.3; i++) { const v = rnd(i, 61) ** 1.5; const near = Math.abs(rnd(i, 62) - 0.5) * 2; const u = W * 0.62 + (rnd(i, 63) < 0.5 ? -1 : 1) * near * U * (0.06 + v * 0.2); x.fillStyle = night ? '#fff1c8' : '#fff7dc'; x.globalAlpha = 0.7 * (1 - near) * (time === 'day' ? 0.7 : 1); x.fillRect(u, y0 + v * (H - y0), U * (0.01 + v * 0.03), U * (0.002 + v * 0.004)); }
  x.fillStyle = '#ffffff'; for (let i = 0; i < W / 5; i++) { const v = rnd(i, 71) ** 1.4; x.globalAlpha = night ? 0.12 : 0.26; x.beginPath(); x.roundRect(rnd(i, 72) * W, y0 + U * 0.01 + v * (H - y0), U * (0.02 + v * 0.09), U * (0.002 + v * 0.006), U * 0.004); x.fill(); } x.globalAlpha = 1;
  // Green hills with a lighthouse, and sails.
  const land = { day: ['#8fd6a8', '#6cc394'], sunset: ['#a87aa8', '#8a6a9e'], night: ['#35427e', '#2a366c'] }[time]; for (const [k, a, b, h] of [[0, -0.2, 0.75, 0.085], [1, -0.3, 0.5, 0.06]] as const) { x.fillStyle = land[k]!; x.beginPath(); x.ellipse(a * U + b * U * 0.5, y0 + 1, b * U, h * U, 0, Math.PI, 0); x.fill(); }
  const lx = U * 0.42; const ly = y0 - U * 0.055; const t = U * 0.014; for (let i = 0; i < 4; i++) { x.fillStyle = i % 2 ? '#ff6b7f' : '#fffaf6'; x.fillRect(lx - t * (1.15 - i * 0.1), ly - U * 0.022 * (i + 1), t * (2.3 - i * 0.2), U * 0.0225); } x.fillStyle = time === 'day' ? '#ffd95e' : '#fff1b8'; x.fillRect(lx - t * 0.7, ly - U * 0.106, t * 1.4, U * 0.02); x.fillStyle = '#ff6b7f'; x.beginPath(); x.moveTo(lx - t, ly - U * 0.105); x.lineTo(lx, ly - U * 0.128); x.lineTo(lx + t, ly - U * 0.105); x.fill(); if (night) { x.globalAlpha = 0.2; x.fillStyle = '#fff1b8'; x.beginPath(); x.moveTo(lx, ly - U * 0.096); x.lineTo(lx + U * 0.6, ly - U * 0.2); x.lineTo(lx + U * 0.6, ly - U * 0.08); x.fill(); x.globalAlpha = 1; }
  for (let i = 0; U * (0.95 + i * 0.85) < W; i++) { const u = U * (0.95 + i * 0.85); const k = U * (0.05 + rnd(i, 81) * 0.03); const v = y0 + U * (0.02 + rnd(i, 82) * 0.05); x.fillStyle = ['#fffaf6', '#ff9ec4', '#ffd95e', '#9be8cc'][i % 4]!; x.beginPath(); x.moveTo(u, v - k * 1.5); x.lineTo(u, v - k * 0.12); x.lineTo(u + k * 0.9, v - k * 0.12); x.fill(); x.fillStyle = '#ffffff'; x.beginPath(); x.moveTo(u - k * 0.08, v - k * 1.25); x.lineTo(u - k * 0.08, v - k * 0.12); x.lineTo(u - k * 0.6, v - k * 0.12); x.fill(); x.fillStyle = ['#ff6b7f', '#5a9bf0', '#9a72e8', '#ff9d4d'][i % 4]!; x.beginPath(); x.moveTo(u - k * 0.7, v); x.lineTo(u + k, v); x.lineTo(u + k * 0.7, v + k * 0.26); x.lineTo(u - k * 0.45, v + k * 0.26); x.fill(); }
}
/** The far view behind a home: one big painted sheet, painted again when the time changes. */
export class Vista {
  readonly mesh: THREE.Mesh; private canvas = document.createElement('canvas'); private map = new THREE.CanvasTexture(this.canvas); private mat: THREE.ShaderMaterial; private time: TimeOfDay | null = null;
  constructor(readonly kind: Kind, x: number, z: number, wide: number, low: number, high: number, private level: number) {
    this.map.colorSpace = THREE.NoColorSpace; this.mat = toyMaterial({ map: this.map, glow: true }); this.mesh = new THREE.Mesh(paint(new THREE.PlaneGeometry(wide, high - low), '#ffffff'), this.mat); this.mesh.position.set(x, (low + high) / 2, z); this.mesh.renderOrder = -5; this.high = high; this.low = low;
  }
  private high: number; private low: number;
  look(t: TimeOfDay): void { if (t === this.time) return; this.time = t; const g = (this.mesh.geometry as THREE.PlaneGeometry).parameters; const W = 2048; const H = Math.round(W * g.height / g.width); paintVista(this.canvas, this.kind, t, W, H, (this.high - this.level) / (this.high - this.low), W / g.width * 14); this.map.dispose(); this.map.needsUpdate = true; }
  dispose(): void { this.mesh.geometry.dispose(); this.map.dispose(); this.mat.dispose(); this.mesh.removeFromParent(); }
}
