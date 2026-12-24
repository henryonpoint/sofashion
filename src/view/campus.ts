import type { TimeOfDay } from '../game/types';
import { mixHex } from './patterns';
import { resolveColor } from './shapes';

type C = CanvasRenderingContext2D;
const rnd = (i: number, k = 1): number => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
const BRICK = '#b4644f'; const STONE = '#f0e2c8'; const SLATE = '#66708c'; const COPPER = '#7dbfa8';

/** The university from a dorm window: an old brick hall with a clock tower, a library with a dome, and the green with its paths, trees and students. `U` is the size of things; the hall stands in the middle. */
export function campus(x: C, W: number, H: number, y0: number, U: number, time: TimeOfDay): void {
  const dim = { day: 0, sunset: 0.3, night: 0.62 }[time]; const shade = { day: '#ffffff', sunset: '#a85f6e', night: '#1f2450' }[time]; const air = { day: '#dcebf4', sunset: '#f0a896', night: '#3b3b82' }[time];
  const tone = (c: string, k = 0): string => mixHex(mixHex(resolveColor(c, []), shade, dim), air, k); const day = time === 'day'; const lit = (i: number): boolean => !day && rnd(i, 21) < (time === 'night' ? 0.72 : 0.5);
  const poly = (c: string, ...p: number[]): void => { x.fillStyle = c; x.beginPath(); for (let i = 0; i < p.length; i += 2) x.lineTo(p[i]!, p[i + 1]!); x.fill(); };
  const box = (c: string, u: number, v: number, w: number, h: number): void => { x.fillStyle = c; x.fillRect(u, v, w, h); }; const dot = (c: string, u: number, v: number, r: number, q = r): void => { x.fillStyle = c; x.beginPath(); x.ellipse(u, v, r, q, 0, 0, 7); x.fill(); };
  /** A tall window with a pointed top, a stone edge and a bar. */
  const pane = (u: number, v: number, w: number, h: number, i: number, k = 0): void => {
    const arch = (d: number): void => { x.beginPath(); x.moveTo(u - w / 2 - d, v + d * 0.6); x.lineTo(u - w / 2 - d, v - h + w * 0.6); x.quadraticCurveTo(u - w * 0.42 - d, v - h, u, v - h - w * 0.12 - d); x.quadraticCurveTo(u + w * 0.42 + d, v - h, u + w / 2 + d, v - h + w * 0.6); x.lineTo(u + w / 2 + d, v + d * 0.6); x.fill(); };
    x.fillStyle = tone(STONE, k); arch(w * 0.17); x.fillStyle = lit(i) ? '#ffdf9a' : tone(day ? '#8fb2cb' : '#5c6f9a', k); arch(0); x.fillStyle = tone(STONE, k); x.fillRect(u - w * 0.05, v - h, w * 0.1, h); x.fillRect(u - w / 2, v - h * 0.5, w, w * 0.09);
  };
  const bricks = (u: number, v: number, w: number, h: number, k: number, seed: number): void => { box(tone(BRICK, k), u, v, w, h); x.globalAlpha = 0.3; for (let i = 0; i < w * h / (U * U) * 900; i++) box(tone(i % 2 ? '#8f4a3c' : '#cf8a70', k), u + rnd(i, seed) * (w - U * 0.02), v + Math.floor(rnd(i, seed + 1) * h / (U * 0.012)) * U * 0.012, U * 0.018, U * 0.006); x.globalAlpha = 1; };
  const crown = (u: number, v: number, r: number, k: number, seed: number): void => {
    poly(tone('#6d5647', k), u - r * 0.12, v, u - r * 0.06, v - r * 1.3, u + r * 0.06, v - r * 1.3, u + r * 0.12, v);
    for (let p = 0; p < 3; p++) { const c = tone(mixHex(resolveColor(p === 1 ? 'tree' : 'tree2', []), ['#2f5a45', '#5d8a5c', '#fff6c0'][p]!, [0.35, 0.08, 0.2][p]!), k); const n = [15, 13, 8][p]!; for (let i = 0; i < n; i++) { const a = rnd(i + p * 31, seed) * 6.28; const d = Math.sqrt(rnd(i + p * 17, seed + 1)) * r * [0.78, 0.66, 0.52][p]!; dot(c, u + Math.cos(a) * d * 1.05 - p * r * 0.06, v - r * 1.75 + Math.sin(a) * d * 0.85 - p * r * 0.09, r * (0.34 - p * 0.07), r * (0.3 - p * 0.07)); } }
  };
  const g = y0 + U * 0.1; const m = W * 0.45;
  // Far away: tree tops and the roofs of more halls.
  for (let i = 0; i * U * 0.1 < W + U * 0.2; i++) crown(i * U * 0.1 + rnd(i, 2) * U * 0.04, g + U * 0.02, U * (0.085 + rnd(i, 3) * 0.03), 0.55, i + 5);
  // The library: columns, a triangle over them and a green dome.
  const library = (u: number, k: number): void => {
    const w = U * 0.46; const h = U * 0.24; box(tone('#f3ead8', k), u - w / 2, g - h, w, h); dot(tone(COPPER, k), u, g - h - U * 0.05, U * 0.105, U * 0.115); box(tone('#f3ead8', k), u - U * 0.115, g - h - U * 0.065, U * 0.23, U * 0.075); for (let i = 0; i < 6; i++) box(lit(i + 60) ? '#ffdf9a' : tone(day ? '#9fbccb' : '#5c6f9a', k), u - U * 0.098 + i * U * 0.036, g - h - U * 0.052, U * 0.017, U * 0.04);
    box(tone(COPPER, k), u - U * 0.008, g - h - U * 0.2, U * 0.016, U * 0.06); dot(tone('#ffd277', k), u, g - h - U * 0.2, U * 0.012);
    poly(tone('#fffaf0', k), u - w * 0.55, g - h, u, g - h - U * 0.085, u + w * 0.55, g - h); poly(tone('#e2d3b8', k), u - w * 0.42, g - h - U * 0.012, u, g - h - U * 0.066, u + w * 0.42, g - h - U * 0.012); box(lit(70) || time === 'night' ? '#ffd48a' : tone('#c8b797', k), u - w * 0.44, g - h + U * 0.025, w * 0.88, h - U * 0.04);
    for (let i = 0; i < 7; i++) { const q = u - w * 0.45 + i * w * 0.15; box(tone('#fffaf0', k), q - U * 0.014, g - h + U * 0.018, U * 0.028, h - U * 0.03); box(tone('#d8c8ab', k), q + U * 0.006, g - h + U * 0.018, U * 0.008, h - U * 0.03); }
    box(tone('#fffaf0', k), u - w * 0.53, g - U * 0.022, w * 1.06, U * 0.012); box(tone('#e2d3b8', k), u - w * 0.56, g - U * 0.01, w * 1.12, U * 0.014);
  };
  for (const s of [-1, 1]) for (let i = 0; U * (0.96 + i * 1.5) < W; i++) library(m + s * U * (0.96 + i * 1.5), 0.12);
  // The old hall, with a wing on each side.
  const wing = U * 0.58; const h = U * 0.29; bricks(m - wing, g - h, wing * 2, h, 0, 11); poly(tone(SLATE), m - wing * 1.03, g - h, m - wing * 0.94, g - h - U * 0.12, m + wing * 0.94, g - h - U * 0.12, m + wing * 1.03, g - h); x.globalAlpha = 0.25; for (let i = 1; i < 6; i++) box(tone('#3e4663'), m - wing * (1.02 - i * 0.013), g - h - i * U * 0.02, wing * 2 * (1.02 - i * 0.013), U * 0.003); x.globalAlpha = 1;
  box(tone(STONE), m - wing * 1.03, g - h - U * 0.006, wing * 2.06, U * 0.016); box(tone(STONE), m - wing, g - h * 0.5, wing * 2, U * 0.009);
  for (const s of [-1, 1]) {
    for (let i = 0; i < 4; i++) { const u = m + s * U * (0.2 + i * 0.088); pane(u, g - U * 0.185, U * 0.04, U * 0.085, i + s * 9 + 20); pane(u, g - U * 0.035, U * 0.04, U * 0.08, i + s * 5 + 40); if (i % 2) { poly(tone(BRICK), u - U * 0.03, g - h - U * 0.02, u, g - h - U * 0.095, u + U * 0.03, g - h - U * 0.02); box(lit(i + s) ? '#ffdf9a' : tone(day ? '#8fb2cb' : '#5c6f9a'), u - U * 0.01, g - h - U * 0.055, U * 0.02, U * 0.03); } }
    // The gable at the end of the wing, with ivy.
    const e = m + s * wing; bricks(e - U * 0.075, g - h, U * 0.15, h, 0, 31 + s); poly(tone(BRICK), e - U * 0.075, g - h + 1, e, g - h - U * 0.15, e + U * 0.075, g - h + 1); x.strokeStyle = tone(STONE); x.lineWidth = U * 0.013; x.beginPath(); x.moveTo(e - U * 0.082, g - h + U * 0.004); x.lineTo(e, g - h - U * 0.155); x.lineTo(e + U * 0.082, g - h + U * 0.004); x.stroke(); pane(e, g - U * 0.15, U * 0.07, U * 0.15, 50 + s); dot(tone(STONE), e, g - h - U * 0.045, U * 0.022); dot(lit(53 + s) ? '#ffdf9a' : tone(day ? '#8fb2cb' : '#5c6f9a'), e, g - h - U * 0.045, U * 0.015);
    for (let i = 0; i < 90; i++) { const v = rnd(i, 60 + s) ** 1.6; dot(tone(mixHex(resolveColor('tree', []), i % 2 ? '#2f5a45' : '#7fae6a', 0.35)), e + s * U * 0.05 - s * U * rnd(i, 61 + s) * 0.07 * (1.2 - v), g - v * U * 0.3, U * 0.01); }
  }
  // The clock tower over the entrance.
  const t = U * 0.105; const top = g - U * 0.56; bricks(m - t, top, t * 2, g - top, 0, 77); for (const s of [-1, 1]) { box(tone(STONE), m + s * t - U * 0.014, top, U * 0.028, g - top); poly(tone(SLATE), m + s * t - U * 0.02, top - U * 0.015, m + s * t, top - U * 0.085, m + s * t + U * 0.02, top - U * 0.015); }
  for (const v of [0, 0.19, 0.33]) box(tone(STONE), m - t * 1.13, top + U * v - U * 0.012, t * 2.26, U * 0.018); poly(tone(COPPER), m - t * 0.92, top - U * 0.01, m, top - U * 0.25, m + t * 0.92, top - U * 0.01); poly(tone('#5d9f8b'), m, top - U * 0.01, m, top - U * 0.25, m + t * 0.92, top - U * 0.01); box(tone('#ffd277'), m - U * 0.003, top - U * 0.3, U * 0.006, U * 0.06); poly(tone('#ff5a92'), m, top - U * 0.3, m + U * 0.055, top - U * 0.283, m, top - U * 0.262);
  const cv = top + U * 0.09; dot(tone('#ffd277'), m, cv, U * 0.07); dot(day ? '#fffdf4' : '#fff0bd', m, cv, U * 0.06); x.strokeStyle = '#4b3a66'; x.lineCap = 'round'; x.lineWidth = U * 0.006; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; x.beginPath(); x.moveTo(m + Math.sin(a) * U * 0.047, cv + Math.cos(a) * U * 0.047); x.lineTo(m + Math.sin(a) * U * 0.053, cv + Math.cos(a) * U * 0.053); x.stroke(); } x.lineWidth = U * 0.009; x.beginPath(); x.moveTo(m - U * 0.024, cv - U * 0.018); x.lineTo(m, cv); x.lineTo(m + U * 0.026, cv - U * 0.034); x.stroke();
  for (const s of [-0.5, 0.5]) pane(m + s * t, top + U * 0.305, U * 0.045, U * 0.085, 80 + s * 2);
  x.fillStyle = tone(STONE); x.beginPath(); x.roundRect(m - U * 0.062, g - U * 0.165, U * 0.124, U * 0.165, [U * 0.062, U * 0.062, 0, 0]); x.fill(); x.fillStyle = tone('#6a3f35'); x.beginPath(); x.roundRect(m - U * 0.045, g - U * 0.145, U * 0.09, U * 0.145, [U * 0.045, U * 0.045, 0, 0]); x.fill(); box(tone(STONE), m - U * 0.003, g - U * 0.13, U * 0.006, U * 0.13); for (const s of [-1, 1]) { dot(day ? tone('#fff3d0') : '#ffe7a8', m + s * U * 0.082, g - U * 0.1, U * 0.01); const u = m + s * U * 0.135; box(tone('#5b3aa8'), u - U * 0.017, g - U * 0.2, U * 0.034, U * 0.1); poly(tone('#5b3aa8'), u - U * 0.017, g - U * 0.101, u, g - U * 0.082, u + U * 0.017, g - U * 0.101); dot(tone('#ffd277'), u, g - U * 0.15, U * 0.01); }
  box(tone('#e6d6b8'), m - U * 0.1, g - U * 0.012, U * 0.2, U * 0.014); 
  // The green, its paths, and the trees along them.
  box(tone('grass'), 0, g, W, H - g); x.globalAlpha = 0.5; for (let i = 0; i < 9; i++) box(tone('grass2'), 0, g + U * (0.025 + 0.012 * i + 0.012 * i * i), W, U * (0.01 + i * 0.006)); x.globalAlpha = 1;
  const path = tone('#ecd9b8'); poly(path, m - U * 0.05, g, m + U * 0.05, g, m + U * 0.2, H, m - U * 0.2, H); box(path, 0, g + U * 0.085, W, U * 0.026); for (const s of [-1, 1]) poly(path, m + s * U * 0.03, g + U * 0.1, m + s * U * 0.09, g + U * 0.09, m + s * U * 1.2, H, m + s * U * 0.86, H);
  for (const s of [-1, 1]) for (const [d, v, r] of [[0.8, 0.05, 0.105], [0.42, 0.15, 0.12], [1.15, 0.2, 0.15]] as const) { x.globalAlpha = 0.16; dot('#2f4a5a', m + s * U * d + U * 0.03, g + U * v, U * r * 0.95, U * r * 0.17); x.globalAlpha = 1; if (d === 0.42) { for (let i = 0; i < 26; i++) dot(tone(['#ff8fb8', '#fff4e6', '#c9a6f0', '#ffd277'][i % 4]!), m + s * U * (d + (rnd(i, 90) - 0.5) * 0.2), g + U * (v + (rnd(i, 91) - 0.5) * 0.03), U * 0.009); } else crown(m + s * U * d, g + U * v, U * r, 0.04, 70 + d * 10 + s); }
  // Lamps along the way, lit in the evening.
  for (const s of [-1, 1]) for (const [d, v, k] of [[0.115, 0.07, 0.7], [0.21, 0.2, 1.1]] as const) { const u = m + s * U * d; const b = g + U * v; if (!day) { x.globalAlpha = 0.25; dot('#ffe9a8', u, b - U * 0.11 * k, U * 0.045 * k); x.globalAlpha = 1; } box(tone('#3b3558'), u - U * 0.004 * k, b - U * 0.1 * k, U * 0.008 * k, U * 0.1 * k); dot(day ? '#fff6dc' : '#ffe9a8', u, b - U * 0.112 * k, U * 0.016 * k); }
  // Students on their way to class, two with a book on the grass.
  const cloth = ['#ff8fb8', '#6fbdf5', '#ffd277', '#7a4fd0', '#f7f2ea', '#5fb48e', '#e2574c']; const skin = ['#f2c3a0', '#8d5a3c', '#d99c73', '#5f3b2a']; const hair = ['#3a2620', '#1f1b2a', '#b5793e', '#7a3b2c'];
  const who = (u: number, v: number, k: number, i: number, sit = false): void => {
    const q = U * 0.085 * k; const up = sit ? q * 0.3 : 0; x.globalAlpha = 0.18; dot('#2f4a5a', u, v, q * 0.25, q * 0.06); x.globalAlpha = 1; if (sit) { x.fillStyle = tone('#4b6fa8'); x.beginPath(); x.ellipse(u, v - q * 0.09, q * 0.27, q * 0.11, 0, 0, 7); x.fill(); } else for (const s of [-1, 1]) poly(tone(['#4b6fa8', '#3b3558', '#c8a878'][i % 3]!), u + s * q * 0.02, v - q * 0.45, u + s * q * 0.14, v - q * 0.45, u + s * q * 0.17, v, u + s * q * 0.06, v);
    x.fillStyle = tone(cloth[i % 7]!); x.beginPath(); x.roundRect(u - q * 0.15, v - q * 0.78 + up, q * 0.3, q * 0.38, q * 0.09); x.fill(); if (i % 2 === 0 && !sit) { x.fillStyle = tone(cloth[(i + 3) % 7]!); x.beginPath(); x.roundRect(u + q * 0.1, v - q * 0.74, q * 0.13, q * 0.28, q * 0.05); x.fill(); } if (sit) box(tone('#fffaf0'), u - q * 0.12, v - q * 0.3, q * 0.24, q * 0.13);
    dot(tone(hair[i % 4]!), u, v - q * 0.9 + up, q * 0.145, i % 3 ? q * 0.17 : q * 0.145); dot(tone(skin[(i * 3) % 4]!), u, v - q * 0.87 + up, q * 0.1, q * 0.11);
  };
  who(m - U * 0.03, g + U * 0.045, 0.7, 0); who(m + U * 0.33, g + U * 0.105, 0.85, 1); who(m - U * 0.52, g + U * 0.108, 0.85, 2); who(m - U * 0.46, g + U * 0.108, 0.85, 5); who(m + U * 0.06, g + U * 0.17, 1.15, 3); if (time !== 'night') { who(m - U * 0.33, g + U * 0.19, 1.15, 4, true); who(m + U * 0.4, g + U * 0.215, 1.2, 6, true); }
}
