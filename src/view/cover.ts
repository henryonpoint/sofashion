import { mixUp, other } from '../game/work';
import { art } from '../ui/art';
import type { Pose } from './doll';

/** A magazine cover: 480 × 640, drawn on a flat canvas. Everything on it is a picture, never a sentence. */
export const CW = 480; export const CH = 640;
export interface Sticker { n: string; x: number; y: number; s: number; r: number }
export interface Cover { bg: number; pal: number; pose: number; heads: string[]; stickers: Sticker[] }
/** Her poses for the camera: how she stands, which way she turns, and how close the camera is. */
export const POSES: { pose: Pose; turn: number; at: number; tall: number; mid: number }[] = [
  { pose: 'idle', turn: 14, at: 0.7, tall: 1.55, mid: 1.0 }, { pose: 'wave', turn: -12, at: 0.62, tall: 1.5, mid: 1.02 }, { pose: 'cheer', turn: 0, at: 0.95, tall: 1.95, mid: 0.92 },
  { pose: 'dance', turn: 20, at: 0.78, tall: 1.8, mid: 0.86 }, { pose: 'laugh', turn: -20, at: 0.05, tall: 1.2, mid: 1.12 }, { pose: 'phone', turn: 24, at: 0.7, tall: 1.35, mid: 1.05 }, { pose: 'hold', turn: -28, at: 0.7, tall: 1.05, mid: 1.17 }, { pose: 'walk', turn: 52, at: 0.7, tall: 1.8, mid: 0.86 },
];
/** Four colours each: main, pale, strong, and the ink of the title. */
export const PALS: readonly [string, string, string, string][] = [
  ['#ff9dc0', '#ffe3ee', '#ff5a92', '#ffffff'], ['#ffcf4d', '#fff1c2', '#ff8a4c', '#3b2350'], ['#7fd6c8', '#dcf7f0', '#2f9c92', '#ffffff'], ['#b79cf5', '#ece2ff', '#7a55d8', '#ffffff'],
  ['#ff8a73', '#ffe0d3', '#e2475e', '#fff6e4'], ['#79c0f7', '#dff1ff', '#3f7fe0', '#ffffff'], ['#3a2d6b', '#6b55b0', '#ff8fb8', '#ffd45e'], ['#fff1e0', '#ffffff', '#e23d5e', '#e23d5e'],
];
export const HEADS = ['k-heel', 'k-lipstick', 'k-shades', 'k-crown', 'k-hat', 'k-gem', 't-cat', 't-donut', 'k-lips', 't-music', 'k-sandwich', 't-dress', 'k-rainbow', 'k-banana'] as const;
export const STICKERS = ['k-sparkle', 'heart', 'star', 'k-bolt', 'k-bow', 'k-lips', 'k-gem', 'spring', 't-cat', 't-duck', 't-donut', 'k-crown', 'k-rainbow', 't-shell', 't-icecream', 'k-banana', 'laugh', 'k-party', 'moon', 't-wings'] as const;

const pictures = new Map<string, Promise<HTMLImageElement>>(); const ready = new Map<string, HTMLImageElement>();
const load = (key: string, svg: () => Promise<string>): Promise<HTMLImageElement> => { let p = pictures.get(key); if (!p) { p = svg().then(async (s) => { const i = new Image(); i.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(s)}`; await i.decode(); ready.set(key, i); return i; }); p.catch(() => pictures.delete(key)); pictures.set(key, p); } return p; };
/** Get a picture ready so it can be drawn at once. */
export const picture = (n: string): Promise<HTMLImageElement> => load(n, async () => (art[n] ?? '').replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" '));
let logo: Promise<string> | null = null;
const title = (ink: string, spark: string): Promise<HTMLImageElement> => load(`logo${ink}${spark}`, async () => (await (logo ??= fetch('logo.svg').then((r) => r.text()))).replace('<svg ', '<svg width="782" height="246" ').replace('#2f1d42', ink).replace('#ff4f8b', spark));
/** Scenes with a pale top need the strong colour for the title. */
const PALE = [0, 3, 7, 9];
export async function prepare(c: Cover): Promise<void> { const p = PALS[c.pal]!; const pale = PALE.includes(c.bg) && c.pal !== 6; await Promise.all([title(pale ? p[2] : c.pal === 7 && [5, 6].includes(c.bg) ? '#ffffff' : p[3], pale || c.pal === 7 || p[2] === '#ff5a92' ? '#ffb52e' : '#ff5a92').then((i) => { ready.set('title', i); }), ...[...c.heads, ...c.stickers.map((s) => s.n)].map(picture)]); }

type X = CanvasRenderingContext2D;
const disc = (x: X, a: number, b: number, r: number, c: string): void => { x.fillStyle = c; x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); };
const heart = (x: X, a: number, b: number, k: number, c: string): void => { x.fillStyle = c; x.beginPath(); x.moveTo(a, b + k * 0.9); x.bezierCurveTo(a - k * 1.7, b - k * 0.3, a - k * 0.8, b - k * 1.3, a, b - k * 0.4); x.bezierCurveTo(a + k * 0.8, b - k * 1.3, a + k * 1.7, b - k * 0.3, a, b + k * 0.9); x.fill(); };
const spark = (x: X, a: number, b: number, k: number, c: string): void => { x.fillStyle = c; x.beginPath(); for (let i = 0; i < 4; i++) { const t = i * Math.PI / 2; const u = t + Math.PI / 4; if (i) x.lineTo(a + Math.sin(t) * k, b - Math.cos(t) * k); else x.moveTo(a, b - k); x.lineTo(a + Math.sin(u) * k * 0.22, b - Math.cos(u) * k * 0.22); } x.closePath(); x.fill(); };
/** Same picture every time for the same number. */
const seeded = (n: number) => (): number => { n = (n * 16807 + 11) % 2147483647; return (n % 10000) / 10000; };
export const SCENES: ((x: X, p: readonly string[]) => void)[] = [
  (x, [a, b, c]) => { x.fillStyle = b!; x.fillRect(0, 0, CW, CH); x.fillStyle = a!; for (let i = 0; i < 16; i++) { x.beginPath(); x.moveTo(240, 380); x.arc(240, 380, 700, i * Math.PI / 8, i * Math.PI / 8 + Math.PI / 16); x.fill(); } disc(x, 240, 380, 205, c!); disc(x, 240, 380, 182, b!); },
  (x, [a, b, c]) => { const g = x.createLinearGradient(0, 0, 0, CH); g.addColorStop(0, a!); g.addColorStop(1, b!); x.fillStyle = g; x.fillRect(0, 0, CW, CH); disc(x, 350, 230, 74, '#fff6d8'); const q = seeded(77); for (const [row, col, al] of [[0, c!, 0.35], [1, c!, 0.75]] as const) { x.globalAlpha = al; let u = -10; while (u < CW) { const w = 46 + q() * 44; const h = (row ? 130 : 230) + q() * 150; x.fillStyle = col; x.fillRect(u, CH - h, w, h); x.fillStyle = '#fff6d8'; for (let j = 0; j < h / 30 - 1; j++) for (let i = 0; i < w / 20 - 1; i++) if (q() > 0.4) x.fillRect(u + 8 + i * 20, CH - h + 12 + j * 30, 9, 14); u += w + 5; } } x.globalAlpha = 1; },
  (x, [a, b, c]) => { x.fillStyle = a!; x.fillRect(0, 0, CW, CH); for (let j = 0; j < 9; j++) for (let i = 0; i < 6; i++) heart(x, i * 96 + (j % 2 ? 48 : 0), j * 80 + 24, 17 + (i * j) % 3 * 4, (i + j) % 3 ? b! : c!); },
  (x, [a, b, c]) => { x.fillStyle = b!; x.fillRect(0, 0, CW, CH); disc(x, 110, 250, 60, '#ffffff'); x.fillStyle = a!; x.beginPath(); x.moveTo(0, 470); x.bezierCurveTo(140, 400, 300, 500, CW, 420); x.lineTo(CW, CH); x.lineTo(0, CH); x.fill(); const q = seeded(5); for (let i = 0; i < 34; i++) { const u = q() * CW; const v = 470 + q() * 165; const k = 9 + (v - 440) / 14; const col = [c!, '#ffffff', '#ffd45e', c!][i % 4]!; x.strokeStyle = '#4fae7a'; x.lineWidth = 4; x.beginPath(); x.moveTo(u, v); x.lineTo(u, v + k * 2.6); x.stroke(); for (let j = 0; j < 5; j++) disc(x, u + Math.cos(j * 1.257) * k * 0.62, v + Math.sin(j * 1.257) * k * 0.62, k * 0.5, col); disc(x, u, v, k * 0.36, col === '#ffd45e' ? '#ff8a4c' : '#ffd45e'); } },
  (x, [a, b]) => { const g = x.createLinearGradient(0, 0, 0, CH); g.addColorStop(0, a!); g.addColorStop(1, b!); x.fillStyle = g; x.fillRect(0, 0, CW, CH); x.lineWidth = 22; ['#ff7f8f', '#ffb35c', '#ffe27a', '#7fd6b8', '#79b8f7', '#b79cf5'].forEach((c, i) => { x.strokeStyle = c; x.beginPath(); x.arc(240, 520, 330 - i * 22, Math.PI, 0); x.stroke(); }); for (const [u, v, k] of [[60, 545, 46], [120, 575, 56], [10, 590, 56], [420, 545, 48], [360, 580, 56], [480, 590, 58], [240, 610, 70], [180, 620, 60], [300, 622, 60], [70, 180, 24], [100, 168, 32], [134, 182, 24]] as const) disc(x, u, v, k, '#ffffff'); },
  (x, [a, b, c]) => { x.fillStyle = a!; x.fillRect(0, 0, CW, CH); const q = seeded(19); for (let i = 0; i < 46; i++) { x.globalAlpha = 0.5; disc(x, q() * CW, q() * CH, 6 + q() * 16, b!); } x.globalAlpha = 0.28; x.fillStyle = '#ffffff'; for (let i = 0; i < 7; i++) { x.beginPath(); x.moveTo(376, 210); x.lineTo(-80 + i * 110, CH); x.lineTo(-30 + i * 110, CH); x.fill(); } x.globalAlpha = 1; x.fillStyle = '#ffffff'; x.fillRect(374, 0, 4, 150); disc(x, 376, 206, 62, c!); x.save(); x.beginPath(); x.arc(376, 206, 62, 0, 7); x.clip(); for (let j = -4; j < 5; j++) for (let i = -4; i < 5; i++) { x.fillStyle = ['#ffffff', b!, a!, '#ffe9a8'][(i * 3 + j * 5 + 40) % 4]!; x.fillRect(376 + i * 17 - 7, 206 + j * 17 - 7, 14, 14); } x.restore(); },
  (x, [a, b, c]) => { const g = x.createLinearGradient(0, 0, 0, CH); g.addColorStop(0, '#2d2460'); g.addColorStop(1, c!); x.fillStyle = g; x.fillRect(0, 0, CW, CH); const q = seeded(31); for (let i = 0; i < 40; i++) spark(x, q() * CW, q() * CH * 0.8, 5 + q() * 13, i % 3 ? '#fff6d8' : b!); disc(x, 372, 236, 66, '#fff0b8'); disc(x, 344, 220, 58, '#4a3b86'); x.fillStyle = a!; x.beginPath(); x.moveTo(0, 560); x.quadraticCurveTo(120, 490, 250, 550); x.quadraticCurveTo(380, 600, CW, 520); x.lineTo(CW, CH); x.lineTo(0, CH); x.fill(); },
  (x, [a, b, c]) => { x.fillStyle = b!; x.fillRect(0, 0, CW, CH); for (let j = 0; j < 12; j++) { x.fillStyle = j % 3 === 2 ? c! : a!; x.globalAlpha = j % 3 === 2 ? 0.9 : 0.75; x.beginPath(); const y0 = 60 + j * 56; x.moveTo(0, y0); for (let i = 0; i <= 8; i++) x.quadraticCurveTo(i * 60 + 30, y0 + (i % 2 ? 26 : -26), i * 60 + 60, y0); x.lineTo(CW, y0 + 22); for (let i = 8; i >= 0; i--) x.quadraticCurveTo(i * 60 + 30, y0 + 22 + (i % 2 ? 26 : -26), i * 60, y0 + 22); x.fill(); } x.globalAlpha = 1; },
  (x, [a, b, c]) => { x.fillStyle = a!; x.fillRect(0, 0, CW, CH); const q = seeded(9); for (let i = 0; i < 90; i++) { x.save(); x.translate(q() * CW, q() * CH); x.rotate(q() * 6); x.fillStyle = [b!, c!, '#ffd45e', '#ffffff', '#7fd6c8'][i % 5]!; if (i % 3) x.fillRect(-6, -13, 12, 26); else { x.beginPath(); x.arc(0, 0, 10, 0, 7); x.fill(); } x.restore(); } },
  (x, [a, b, c]) => { for (let j = 0; j < 11; j++) for (let i = 0; i < 8; i++) { x.fillStyle = (i + j) % 2 ? a! : b!; x.fillRect(i * 60, j * 60 - 10, 60, 60); } x.fillStyle = c!; x.beginPath(); x.ellipse(240, 400, 200, 250, 0, 0, 7); x.fill(); x.lineWidth = 8; x.strokeStyle = '#ffffff'; x.beginPath(); x.ellipse(240, 400, 184, 234, 0, 0, 7); x.stroke(); },
];
/** Put a white paper edge round a cut-out picture. */
export function edge(c: HTMLCanvasElement, k = 5): HTMLCanvasElement {
  const o = document.createElement('canvas'); o.width = c.width; o.height = c.height; const s = document.createElement('canvas'); s.width = c.width; s.height = c.height; const y = s.getContext('2d')!; y.drawImage(c, 0, 0); y.globalCompositeOperation = 'source-in'; y.fillStyle = '#ffffff'; y.fillRect(0, 0, c.width, c.height);
  const x = o.getContext('2d')!; for (let i = 0; i < 20; i++) x.drawImage(s, Math.cos(i * 0.314) * k, Math.sin(i * 0.314) * k); x.drawImage(c, 0, 0); return o;
}
/** Where the headline pictures go, round the edge of the page. */
const SLOTS = [[70, 300, -7], [410, 268, 8], [72, 470, 6], [408, 446, -6]] as const;
export function drawCover(x: X, c: Cover, her: HTMLCanvasElement | null, big?: string): void {
  const p = PALS[c.pal]!; x.save(); x.clearRect(0, 0, CW, CH); SCENES[c.bg]!(x, p);
  const t = ready.get('title'); if (t) { x.save(); x.shadowColor = '#2f1d4255'; x.shadowBlur = 10; x.shadowOffsetY = 3; x.drawImage(t, 22, 22, 436, 137); x.restore(); }
  if (her) { x.save(); x.shadowColor = '#2f1d4266'; x.shadowBlur = 16; x.shadowOffsetX = 5; x.shadowOffsetY = 7; x.drawImage(her, 0, 0, CW, CH); x.restore(); } else if (big && ready.get(big)) x.drawImage(ready.get(big)!, 90, 230, 300, 300);
  c.heads.forEach((n, i) => { const s = SLOTS[i]; const im = ready.get(n); if (!s || !im) return; x.save(); x.translate(s[0], s[1]); x.rotate(s[2] * Math.PI / 180); x.shadowColor = '#2f1d4244'; x.shadowBlur = 8; x.shadowOffsetY = 4;
    if (i % 2) { x.fillStyle = '#ffd45e'; x.beginPath(); for (let k = 0; k < 28; k++) { const r = k % 2 ? 50 : 59; x.lineTo(Math.cos(k * Math.PI / 14) * r, Math.sin(k * Math.PI / 14) * r); } x.fill(); x.shadowColor = 'transparent'; x.drawImage(im, -33, -36, 66, 66); }
    else { x.fillStyle = '#ffffff'; x.beginPath(); x.roundRect(-54, -50, 108, 122, 16); x.fill(); x.shadowColor = 'transparent'; x.drawImage(im, -34, -46, 68, 68); x.lineCap = 'round'; x.lineWidth = 9; x.strokeStyle = p[2]; for (const [j, w] of [[34, 36], [52, 24]] as const) { x.beginPath(); x.moveTo(-w, j); x.lineTo(w, j); x.stroke(); } }
    x.restore(); });
  for (const s of c.stickers) { const im = ready.get(s.n); if (!im) continue; x.save(); x.translate(s.x, s.y); x.rotate(s.r); x.shadowColor = '#2f1d4244'; x.shadowBlur = 6; x.shadowOffsetY = 3; x.drawImage(im, -s.s / 2, -s.s / 2, s.s, s.s); x.restore(); }
  // The little striped box every magazine has.
  x.fillStyle = '#ffffff'; x.beginPath(); x.roundRect(392, 578, 72, 46, 6); x.fill(); x.fillStyle = '#3b2350'; for (let i = 0, u = 401; u < 454; i++) { const w = [2, 4, 2, 3, 5, 2, 3][i % 7]!; x.fillRect(u, 586, w, 30); u += w + 3; } x.restore();
}
/** A different, already good looking cover to start from each time. */
export function newCover(last: Cover | null, rnd: () => number = Math.random): Cover {
  const n = (k: number): number[] => Array.from({ length: k }, (_, i) => i); const heads = mixUp(HEADS, rnd).slice(0, 2);
  return { bg: other(n(SCENES.length), last?.bg ?? null, rnd), pal: other(n(PALS.length), last?.pal ?? null, rnd), pose: other(n(POSES.length), last?.pose ?? null, rnd), heads, stickers: [] };
}
/** Three pictures the editor would love to see today. Only for fun: any cover is a good cover. */
export const wishes = (rnd: () => number = Math.random): string[] => mixUp(['heart', 'star', 'k-sparkle', ...HEADS], rnd).slice(0, 3);
/** The finished page as a small picture for the save. */
export function shrink(c: HTMLCanvasElement, w = 240, h = 320, q = 0.82): string { const o = document.createElement('canvas'); o.width = w; o.height = h; const x = o.getContext('2d')!; x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, w, h); return o.toDataURL('image/webp', q); }
