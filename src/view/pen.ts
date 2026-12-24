// Helpers for painting repeating patterns. Everything is drawn on a square of N by N.
export type Draw = (x: CanvasRenderingContext2D, a: string, b: string) => void;
export const N = 256;
export const fill = (x: CanvasRenderingContext2D, c: string): void => { x.fillStyle = c; x.fillRect(0, 0, N, N); };
export const line = (x: CanvasRenderingContext2D, p: number[]): void => { x.beginPath(); for (let i = 0; i < p.length; i += 2) x.lineTo(p[i]!, p[i + 1]!); x.stroke(); };
/** Draw something at each spot [x, y, scale, turn], and again over the edges so the pattern repeats without a seam. */
export const wrap = (x: CanvasRenderingContext2D, at: [number, number, number, number][], f: () => void): void => { for (const [u, v, k, r] of at) for (const i of [-N, 0, N]) for (const j of [-N, 0, N]) { if (u + i < -70 || u + i > N + 70 || v + j < -70 || v + j > N + 70) continue; x.save(); x.translate(u + i, v + j); x.rotate(r); x.scale(k, k); f(); x.restore(); } };
export const rnd = (i: number): number => { const v = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return v - Math.floor(v); };
export const heart = (x: CanvasRenderingContext2D, r: number): void => { x.beginPath(); x.moveTo(0, r); x.bezierCurveTo(-r * 1.7, -r * 0.1, -r * 0.8, -r * 1.3, 0, -r * 0.45); x.bezierCurveTo(r * 0.8, -r * 1.3, r * 1.7, -r * 0.1, 0, r); x.fill(); };
export const star = (x: CanvasRenderingContext2D, r: number): void => { x.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2; const q = i % 2 ? r * 0.5 : r; x.lineTo(Math.cos(a) * q, Math.sin(a) * q); } x.fill(); };
export const petals = (x: CanvasRenderingContext2D, n: number, off: number, a: number, b: number): void => { for (let i = 0; i < n; i++) { x.save(); x.rotate(i / n * Math.PI * 2); x.beginPath(); x.ellipse(off, 0, a, b, 0, 0, 7); x.fill(); x.restore(); } };
export const mixHex = (a: string, b: string, k: number): string => `#${[1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('')}`;
/** `size` is metres per repeat. `fine` paints it twice as sharp, for thin lines. */
export interface Pattern { size: number; fine?: boolean; draw: Draw }
