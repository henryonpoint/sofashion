import * as THREE from 'three';
import { edge, PAINTS, PATS, SHAPES, STICKERS, type Board, type Mark } from '../game/keepsakes';
import { paint, toyMaterial } from './material';

type C = CanvasRenderingContext2D; const W = 256; const H = 896; const R = 34; const N = 10;
/** The board itself: standing on its tail at y = 0, painted side to +z. */
function shape(b: Board): THREE.BufferGeometry {
  const { l, w } = SHAPES[b.shape]!; const pos: number[] = []; const uv: number[] = []; const idx: number[] = [];
  for (const side of [1, -1]) for (let i = 0; i <= R; i++) {
    const t = i / R; const hw = edge(b.shape, t) * w; const bend = 0.16 * Math.max(0, t - 0.55) ** 2 * 4 * 0.6 + 0.05 * Math.max(0, 0.2 - t) * 2; const fat = 0.036 * Math.min(1, hw * 9);
    for (let j = 0; j <= N; j++) { const u = -Math.cos(j / N * Math.PI); const x = u * hw; pos.push(x, t * l, bend + side * fat * Math.sqrt(Math.max(0, 1 - u * u)) ** 0.8); uv.push(0.5 + x / w, t); }
  }
  const row = N + 1; const half = (R + 1) * row; for (let s = 0; s < 2; s++) for (let i = 0; i < R; i++) for (let j = 0; j < N; j++) { const a = s * half + i * row + j; const [p, q] = s ? [a + row, a + 1] : [a + 1, a + row]; idx.push(a, p, q, q, p, a + row + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return paint(g, '#ffffff');
}
const mix = (a: string, b: string, k: number): string => `#${new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString()}`;
/** The paint under the stickers. Lengths are in pixels of the canvas. */
function under(c: C, b: Board): void {
  const base = PAINTS[b.base]!; const col = PAINTS[b.col]!; c.fillStyle = base; c.fillRect(0, 0, W, H); const pat = PATS[b.pat]; c.fillStyle = c.strokeStyle = col; c.lineCap = 'round';
  if (pat === 'stripe') { c.fillRect(W * 0.3, 0, W * 0.11, H); c.fillRect(W * 0.59, 0, W * 0.11, H); c.fillStyle = mix(base, col, 0.45); c.fillRect(W * 0.44, 0, W * 0.12, H); }
  if (pat === 'sunset') { [0.18, 0.4, 0.68, 1].forEach((k, i) => { c.fillStyle = mix(base, col, k); c.fillRect(0, H * (0.42 + i * 0.145), W, H); }); c.fillStyle = mix(col, '#fff3b8', 0.35); c.beginPath(); c.ellipse(W / 2, H * 0.42, W * 0.3, W * 0.3, 0, Math.PI, 0); c.fill(); }
  if (pat === 'waves') for (let i = 0; i < 4; i++) { c.fillStyle = mix(base, col, 0.4 + i * 0.2); const y = H * (0.56 + i * 0.12); c.beginPath(); c.moveTo(0, H); c.lineTo(0, y); for (let x = 0; x <= W; x += 8) c.lineTo(x, y + Math.sin(x / W * 6.28 * 1.5 + i * 1.7) * 26); c.lineTo(W, H); c.fill(); }
  if (pat === 'swirl') { c.lineWidth = 26; for (const [x, y, k] of [[0.3, 0.2, 1], [0.72, 0.42, -1], [0.3, 0.64, 1], [0.7, 0.86, -1]] as const) { c.beginPath(); for (let a = 0; a < 11; a += 0.2) { const r = a * 9; const px = W * x + Math.cos(a * k) * r; const py = H * y + Math.sin(a * k) * r; if (a) c.lineTo(px, py); else c.moveTo(px, py); } c.stroke(); } }
  if (pat === 'dots') for (let j = 0; j < 15; j++) for (let i = 0; i < 4; i++) { c.beginPath(); c.arc((i + (j % 2 ? 0.9 : 0.4)) * W / 4, j * 62 + 26, 17, 0, 7); c.fill(); }
  c.fillStyle = 'rgba(80,50,60,.28)'; c.fillRect(W / 2 - 2, 0, 4, H);
}
/** Stickers, drawn around the middle of a 32 × 32 picture. The panel shows the same ones. */
export function sticker(k: number, c: string): string {
  const w = '#fff8ee'; const soft = mix(c, '#ffffff', 0.4); switch (STICKERS[k]) {
    case 'spray': return `<circle cx="16" cy="16" r="6" fill="${c}"/>${[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => `<circle cx="${16 + Math.cos(i * 0.7) * (9 + i % 3 * 2)}" cy="${16 + Math.sin(i * 0.7) * (9 + i % 3 * 2)}" r="${1.2 + i % 2}" fill="${c}"/>`).join('')}`;
    case 'flower': return `${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="16" cy="8" rx="5.500" ry="6.800" fill="${c}" stroke="${w}" stroke-width="1" transform="rotate(${a} 16 16)"/>`).join('')}<circle cx="16" cy="16" r="4" fill="#ffd95e"/>`;
    case 'heart': return `<path d="M16 28C2 18 3 6 10 5c4 0 6 4 6 5 0-1 2-5 6-5 7 1 8 13-6 23z" fill="${c}" stroke="${w}" stroke-width="1.600"/>`;
    case 'star': return `<path d="M16 2.500l4 9 9.500 1-7.200 6.400L24.500 28.500 16 23.400 7.500 28.500l2.200-9.600L2.500 12.500l9.500-1z" fill="${c}" stroke="${w}" stroke-width="1.600" stroke-linejoin="round"/>`;
    case 'sun': return `<g stroke="${c}" stroke-width="2.600" stroke-linecap="round">${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<path d="M16 2v4" transform="rotate(${a} 16 16)"/>`).join('')}</g><circle cx="16" cy="16" r="7.500" fill="${c}" stroke="${w}" stroke-width="1.200"/>`;
    case 'wave': return `<path d="M2 25C4 12 12 5 20 6c7 1 9 8 4 11-4 2-8-1-6-4-5 1-4 9 12 12z" fill="${c}" stroke="${w}" stroke-width="1.500" stroke-linejoin="round"/>`;
    case 'palm': return `<path d="M15 29c0-8 0-12 3-17" stroke="#a86a45" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M18 12C14 6 7 6 4 12c5-2 9-2 14 0zM18 12c1-7 8-9 12-5-5 0-8 2-12 5zM18 12c-6 0-10 4-9 10 2-5 5-8 9-10zM18 12c6-1 10 3 10 9-3-5-6-7-10-9z" fill="${c}" stroke="${w}" stroke-width=".800"/>`;
    default: return `<path d="M16 28L5 18C3 9 9 4 16 4s13 5 11 14z" fill="${c}" stroke="${w}" stroke-width="1.400" stroke-linejoin="round"/><path d="M16 26V8M16 26L10 10M16 26l6-16" stroke="${soft}" stroke-width="1.800" stroke-linecap="round"/>`;
  }
}
/* One small canvas per sticker and color, so stamping is quick. They are few and belong to nobody. */
const stamps = new Map<string, Promise<HTMLImageElement>>();
const stamp = (k: number, col: number): Promise<HTMLImageElement> => { const key = `${k} ${col}`; let q = stamps.get(key); if (!q) stamps.set(key, q = new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 32 32">${sticker(k, PAINTS[col]!)}</svg>`)}`; })); return q; };
export interface BoardView { o: THREE.Mesh; /** New shape, paint and all marks. */ show(b: Board): void; /** Only one more mark. */ add(b: Board, m: Mark): void; free(): void }
export function makeBoard(b: Board): BoardView {
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d')!; const map = new THREE.CanvasTexture(cv); map.colorSpace = THREE.NoColorSpace; map.anisotropy = 4; const mat = toyMaterial({ map }); const o = new THREE.Mesh(shape(b), mat); let now = b.shape; let turn = 0; let gone = false;
  const put = (q: Board, m: Mark, pic: HTMLImageElement | null): void => {
    const { l, w } = SHAPES[q.shape]!; const kx = W / w; const ky = H / l; const x = m.x * W; const y = (1 - m.y) * H;
    if (!pic) { c.fillStyle = PAINTS[m.c]!; c.save(); c.translate(x, y); c.scale(kx, ky); for (let i = 0; i < 26; i++) { const a = i * 2.4 + m.x * 40; const r = 0.011 * Math.sqrt(i) + (i % 5 === 0 ? 0.012 : 0); c.globalAlpha = i < 12 ? 0.75 : 0.45; c.beginPath(); c.arc(Math.cos(a) * r, Math.sin(a) * r, i < 12 ? 0.014 : 0.006, 0, 7); c.fill(); } c.restore(); return; }
    const r = 0.17; c.save(); c.translate(x, y); c.scale(kx, ky); c.rotate(((m.x * 7 + m.y * 13) % 1 - 0.5) * 0.6); c.drawImage(pic, -r / 2, -r / 2, r, r); c.restore();
  };
  const show = (q: Board): void => { if (q.shape !== now) { o.geometry.dispose(); o.geometry = shape(q); now = q.shape; } const mine = ++turn; void Promise.all(q.marks.map((m) => (m.k ? stamp(m.k, m.c) : null))).then((pics) => { if (gone || mine !== turn) return; under(c, q); q.marks.forEach((m, i) => put(q, m, pics[i]!)); map.needsUpdate = true; }); };
  under(c, b); show(b);
  return { o, show, add: (q, m) => { const mine = turn; void Promise.resolve(m.k ? stamp(m.k, m.c) : null).then((pic) => { if (gone || mine !== turn) return; put(q, m, pic); map.needsUpdate = true; }); }, free: () => { gone = true; o.removeFromParent(); o.geometry.dispose(); mat.dispose(); map.dispose(); } };
}
/** The outline as a drawing for the panel. */
export function outline(s: number, fill = '#4fb4ea'): string { const { l, w } = SHAPES[s]!; const k = 29 / 2.2; const P = (t: number, d: number): string => `${(16 + d * edge(s, t) * w * k * 1.35).toFixed(1)} ${(16 + (0.5 - t) * l * k).toFixed(1)}`; const T = Array.from({ length: 25 }, (_, i) => i / 24); return `<path d="M${[...T.map((t) => P(t, 1)), ...T.reverse().map((t) => P(t, -1))].join('L')}z" fill="${fill}"/><path d="M16 ${(16 - l * k * 0.42).toFixed(1)}V${(16 + l * k * 0.42).toFixed(1)}" stroke="#fff" stroke-width="1.400"/>`; }
