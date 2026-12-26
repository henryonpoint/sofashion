import { ART_H, ART_MOST, ART_W } from '../game/painting';

/** Painting by finger: brushes, stamps and the bucket, on a canvas of 480 by 600. */
export const EW = 480; export const EH = 600; type X = CanvasRenderingContext2D; const P = Math.PI;
export const BRUSHES = ['paint', 'pen', 'crayon', 'spray', 'rainbow'] as const; export type Brush = (typeof BRUSHES)[number];
export const STAMPS = ['circle', 'square', 'triangle', 'ring', 'heart', 'star', 'flower', 'leaf', 'moon', 'cloud', 'drop', 'burst'] as const; export type Stamp = (typeof STAMPS)[number];
export const INKS = ['#2b2433', '#ffffff', '#e23b3b', '#ff7f3f', '#ffcf33', '#7cc04f', '#1f8f6b', '#5fd0c8', '#3f8fe0', '#2b3fa8', '#8a5bd0', '#e86fc0', '#ffb3c8', '#f5d3b0', '#a4623a', '#8d93a6'] as const;
export const SIZES = [10, 24, 52] as const;
const rgb = (h: string): number[] => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const shade = (h: string, k: number): string => { const v = rgb(h).map((q) => Math.max(0, Math.min(255, Math.round(k > 0 ? q + (255 - q) * k : q * (1 + k))))); return `rgb(${v.join()})`; };
let hue = 0;
/** One piece of a stroke, from a to b. The same point twice makes a dot. */
export function stroke(x: X, brush: Brush, c: string, s: number, a: readonly [number, number], b: readonly [number, number]): void {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]); x.lineCap = x.lineJoin = 'round'; const line = (dx: number, dy: number, w: number, col: string): void => { x.strokeStyle = col; x.lineWidth = w; x.beginPath(); x.moveTo(a[0] + dx, a[1] + dy); x.lineTo(b[0] + dx + 0.01, b[1] + dy); x.stroke(); };
  if (brush === 'pen') line(0, 0, s * 0.5, c);
  else if (brush === 'rainbow') { const n = Math.max(1, Math.ceil(len / 6)); for (let i = 0; i < n; i++) { hue = (hue + 3.2) % 360; x.fillStyle = `hsl(${hue} 88% 62%)`; x.beginPath(); x.arc(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, s / 2, 0, 7); x.fill(); } }
  else if (brush === 'paint') { line(0, 0, s, c); const n = 5; for (let i = 0; i < n; i++) { const o = (i / (n - 1) - 0.5) * s * 0.78; const q = len > 0.5 ? [-(b[1] - a[1]) / len * o, (b[0] - a[0]) / len * o] : [o, 0]; line(q[0]!, q[1]!, Math.max(1, s * 0.07), shade(c, i % 2 ? 0.2 : -0.13)); } }
  else { const spray = brush === 'spray'; const r = spray ? s * 1.05 : s / 2; const n = Math.ceil((len / 3 + 1.5) * (spray ? 6 + s * 0.35 : 5 + s * 0.6)); x.fillStyle = c; for (let i = 0; i < n; i++) { const t = Math.random(); const e = Math.random() * 2 * P; const d = r * (spray ? Math.random() ** 0.8 : Math.sqrt(Math.random())); const k = spray ? 0.8 + Math.random() * 1.7 : 1 + Math.random() * 1.6; x.fillRect(a[0] + (b[0] - a[0]) * t + Math.cos(e) * d, a[1] + (b[1] - a[1]) * t + Math.sin(e) * d, k, k); } }
}
/** The outline of a stamp around 0, 0, about 2 wide. */
export function outline(x: X, k: Stamp): void {
  x.beginPath(); switch (k) {
    case 'circle': x.arc(0, 0, 1, 0, 7); break; case 'square': x.rect(-0.88, -0.88, 1.76, 1.76); break; case 'triangle': x.moveTo(0, -1); x.lineTo(1.02, 0.8); x.lineTo(-1.02, 0.8); x.closePath(); break; case 'ring': x.arc(0, 0, 1, 0, 2 * P); x.moveTo(0.58, 0); x.arc(0, 0, 0.58, 0, 2 * P, true); break;
    case 'heart': x.moveTo(0, 0.95); x.bezierCurveTo(-1.7, -0.2, -0.95, -1.35, 0, -0.5); x.bezierCurveTo(0.95, -1.35, 1.7, -0.2, 0, 0.95); break;
    case 'star': case 'burst': { const n = k === 'star' ? 5 : 12; const q = k === 'star' ? 0.45 : 0.62; for (let i = 0; i < n * 2; i++) { const r = i % 2 ? q : 1.05; const a = i * P / n - P / 2; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.closePath(); break; }
    case 'flower': for (let i = 0; i < 6; i++) { const a = i * P / 3; x.moveTo(Math.cos(a) * 0.58 + 0.42, Math.sin(a) * 0.58); x.arc(Math.cos(a) * 0.58, Math.sin(a) * 0.58, 0.42, 0, 2 * P); } break;
    case 'leaf': x.moveTo(-0.9, 0.9); x.bezierCurveTo(-1.1, -0.5, -0.1, -1.1, 1, -1); x.bezierCurveTo(1.1, 0.1, 0.5, 1.1, -0.9, 0.9); break; case 'moon': x.arc(0, 0, 1, P * 0.35, P * 1.65); x.bezierCurveTo(-0.35, -0.6, -0.35, 0.6, 0.454, 0.891); break;
    case 'cloud': x.moveTo(-0.7, 0.6); x.arc(-0.65, 0.2, 0.4, P / 2, P * 1.4); x.arc(-0.1, -0.2, 0.55, P * 1.1, P * 1.8); x.arc(0.62, 0.15, 0.45, P * 1.4, P * 0.5); x.closePath(); break; case 'drop': x.moveTo(0, -1.05); x.bezierCurveTo(0.35, -0.4, 0.8, 0, 0.8, 0.35); x.arc(0, 0.35, 0.8, 0, P); x.bezierCurveTo(-0.8, 0, -0.35, -0.4, 0, -1.05); break;
  }
}
export function stamp(x: X, k: Stamp, c: string, s: number, at: readonly [number, number], turn = 0): void { x.save(); x.translate(...at); x.rotate(turn); x.scale(s, s); outline(x, k); x.fillStyle = c; x.fill('nonzero'); if (k === 'flower') { x.beginPath(); x.arc(0, 0, 0.3, 0, 7); x.fillStyle = c === '#ffcf33' ? '#ff7f3f' : '#ffcf33'; x.fill(); } if (k === 'leaf') { x.beginPath(); x.moveTo(-0.8, 0.8); x.lineTo(0.5, -0.5); x.lineWidth = 0.09; x.strokeStyle = shade(c, -0.25); x.stroke(); } x.restore(); }
/** The bucket: fills the area around a point that has about the same color. */
export function pour(x: X, c: string, at: readonly [number, number]): void {
  const im = x.getImageData(0, 0, EW, EH); const d = im.data; const [r, g, b] = rgb(c) as [number, number, number]; const x0 = Math.floor(at[0]); const y0 = Math.floor(at[1]); if (x0 < 0 || y0 < 0 || x0 >= EW || y0 >= EH) return; const o = (y0 * EW + x0) * 4; const R = d[o]!; const G = d[o + 1]!; const B = d[o + 2]!; const done = new Uint8Array(EW * EH); const near = (i: number): boolean => !done[i] && Math.abs(d[i * 4]! - R) + Math.abs(d[i * 4 + 1]! - G) + Math.abs(d[i * 4 + 2]! - B) < 90; const todo = [y0 * EW + x0];
  while (todo.length) { let i = todo.pop()!; if (!near(i)) continue; const row = Math.floor(i / EW) * EW; while (i > row && near(i - 1)) i--; let up = false; let dn = false; for (; i < row + EW && near(i); i++) { done[i] = 1; if (i >= EW) { const q = near(i - EW); if (q && !up) todo.push(i - EW); up = q; } if (i < EW * (EH - 1)) { const q = near(i + EW); if (q && !dn) todo.push(i + EW); dn = q; } } }
  // one pixel further, so that no light edge stays around soft lines
  for (let i = 0; i < done.length; i++) if (done[i] === 1 || (i % EW && done[i - 1] === 1) || done[i + 1] === 1 || done[i - EW] === 1 || done[i + EW] === 1) { d[i * 4] = r; d[i * 4 + 1] = g; d[i * 4 + 2] = b; d[i * 4 + 3] = 255; } x.putImageData(im, 0, 0);
}
/** The painting as a small picture for the save, never over the limit. */
export function keepable(from: HTMLCanvasElement): string {
  const c = document.createElement('canvas'); let k = 1; for (let turn = 0; turn < 4; turn++, k *= 0.75) { c.width = Math.round(ART_W * k); c.height = Math.round(ART_H * k); const x = c.getContext('2d')!; x.imageSmoothingQuality = 'high'; x.drawImage(from, 0, 0, c.width, c.height); for (const q of [0.86, 0.76, 0.64, 0.52, 0.4]) { const u = c.toDataURL('image/jpeg', q); if (u.length <= ART_MOST) return u; } } return '';
}
