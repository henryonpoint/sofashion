import * as THREE from 'three';
import type { TimeOfDay } from '../game/types';
import { calm } from './calm';
import { paint, world } from './material';
import { mixHex } from './patterns';
import { resolveColor } from './shapes';
import { air, city } from './skyline';

export type Kind = 'city' | 'sea' | 'country' | 'garden' | 'skyline';
const SKY = { day: ['#63bdf8', '#dff4ff', '#fff6e4'], sunset: ['#8f78e0', '#ffa3a6', '#ffd79a'], night: ['#15143f', '#3a3288', '#7d5fb4'] };
const FAR = { day: '#c3daf3', sunset: '#d99ac2', night: '#3f3a80' }; const MID = { day: '#a4c2ec', sunset: '#b57cb8', night: '#332f72' };
const NEAR = { day: ['#ffb9a0', '#ffd98a', '#a9b9f0', '#ff9ec4', '#93dcc4', '#c6b2f2', '#fff0dc'], sunset: ['#d0708c', '#e59068', '#8f68ba', '#cc5f90', '#7f76c2', '#a65fa6', '#f0a878'], night: ['#4a3a86', '#5e4190', '#37408c', '#69417f', '#3f4a90', '#53358a', '#2f3a7c'] };
const rnd = (i: number, k = 1): number => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };

function heaven(x: CanvasRenderingContext2D, W: number, U: number, y0: number, time: TimeOfDay): void {
  const g = x.createLinearGradient(0, Math.max(0, y0 - U * 0.62), 0, y0); const S = SKY[time]; g.addColorStop(0, S[0]!); g.addColorStop(0.7, S[1]!); g.addColorStop(1, S[2]!); x.fillStyle = g; x.fillRect(0, 0, W, y0 + W);
  const disc = (u: number, v: number, r: number, c: string): void => { x.fillStyle = c; x.beginPath(); x.arc(u, v, r, 0, 7); x.fill(); }; const cx = W * 0.62; const up = (f: number): number => y0 - Math.min(y0 * (1 - f), U * 0.3);
  if (time === 'night') { for (let i = 0; i < W / 11; i++) { x.globalAlpha = 0.45 + rnd(i, 3) * 0.55; const r = i % 6 ? U * 0.0022 : U * 0.004; disc(rnd(i) * W, rnd(i, 2) * y0 * 0.85, r, '#fff6d8'); } x.globalAlpha = 1; const r = U * 0.055; x.globalAlpha = 0.16; disc(cx, up(0.42), r * 1.9, '#d8ccff'); x.globalAlpha = 1; disc(cx, up(0.42), r, '#fff4cc'); x.globalAlpha = 0.5; for (const [a, b, q] of [[-0.3, -0.2, 0.2], [0.25, 0.3, 0.26], [0.3, -0.35, 0.13]] as const) disc(cx + a * r, up(0.42) + b * r, r * q, '#f2dca0'); x.globalAlpha = 1; return; }
  const sy = time === 'day' ? up(0.35) : y0 - Math.min(y0 * 0.16, U * 0.13); x.globalAlpha = 0.28; disc(cx, sy, U * 0.1, '#fff3c0'); x.globalAlpha = 1; disc(cx, sy, U * 0.055, time === 'day' ? '#fff6c4' : '#fff0b0');
}
/** Soft clouds. They repeat without a seam, so they can drift by for ever. */
function clouds(x: CanvasRenderingContext2D, W: number, U: number, y0: number, time: TimeOfDay): void {
  if (time === 'night') return; const n = Math.max(2, Math.round(W / (U * 0.62))); const S = W / n; x.fillStyle = time === 'day' ? '#ffffff' : '#ffc9c4'; const puff = (u: number, v: number, r: number): void => { x.beginPath(); x.arc(u, v, r, 0, 7); x.fill(); };
  for (let i = 0; i < n; i++) for (const o of [-W, 0, W]) { const u = i * S + rnd(i, 9) * S * 0.5 + o; const v = y0 - Math.min(y0 * 0.85, U * (0.13 + rnd(i, 5) * 0.34)); const k = U * (0.045 + rnd(i, 6) * 0.03); for (const [a, b, r] of [[-1.3, 0.25, 0.62], [-0.4, -0.2, 0.95], [0.6, 0.05, 0.8], [1.4, 0.3, 0.5]] as const) puff(u + a * k, v + b * k, r * k); x.fillRect(u - 1.75 * k, v + 0.35 * k, 3.5 * k, 0.5 * k); }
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
/** Rolling fields with hedges, trees, a mill and a red barn, in the colors of the season. */
function country(x: CanvasRenderingContext2D, W: number, H: number, y0: number, U: number, time: TimeOfDay): void {
  const far = { day: '#cfe9ff', sunset: '#f2a08f', night: '#3a3a86' }[time]; const dim = { day: 0, sunset: 0.3, night: 0.62 }[time]; const tone = (c: string, k: number): string => mixHex(mixHex(resolveColor(c, []), { day: '#ffffff', sunset: '#c86a7c', night: '#23265e' }[time], dim), far, k);
  const hill = (base: number, h: number, wave: number, seed: number) => (u: number): number => base - h * (0.5 + 0.5 * Math.sin(u / wave + seed)) - h * 0.35 * Math.sin(u / wave * 2.3 + seed * 2);
  const fillHill = (f: (u: number) => number, c: string): void => { x.fillStyle = c; x.beginPath(); x.moveTo(0, H); for (let u = 0; u <= W + 8; u += 8) x.lineTo(u, f(u)); x.lineTo(W, H); x.fill(); };
  const tree = (u: number, v: number, r: number, c: string, d: string): void => { x.fillStyle = tone('woodd', 0.1); x.fillRect(u - r * 0.12, v - r * 0.9, r * 0.24, r); for (const [a, b, k] of [[0, -1.7, 0.9], [-0.55, -1.2, 0.65], [0.55, -1.15, 0.65]] as const) { x.fillStyle = a > 0 ? d : c; x.beginPath(); x.arc(u + a * r, v + b * r, k * r, 0, 7); x.fill(); } };
  fillHill(hill(y0 + U * 0.02, U * 0.13, U * 0.36, 1), tone('grass2', 0.62)); fillHill(hill(y0 + U * 0.05, U * 0.09, U * 0.25, 4), tone('grass', 0.42));
  // Fields like a quilt on the middle hills.
  const mid = hill(y0 + U * 0.13, U * 0.085, U * 0.42, 2.4); fillHill(mid, tone('grass2', 0.2)); const quilt = ['grass', '#ffe08a', 'hedge', '#cdb1ff', 'grass', '#ffc4a0'];
  for (let i = 0; i * U * 0.3 < W + U; i++) { const u = i * U * 0.3; const w = U * 0.21; const c = tone(quilt[i % quilt.length]!, 0.18); x.save(); x.beginPath(); x.moveTo(u, mid(u) + U * 0.014); x.lineTo(u + w, mid(u + w) + U * 0.014); x.lineTo(u + w * 1.25, mid(u + w) + U * 0.09); x.lineTo(u - w * 0.12, mid(u) + U * 0.09); x.closePath(); x.fillStyle = c; x.fill(); x.clip(); x.strokeStyle = mixHex(c, '#4a3a5e', 0.1); x.lineWidth = U * 0.005; for (let k = 0; k < 9; k++) { x.beginPath(); x.moveTo(u + w * k / 8, y0 - U * 0.1); x.lineTo(u - w * 0.12 + w * 1.4 * k / 8, y0 + U * 0.3); x.stroke(); } x.restore(); }
  for (let i = 0; i * U * 0.1 < W; i++) { const u = i * U * 0.1 + rnd(i, 91) * U * 0.05; if (rnd(i, 92) < 0.55) tree(u, mid(u) + U * 0.012, U * (0.012 + rnd(i, 93) * 0.008), tone('tree', 0.25), tone('tree2', 0.25)); }
  // A mill on the hill, and a barn with lit windows in the evening.
  const lit = time === 'day' ? '#ffffff' : '#ffe58a'; for (let i = 0; U * (0.7 + i * 2.1) < W; i++) { const u = U * (0.7 + i * 2.1); const v = mid(u) + U * 0.012; const k = U * 0.05; x.fillStyle = tone('#fff4e6', 0.1); x.beginPath(); x.moveTo(u - k * 0.5, v); x.lineTo(u - k * 0.32, v - k * 1.7); x.lineTo(u + k * 0.32, v - k * 1.7); x.lineTo(u + k * 0.5, v); x.fill(); x.fillStyle = tone('#ff8fb8', 0.1); x.beginPath(); x.arc(u, v - k * 1.7, k * 0.36, Math.PI, 0); x.fill(); x.strokeStyle = tone('#a86a45', 0); x.lineWidth = k * 0.13; for (const a of [0.5, 2.07]) { x.beginPath(); x.moveTo(u - Math.cos(a) * k * 1.2, v - k * 1.7 - Math.sin(a) * k * 1.2); x.lineTo(u + Math.cos(a) * k * 1.2, v - k * 1.7 + Math.sin(a) * k * 1.2); x.stroke(); } }
  for (let i = 0; U * (1.75 + i * 2.3) < W; i++) { const u = U * (1.75 + i * 2.3); const v = mid(u) + U * 0.02; const k = U * 0.06; x.fillStyle = tone('#e2574c', 0.08); x.fillRect(u - k, v - k * 0.9, k * 2, k * 0.95); x.fillStyle = tone('#8a7fae', 0.08); x.beginPath(); x.moveTo(u - k * 1.15, v - k * 0.85); x.lineTo(u - k * 0.6, v - k * 1.5); x.lineTo(u + k * 0.6, v - k * 1.5); x.lineTo(u + k * 1.15, v - k * 0.85); x.fill(); x.fillStyle = lit; x.fillRect(u - k * 0.7, v - k * 0.6, k * 0.32, k * 0.3); x.fillRect(u + k * 0.4, v - k * 0.6, k * 0.32, k * 0.3); }
  const near = hill(y0 + U * 0.27, U * 0.06, U * 0.55, 0.6); fillHill(near, tone('grass', 0.06)); for (let i = 0; i * U * 0.16 < W; i++) { const u = i * U * 0.16 + rnd(i, 95) * U * 0.09; if (rnd(i, 96) < 0.7) tree(u, near(u) + U * 0.01, U * (0.026 + rnd(i, 97) * 0.014), tone('tree', 0.06), tone('tree2', 0.06)); }
  x.globalAlpha = 0.5; x.fillStyle = tone('grass2', 0); for (let i = 0; i < W / 26; i++) { x.beginPath(); x.ellipse(rnd(i, 98) * W, y0 + U * (0.36 + rnd(i, 99) ** 2 * 1.4), U * 0.05, U * 0.008, 0, 0, 7); x.fill(); } x.globalAlpha = 1;
}
/** Over the garden: old trees, neighboring roofs with lit windows, a clipped hedge, a flower border and the lawn. */
function garden(x: CanvasRenderingContext2D, W: number, H: number, y0: number, U: number, time: TimeOfDay): void {
  const dim = { day: 0, sunset: 0.32, night: 0.66 }[time]; const air = { day: '#dcebf0', sunset: '#eba596', night: '#3b3b82' }[time];
  const tone = (c: string, k: number): string => mixHex(mixHex(resolveColor(c, []), { day: '#ffffff', sunset: '#a85f6e', night: '#20244f' }[time], dim), air, k);
  const crown = (u: number, v: number, r: number, k: number, seed: number): void => {
    x.fillStyle = tone('#6d5647', k); x.beginPath(); x.moveTo(u - r * 0.11, v); x.lineTo(u - r * 0.06, v - r * 1.3); x.lineTo(u + r * 0.06, v - r * 1.3); x.lineTo(u + r * 0.11, v); x.fill();
    for (let pass = 0; pass < 3; pass++) { x.fillStyle = tone(mixHex(resolveColor(pass === 1 ? 'tree' : 'tree2', []), ['#2f5a45', '#5d8a5c', '#f3efb0'][pass]!, [0.45, 0.22, 0.22][pass]!), k); const n = [15, 13, 9][pass]!; for (let i = 0; i < n; i++) { const a = rnd(i + pass * 31, seed) * 6.28; const d = Math.sqrt(rnd(i + pass * 17, seed + 1)) * r * [0.78, 0.68, 0.55][pass]!; x.beginPath(); x.ellipse(u + Math.cos(a) * d * 1.05 - pass * r * 0.07, v - r * 1.62 + Math.sin(a) * d * 0.8 - pass * r * 0.13, r * [0.4, 0.3, 0.15][pass]!, r * [0.33, 0.24, 0.1][pass]!, 0, 0, 7); x.fill(); } }
  };
  const roof = (u: number, v: number, w: number, k: number, wall: string, tile: string, on: boolean): void => {
    x.fillStyle = tone(tile, k * 0.8); x.fillRect(u + w * 0.2, v - w * 0.8, w * 0.09, w * 0.36); x.fillStyle = tone(wall, k); x.fillRect(u - w * 0.46, v - w * 0.36, w * 0.92, w * 0.5);
    x.fillStyle = tone(tile, k); x.beginPath(); x.moveTo(u - w * 0.55, v - w * 0.34); x.lineTo(u - w * 0.3, v - w * 0.68); x.lineTo(u + w * 0.3, v - w * 0.68); x.lineTo(u + w * 0.55, v - w * 0.34); x.fill();
    for (const a of [-0.32, -0.09, 0.14]) { x.fillStyle = tone('#fbf8f1', k); x.fillRect(u + a * w - w * 0.012, v - w * 0.29, w * 0.174, w * 0.25); x.fillStyle = time === 'day' ? tone('#9fb9c4', k) : on ? '#ffdf9e' : tone('#6d7f94', k); x.fillRect(u + a * w, v - w * 0.278, w * 0.15, w * 0.226); }
  };
  for (let i = 0; i * U * 0.13 < W + U * 0.2; i++) crown(i * U * 0.13 + rnd(i, 101) * U * 0.06, y0 + U * 0.13, U * (0.1 + rnd(i, 102) * 0.04), 0.5, i + 3);
  for (let i = 0; U * (0.32 + i * 0.95) < W + U * 0.4; i++) roof(U * (0.32 + i * 0.95), y0 + U * 0.14, U * (0.44 + rnd(i, 104) * 0.08), 0.24, ['#f1eadf', '#d9cbb8', '#e7e2da'][i % 3]!, ['#5f6469', '#8c6a55', '#6f7378'][i % 3]!, i % 3 !== 1);
  for (let i = 0; U * (0.78 + i * 0.95) < W + U * 0.4; i++) crown(U * (0.78 + i * 0.95 + (rnd(i, 106) - 0.5) * 0.12), y0 + U * 0.27, U * (0.19 + rnd(i, 107) * 0.05), 0.1, i + 40);
  // A clipped hedge with a soft top, the border in front of it, then lawn with mowing stripes.
  const h0 = y0 + U * 0.13; const h1 = y0 + U * 0.3; x.fillStyle = tone(mixHex(resolveColor('hedge', []), '#3d6b4c', 0.4), 0.06); x.beginPath(); x.roundRect(-9, h0, W + 18, h1 - h0, U * 0.02); x.fill();
  for (let i = 0; i < W / U * 260; i++) { const v = rnd(i, 111); x.globalAlpha = 0.35; x.fillStyle = v < 0.4 ? tone('hedge', 0.16) : tone('#36614a', 0.02); x.beginPath(); x.arc(rnd(i, 110) * W, h0 + U * 0.01 + v * (h1 - h0 - U * 0.02), U * 0.008, 0, 7); x.fill(); } x.globalAlpha = 1;
  const l0 = y0 + U * 0.36; x.fillStyle = tone('grass2', 0.02); x.fillRect(0, h1 - 1, W, H - h1 + 1); x.fillStyle = tone('grass', 0.05); for (let i = 0; i * U * 0.24 < W + H; i++) { const u = i * U * 0.24; x.beginPath(); x.moveTo(u, l0); x.lineTo(u + U * 0.12, l0); x.lineTo(u + U * 0.12 - (H - l0) * 0.4, H); x.lineTo(u - (H - l0) * 0.4 - U * 0.03, H); x.fill(); }
  x.fillStyle = tone('#5f4a3d', 0.05); x.fillRect(0, h1, W, l0 - h1);
  for (let i = 0; i < W / U * 95; i++) { const u = rnd(i, 120) * W; const v = l0 - U * rnd(i, 121) * 0.02; const r = U * (0.022 + rnd(i, 122) * 0.016); x.fillStyle = tone(i % 2 ? '#6f9a63' : '#4f7f58', 0.05); x.beginPath(); x.ellipse(u, v - r, r * 1.1, r * 1.25, 0, 0, 7); x.fill(); }
  const bloom = ['#fbf7ee', '#c9b6dd', '#f1c9c4', '#fbf7ee', '#8f8ac0', '#e7a7a0']; for (let i = 0; i < W / U * 210; i++) { const patch = Math.floor(rnd(i, 130) * W / (U * 0.17)); const u = (patch + 0.1 + rnd(i, 131) * 0.8) * U * 0.17; const c = bloom[patch % bloom.length]!; const tallOne = patch % 3 === 1; x.fillStyle = tone(c, 0.02); x.beginPath(); x.ellipse(u, l0 - U * (0.025 + rnd(i, 132) * (tallOne ? 0.085 : 0.045)), U * (tallOne ? 0.0055 : 0.009), U * (tallOne ? 0.011 : 0.008), 0, 0, 7); x.fill(); }
}
/** Paints what is far away: a big bright city, the sea, or fields and hills. `horizon` is how far down the sky reaches, 0 to 1. `U` is the size of things. */
export function paintVista(c: HTMLCanvasElement, kind: Kind, time: TimeOfDay, W: number, H: number, horizon: number, U = H): void {
  c.width = W; c.height = H; const x = c.getContext('2d')!; const y0 = H * horizon; if (kind === 'skyline') { air(x, W, y0, U, time); city(x, W, H, y0, U, time); return; } const low = y0 + (kind === 'city' ? U * 0.1 : 0); heaven(x, W, U, low, time); clouds(x, W, U, low, time); land(x, kind, time, W, H, y0, U);
}
/** Everything below the sky. The sky itself stays clear. */
function land(x: CanvasRenderingContext2D, kind: Kind, time: TimeOfDay, W: number, H: number, y0: number, U: number): void { if (kind === 'skyline') { city(x, W, H, y0, U, time); return; }
  const night = time === 'night'; if (kind === 'country') { country(x, W, H, y0, U, time); return; } if (kind === 'garden') { garden(x, W, H, y0, U, time); return; }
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
const VERT = /* glsl */ `varying vec2 vU; void main() { vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
/** Drifting clouds, a shimmering sea, windows that go on and off, stars that twinkle. All of it in one sheet. */
const FRAG = /* glsl */ `
uniform sampler2D uMap, uSky, uCloud; uniform float uTime, uMove, uNight, uHor, uSea, uCity; uniform vec2 uGrid, uDisc; varying vec2 vU;
float hs(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hs(i), hs(i + vec2(1, 0)), f.x), mix(hs(i + vec2(0, 1)), hs(i + 1.0), f.x), f.y); }
void main() {
  float t = uTime * uMove; vec2 u = vU; float deep = max(0.0, uHor - vU.y); float below = smoothstep(0.0, 0.012, deep);
  u.x += uSea * below * sin(vU.y * uGrid.y * 5.0 + t * 1.5) * 0.0008;
  vec4 m = texture2D(uMap, u); vec3 s = texture2D(uSky, vU).rgb; vec2 g = vU * uGrid;
  s *= 1.0 - uNight * step(0.99, uNight) * step(0.06, distance(g, uDisc * uGrid) / uGrid.x) * smoothstep(0.45, 0.8, noise(g * 3.0 + vec2(t * 0.5, -t * 0.4))) * smoothstep(0.5, 0.8, s.r) * 0.6;
  vec4 c = texture2D(uCloud, vec2(vU.x + t * 0.0012, vU.y)); s = s * (1.0 - c.a) + c.rgb;
  vec3 o = s * (1.0 - m.a) + m.rgb;
  float lit = step(0.8, m.g) * smoothstep(0.12, 0.25, m.r - m.b) * uCity * uNight; o = mix(o, o * vec3(0.42, 0.4, 0.62), lit * smoothstep(0.6, 0.68, noise(g * vec2(0.9, 0.7) + vec2(0.0, t * 0.09))));
  float gl = noise(vec2(g.x * 1.6 + t * 0.35, vU.y * uGrid.y * 9.0)) * noise(vec2(g.x * 2.7 - t * 0.5, vU.y * uGrid.y * 6.0 - t * 0.5)); o += uSea * below * smoothstep(0.42, 0.62, gl) * mix(0.34, 0.2, uNight);
  o *= 1.0 - (1.0 - uSea) * (1.0 - uCity) * below * (1.0 - uNight) * 0.1 * smoothstep(0.52, 0.7, noise(vec2(g.x * 0.16 + t * 0.03, g.y * 0.5)));
  gl_FragColor = vec4(mix(o, vec3(1.0), 0.18), 1.0);
}`;
const sheet = (): { c: HTMLCanvasElement; t: THREE.CanvasTexture } => { const c = document.createElement('canvas'); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.premultiplyAlpha = true; return { c, t }; };
/** The far view behind a home: one big painted sheet, painted again when the time changes. */
export class Vista {
  readonly mesh: THREE.Mesh; private map = sheet(); private sky = sheet(); private cloud = sheet(); private mat: THREE.ShaderMaterial; private time: TimeOfDay | null = null; private move = { value: 1 };
  constructor(readonly kind: Kind, x: number, z: number, private wide: number, private low: number, private high: number, private level: number) {
    this.cloud.t.wrapS = THREE.RepeatWrapping; const hor = (level - low) / (high - low);
    this.mat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: { uMap: { value: this.map.t }, uSky: { value: this.sky.t }, uCloud: { value: this.cloud.t }, uTime: world.uTime, uNight: world.uNight, uMove: this.move, uHor: { value: hor }, uSea: { value: kind === 'sea' ? 1 : 0 }, uCity: { value: kind === 'city' ? 1 : 0 }, uGrid: { value: new THREE.Vector2(wide, high - low) }, uDisc: { value: new THREE.Vector2(0.62, 1) } } });
    this.mesh = new THREE.Mesh(paint(new THREE.PlaneGeometry(wide, high - low), '#ffffff'), this.mat); this.mesh.position.set(x, (low + high) / 2, z); this.mesh.renderOrder = -5;
  }
  look(t: TimeOfDay): void {
    this.move.value = calm() ? 0.15 : 1; if (t === this.time) return; this.time = t; const W = 2048; const H = Math.round(W * (this.high - this.low) / this.wide); const U = W / this.wide * 14; const y0 = H * (this.high - this.level) / (this.high - this.low); const low = y0 + (this.kind === 'city' ? U * 0.1 : 0);
    const on = (s: { c: HTMLCanvasElement; t: THREE.CanvasTexture }, k: number, f: (x: CanvasRenderingContext2D) => void): void => { s.c.width = W * k; s.c.height = Math.round(H * k); const x = s.c.getContext('2d')!; x.scale(k, k); f(x); s.t.dispose(); s.t.needsUpdate = true; };
    on(this.map, 1, (x) => land(x, this.kind, t, W, H, y0, U)); on(this.sky, 0.5, (x) => (this.kind === 'skyline' ? air(x, W, low, U, t) : heaven(x, W, U, low, t))); on(this.cloud, 0.5, (x) => { if (this.kind !== 'skyline') clouds(x, W, U, low, t); });
    (this.mat.uniforms.uDisc!.value as THREE.Vector2).set(0.62, 1 - (low - Math.min(low * 0.58, U * 0.3)) / H);
  }
  dispose(): void { this.mesh.geometry.dispose(); for (const s of [this.map, this.sky, this.cloud]) s.t.dispose(); this.mat.dispose(); this.mesh.removeFromParent(); }
}
