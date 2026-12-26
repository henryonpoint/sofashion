type X = CanvasRenderingContext2D; const P = Math.PI;
const disc = (x: X, a: number, b: number, r: number, c: string): void => { x.fillStyle = c; x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); };
const poly = (x: X, p: number[], c: string): void => { x.fillStyle = c; x.beginPath(); for (let i = 0; i < p.length; i += 2) x.lineTo(p[i]!, p[i + 1]!); x.fill(); };
const bg = (x: X, a: string, b = a): void => { const g = x.createLinearGradient(0, 0, 0, 200); g.addColorStop(0, a); g.addColorStop(1, b); x.fillStyle = g; x.fillRect(0, 0, 200, 200); };
const waves = (x: X, y: number, n: number, gap: number, cs: string[], h = 14): void => { for (let k = 0; k < n; k++) { x.fillStyle = cs[k % cs.length]!; x.beginPath(); x.moveTo(0, 200); for (let i = 0; i <= 200; i += 5) x.lineTo(i, y + k * gap + Math.sin(i / 26 + k * 1.1) * h); x.lineTo(200, 200); x.fill(); } };
const star = (x: X, a: number, b: number, r: number, c: string, k = 0.42, n = 5): void => { x.fillStyle = c; x.beginPath(); for (let i = 0; i < n * 2; i++) { const t = i * P / n - P / 2; const q = i % 2 ? r * k : r; x.lineTo(a + Math.cos(t) * q, b + Math.sin(t) * q); } x.fill(); };
/** The fronts of the twelve records, each on a square of 200. */
export const SLEEVES: readonly ((x: X) => void)[] = [
  // a low sun cut in slices over the sea
  (x) => { bg(x, '#ffb26b', '#ff6f7d'); disc(x, 100, 92, 62, '#fff0b8'); x.fillStyle = '#ff7f78'; for (let i = 0; i < 6; i++) x.fillRect(30, 96 + i * 10, 140, 1.5 + i * 1.4); waves(x, 148, 3, 17, ['#7a3f8f', '#5b2f7d', '#3b2350'], 5); },
  // plant shapes, paper cut
  (x) => { bg(x, '#fff0d6'); disc(x, 128, 74, 44, '#f2b33d'); for (const [a, r, c] of [[-0.9, 90, '#2f9c92'], [-0.35, 116, '#1f6f78'], [0.2, 104, '#2f9c92'], [0.75, 84, '#e8613c']] as const) { x.save(); x.translate(96, 188); x.rotate(a); x.fillStyle = c; x.beginPath(); x.ellipse(0, -r / 2, 17, r / 2, 0, 0, 7); x.fill(); x.strokeStyle = '#fff0d6'; x.lineWidth = 3; x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -r + 10); x.stroke(); x.restore(); } x.fillStyle = '#e8613c'; x.beginPath(); x.roundRect(68, 160, 60, 40, 8); x.fill(); },
  // two cherries
  (x) => { bg(x, '#ffd3e0'); x.fillStyle = '#ffc0d4'; for (let i = 0; i < 25; i++) disc(x, (i % 5) * 45 + 10, (i / 5 | 0) * 45 + 10, 7, '#ffc0d4'); x.strokeStyle = '#2f7d5a'; x.lineWidth = 7; x.lineCap = 'round'; x.beginPath(); x.moveTo(66, 126); x.quadraticCurveTo(78, 62, 128, 36); x.quadraticCurveTo(132, 84, 138, 112); x.stroke(); x.fillStyle = '#3fa373'; x.beginPath(); x.ellipse(98, 40, 30, 13, -0.35, 0, 7); x.fill(); disc(x, 64, 142, 33, '#e23d5e'); disc(x, 138, 134, 33, '#c92a4d'); disc(x, 53, 131, 8, '#ff9db2'); disc(x, 127, 123, 8, '#ff8aa3'); },
  // the moon over a road
  (x) => { bg(x, '#2b2466', '#7b52b8'); for (let i = 0; i < 26; i++) disc(x, (i * 67) % 200, (i * 41) % 110, 1.2 + (i % 3) * 0.7, '#fff3c4'); disc(x, 100, 66, 36, '#ffe9a8'); disc(x, 114, 58, 31, '#4a3b8c'); poly(x, [0, 130, 60, 96, 110, 130, 150, 104, 200, 132, 200, 200, 0, 200], '#241b52'); poly(x, [92, 126, 108, 126, 168, 200, 32, 200], '#ff8fb8'); for (let i = 0; i < 4; i++) x.fillStyle = '#fff3c4', x.fillRect(98 - i * 1.5, 134 + i * 17, 4 + i * 3, 9 + i * 2); },
  // rays and a lightning bolt
  (x) => { bg(x, '#f7d154'); x.fillStyle = '#ff9d3d'; for (let i = 0; i < 12; i++) { x.beginPath(); x.moveTo(100, 100); x.arc(100, 100, 160, i * P / 6, i * P / 6 + P / 12); x.fill(); } poly(x, [118, 18, 56, 112, 92, 112, 78, 184, 146, 82, 108, 82], '#3b2350'); poly(x, [112, 14, 50, 108, 86, 108, 72, 180, 140, 78, 102, 78], '#ffffff'); },
  // a rose window of petals
  (x) => { bg(x, '#c92a4d', '#8f1f45'); for (const [r, n, c] of [[84, 12, '#ff6f8b'], [60, 10, '#ffb3c4'], [36, 8, '#fff0d6']] as const) for (let i = 0; i < n; i++) { const a = i * 2 * P / n; disc(x, 100 + Math.cos(a) * r * 0.72, 100 + Math.sin(a) * r * 0.72, r * 0.3, c); } disc(x, 100, 100, 15, '#f2b33d'); },
  // clouds and a paper plane
  (x) => { bg(x, '#6fb9f2', '#d6efff'); for (const [a, b, r] of [[44, 156, 30], [82, 146, 38], [126, 158, 34], [168, 150, 32], [10, 170, 30]] as const) disc(x, a, b, r, '#ffffff'); x.fillStyle = '#fff'; x.fillRect(0, 160, 200, 40); poly(x, [36, 84, 168, 34, 108, 118, 92, 96], '#ffffff'); poly(x, [168, 34, 92, 96, 88, 126], '#c4dcf0'); poly(x, [168, 34, 108, 118, 98, 104], '#e6f2fb'); x.strokeStyle = '#ffffff'; x.lineWidth = 4; x.setLineDash([3, 11]); x.lineCap = 'round'; x.beginPath(); x.moveTo(78, 118); x.quadraticCurveTo(40, 150, 14, 96); x.stroke(); x.setLineDash([]); },
  // arches, one inside the other
  (x) => { bg(x, '#fff0d6'); ['#1f6f78', '#5fb8a8', '#f2b33d', '#e8613c', '#8f2f4a'].forEach((c, i) => { const r = 82 - i * 15; x.fillStyle = c; x.beginPath(); x.arc(100, 104, r, P, 0); x.lineTo(100 + r, 200); x.lineTo(100 - r, 200); x.fill(); }); },
  // a heart made of rings
  (x) => { bg(x, '#4a3b9c', '#8a5bd0'); ['#ff5a92', '#ffd45e', '#5fe0d0', '#ff9dc0'].forEach((c, i) => { const k = 1 - i * 0.22; x.save(); x.translate(100, 104); x.scale(k, k); x.fillStyle = c; x.beginPath(); x.moveTo(0, 66); x.bezierCurveTo(-118, -14, -56, -92, 0, -34); x.bezierCurveTo(56, -92, 118, -14, 0, 66); x.fill(); x.restore(); }); },
  // neon grid with a glowing ball
  (x) => { bg(x, '#1f1440', '#5a1f6b'); x.strokeStyle = '#ff5fae'; x.lineWidth = 2; for (let i = -8; i <= 8; i++) { x.beginPath(); x.moveTo(100 + i * 7, 116); x.lineTo(100 + i * 44, 200); x.stroke(); } for (let i = 0; i < 6; i++) { const y = 116 + i * i * 3.4; x.beginPath(); x.moveTo(0, y); x.lineTo(200, y); x.stroke(); } disc(x, 100, 74, 46, '#5fe0d0'); disc(x, 100, 74, 38, '#ffd45e'); poly(x, [0, 116, 44, 84, 74, 116], '#2f1f5c'); poly(x, [132, 116, 164, 78, 200, 116], '#2f1f5c'); },
  // checkers and a star
  (x) => { bg(x, '#fff0d6'); x.fillStyle = '#3b2350'; for (let i = 0; i < 64; i++) if ((i + (i / 8 | 0)) % 2) x.fillRect((i % 8) * 25, (i / 8 | 0) * 25, 25, 25); disc(x, 100, 100, 72, '#6a5bd0'); star(x, 100, 104, 60, '#f2b33d', 0.5); star(x, 100, 104, 30, '#ff5a7a', 0.5); },
  // a wave with a small boat
  (x) => { bg(x, '#ffd9b8', '#ffb09a'); disc(x, 146, 52, 24, '#ff6f5c'); poly(x, [82, 96, 82, 34, 122, 96], '#ffffff'); poly(x, [76, 96, 76, 46, 50, 96], '#ffe9d0'); x.fillStyle = '#8f2f4a'; x.beginPath(); x.moveTo(42, 102); x.lineTo(130, 102); x.quadraticCurveTo(114, 126, 86, 126); x.quadraticCurveTo(56, 126, 42, 102); x.fill(); waves(x, 122, 4, 19, ['#7fd6c8', '#4fb3b0', '#2f8f98', '#1f6f78'], 7); },
];
