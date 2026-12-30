/** The painted sky inside the dome: its pictures of stars, and how they are painted. No three. */
export const SKY = { day: ['#6fbdf2', '#e3f3fb'], sunset: ['#8a7fd8', '#ffc9a0'], night: ['#1a1a4e', '#5a4c9a'] } as const;
/** A picture of stars: points a size of about 1 around the middle, y up; `l` joins them in the order a finger draws. */
export interface Figure { id: string; pic: string; a: number; r: number; s: number; p: [number, number][]; l: number[] }
const R = Math.PI / 4;
export const FIGURES: readonly Figure[] = [
  { id: 'cat', pic: 'cat', a: 0, r: 0.7, s: 0.132, p: [[-0.9, -0.7], [-0.75, 0.3], [-0.85, 0.95], [-0.4, 0.55], [0, 0.95], [0.05, 0.25], [0.65, -0.05], [0.7, -0.75], [1.15, 0.45]], l: [0, 1, 2, 3, 4, 5, 6, 7, 0, -1, 6, 8] },
  { id: 'cup', pic: 'coffee', a: R, r: 0.7, s: 0.112, p: [[-0.8, 0.45], [0.55, 0.45], [0.4, -0.55], [-0.6, -0.55], [1.05, 0.2], [0.85, -0.3], [-0.2, 0.85], [0.1, 1.2]], l: [0, 1, 2, 3, 0, -1, 1, 4, 5, 2, -1, 6, 7] },
  { id: 'whale', pic: 'whale', a: 2 * R, r: 0.7, s: 0.125, p: [[-1, 0], [-0.6, 0.55], [0.15, 0.5], [0.75, 0], [1.15, 0.55], [1.25, 0.05], [0.2, -0.5], [-0.65, -0.45]], l: [0, 1, 2, 3, 4, 5, 3, 6, 7, 0] },
  { id: 'heel', pic: 'k-heel', a: 3 * R, r: 0.7, s: 0.112, p: [[-1.05, -0.5], [-0.75, -0.15], [0, -0.05], [0.75, 0.85], [1.0, 0.45], [0.85, -0.7], [0.1, -0.4]], l: [0, 1, 2, 3, 4, 5, 4, 6, 0] },
  { id: 'umbrella', pic: 'umbrella', a: 4 * R, r: 0.7, s: 0.125, p: [[-1, 0.1], [-0.55, 0.75], [0, 0.95], [0.55, 0.75], [1, 0.1], [0, 0.15], [0, -0.75], [0.35, -0.8]], l: [0, 1, 2, 3, 4, 5, 0, -1, 2, 5, 6, 7] },
  { id: 'bow', pic: 's-bow', a: 5 * R, r: 0.7, s: 0.112, p: [[0, 0], [-1, 0.55], [-1, -0.4], [1, 0.55], [1, -0.4], [-0.45, -1], [0.45, -1]], l: [0, 1, 2, 0, 3, 4, 0, 5, -1, 0, 6] },
  { id: 'book', pic: 'book', a: 6 * R, r: 0.7, s: 0.119, p: [[0, 0.35], [-1, 0.6], [-1, -0.45], [0, -0.7], [1, -0.45], [1, 0.6]], l: [0, 1, 2, 3, 4, 5, 0, 3] },
  { id: 'leaf', pic: 'co-leaf', a: 7 * R, r: 0.7, s: 0.125, p: [[0, -1], [0, -0.45], [-0.8, -0.45], [-0.6, 0], [-1, 0.35], [-0.35, 0.4], [0, 1], [0.35, 0.4], [1, 0.35], [0.6, 0], [0.8, -0.45]], l: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 1] },
];
/** Where a star of a figure is on the round picture: angle from the back and distance from the top, both 0 to 1 at the rim. Down is towards the rim. */
export function star(f: Figure, i: number): [a: number, r: number] { const [x, y] = f.p[i]!; const u = x * f.s; const v = f.r - y * f.s; const r = Math.hypot(u, v); return [f.a + Math.atan2(u, v), r]; }
export function paintSky(): HTMLCanvasElement {
  const N = 1400; const c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d')!; const g = x.createRadialGradient(N / 2, N / 2, 0, N / 2, N / 2, N / 2); g.addColorStop(0, '#274d8c'); g.addColorStop(0.45, '#2a5c93'); g.addColorStop(0.8, '#3a7f9c'); g.addColorStop(1, '#5aa3a6'); x.fillStyle = g; x.fillRect(0, 0, N, N); const rnd = (i: number): number => { const s = Math.sin(i * 91.7) * 43758.5; return s - Math.floor(s); };
  const at = (a: number, r: number): [number, number] => [N / 2 + Math.sin(a) * r * N / 2, N / 2 + (N / 2 - (N / 2 - Math.cos(a) * r * N / 2)) * -1]; x.save();
  // Soft clouds around the rim, the milky way across the top.
  for (let L = 0; L < 4; L++) for (let i = 0; i < 150; i++) { const k = i + L * 170; const a = i / 150 * 6.283 + rnd(k) * 0.05; const lump = 0.945 + L * 0.018 - (0.045 * Math.abs(Math.sin(a * (4 + L) + L)) + 0.03 * Math.abs(Math.sin(a * (9 + L * 2) + 1))); const [u, v] = at(a, lump + 0.05); const q = 26 + rnd(k + 50) * 22; const h = [['90,150,176'], ['150,178,190'], ['226,196,190'], ['255,233,212']][L]![0]!; const f = x.createRadialGradient(u, v, q * 0.3, u, v, q); f.addColorStop(0, `rgba(${h},.8)`); f.addColorStop(0.75, `rgba(${h},.5)`); f.addColorStop(1, `rgba(${h},0)`); x.fillStyle = f; x.beginPath(); x.arc(u, v, q, 0, 7); x.fill(); }
  for (let i = 0; i < 420; i++) { const t = rnd(i + 3) * 2 - 1; const o = (rnd(i + 8) + rnd(i + 77) - 1) * 0.16; x.globalAlpha = 0.05; x.fillStyle = i % 3 ? '#cfe0ff' : '#ffd9ec'; x.beginPath(); x.arc(N / 2 + (t * 0.62 + o * 0.6) * N / 2, N / 2 + (t * -0.4 + o) * N / 2, 16 + rnd(i) * 40, 0, 7); x.fill(); } x.globalAlpha = 1;
  // Twelve golden ribs of fine lines and two rings.
  x.strokeStyle = '#e9bd6a'; for (const [r, w] of [[0.235, 3], [0.25, 1.4], [0.965, 5], [0.985, 2]] as const) { x.lineWidth = w; x.beginPath(); x.arc(N / 2, N / 2, r * N / 2, 0, 7); x.stroke(); } x.lineWidth = 1.2; x.globalAlpha = 0.5; for (let i = 0; i < 8; i++) { const a = (i + 0.5) * R; x.beginPath(); x.moveTo(...at(a, 0.25)); x.lineTo(...at(a, 0.9)); x.stroke(); } x.globalAlpha = 1;
  // The sun and the moon share the middle.
  for (let i = 0; i < 16; i++) { const a = i * R / 2; x.fillStyle = i % 2 ? '#f3c56a' : '#ffe0a0'; x.beginPath(); x.moveTo(...at(a - 0.16, 0.12)); x.lineTo(...at(a, i % 2 ? 0.185 : 0.215)); x.lineTo(...at(a + 0.16, 0.12)); x.fill(); } x.fillStyle = '#ffd98c'; x.beginPath(); x.arc(N / 2, N / 2, 0.12 * N / 2, 0, 7); x.fill(); x.fillStyle = '#fff4d8'; x.beginPath(); x.arc(N / 2, N / 2, 0.1 * N / 2, Math.PI / 2, Math.PI * 1.5); x.bezierCurveTo(N / 2 - 42, N / 2 - 30, N / 2 - 42, N / 2 + 30, N / 2, N / 2 + 0.1 * N / 2); x.fill();
  x.lineJoin = x.lineCap = 'round'; const pts = FIGURES.map((f) => f.p.map((_, i) => at(...star(f, i))));
  FIGURES.forEach((f, k) => { const p = pts[k]!; x.save(); x.globalAlpha = 0.13; x.fillStyle = '#ffe6b8'; x.beginPath(); for (const i of f.l) { if (i < 0) break; x.lineTo(...p[i]!); } x.fill(); x.restore(); for (const [w, h, al] of [[7, '#ffd98c', 0.18], [2.2, '#ffe9bd', 0.8]] as const) { x.globalAlpha = al; x.lineWidth = w; x.strokeStyle = h; x.beginPath(); let up = true; for (const i of f.l) { if (i < 0) { up = true; continue; } if (up) x.moveTo(...p[i]!); else x.lineTo(...p[i]!); up = false; } x.stroke(); } x.globalAlpha = 1; });
  // Stars are holes in the picture's alpha: there it shines by itself at night.
  const shine = (u: number, v: number, r: number): void => { const q = x.createRadialGradient(u, v, 0, u, v, r); q.addColorStop(0, 'rgba(0,0,0,.95)'); q.addColorStop(0.35, 'rgba(0,0,0,.6)'); q.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = q; x.beginPath(); x.arc(u, v, r, 0, 7); x.fill(); };
  const sp = (u: number, v: number, r: number): void => { x.fillStyle = '#fff3cf'; x.beginPath(); for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8; const q = i % 2 ? r * 0.36 : i % 4 ? r * 0.62 : r; x.lineTo(u + Math.sin(a) * q, v - Math.cos(a) * q); } x.fill(); }; for (const l of pts) for (const [u, v] of l) sp(u, v, 13);
  x.globalCompositeOperation = 'destination-out'; for (const l of pts) for (const [u, v] of l) shine(u, v, 20); shine(N / 2, N / 2, 150); x.restore(); return c;
}
