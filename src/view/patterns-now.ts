import { N, fill, line, mixHex, petals, rnd, wrap, type Pattern } from './pen';

type Ctx = CanvasRenderingContext2D;
/** Colors like mixHex, but a list to pick from. */
const tones = (a: string, b: string, l: readonly number[]): string[] => l.map((k) => mixHex(a, b, k));
/** One soft cloud of color. */
const puff = (x: Ctx, c: string, r: number, o: number): void => { const g = x.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, c + Math.round(o * 255).toString(16).padStart(2, '0')); g.addColorStop(1, `${c}00`); x.fillStyle = g; x.fillRect(-r, -r, r * 2, r * 2); };
const circle = (x: Ctx, u: number, v: number, r: number): void => { x.beginPath(); x.arc(u, v, r, 0, 7); x.fill(); };
/** A pointed leaf that starts at the middle and reaches right. */
const leaf = (x: Ctx, l: number, w: number): void => { x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(l * 0.45, -w, l, 0); x.quadraticCurveTo(l * 0.45, w, 0, 0); x.fill(); };
/** How high a painted dado reaches: the picture is 4 m tall and starts at the floor. */
const DADO = N - (N * 1.12) / 4;

/** Walls and floors of the "Right now" styles. */
const now: Record<string, Pattern> = {
  limewash: { size: 2.6, draw: (x, a, b) => { fill(x, a); for (let i = 0; i < 46; i++) wrap(x, [[rnd(i) * N, rnd(i + 60) * N, 0.7 + rnd(i + 9) * 0.6, rnd(i + 30) * 3]], () => { x.save(); x.scale(1.5, 0.75); puff(x, i % 3 ? b : mixHex(a, '#ffffff', 0.6), 44, 0.2); x.restore(); }); x.lineCap = 'round'; for (let i = 0; i < 90; i++) { x.strokeStyle = i % 2 ? b : mixHex(a, '#ffffff', 0.5); x.globalAlpha = 0.07; x.lineWidth = 3 + rnd(i) * 5; wrap(x, [[rnd(i + 200) * N, rnd(i + 300) * N, 1, rnd(i + 400) > 0.5 ? 0.7 : -0.7]], () => line(x, [-20, 0, 20, 0])); } x.globalAlpha = 1; } },
  /** Paint in two colors, the darker one up to a little over a metre. */
  colorblock: { size: 4, fine: true, draw: (x, a, b) => { fill(x, a); x.fillStyle = b; x.fillRect(0, DADO, N, N - DADO); x.fillStyle = mixHex(a, b, 0.45); x.fillRect(0, DADO - 4.6, N, 1.8); } },
  /** The same, with a scalloped edge. */
  scallopedge: { size: 4, fine: true, draw: (x, a, b) => { fill(x, a); x.fillStyle = b; x.fillRect(0, DADO, N, N - DADO); for (let i = 0; i <= 14; i++) circle(x, (i * N) / 14, DADO, N / 28 - 0.4); x.strokeStyle = b; x.lineWidth = 1; for (let i = 0; i <= 14; i++) { x.beginPath(); x.arc((i * N) / 14, DADO, N / 28 + 2.4, Math.PI * 1.06, Math.PI * 1.94); x.stroke(); } } },
  /** Bands that swoop around the room. */
  supergraphic: { size: 4, fine: true, draw: (x, a, b) => { fill(x, a); const l = tones(a, b, [1, 0.72, 0.44]); x.lineWidth = 11.5; for (let k = 0; k < 3; k++) { x.strokeStyle = l[k]!; x.beginPath(); for (let i = -6; i <= N + 6; i += 3) x.lineTo(i, 176 - k * 13 + Math.sin((i / N) * Math.PI * 2) * 15); x.stroke(); } } },
  awning: { size: 0.72, draw: (x, a, b) => { fill(x, a); x.fillStyle = b; x.fillRect(0, 0, N / 2, N); x.fillStyle = mixHex(a, b, 0.5); x.fillRect(N / 2 + 12, 0, 5, N); x.fillRect(N - 17, 0, 5, N); } },
  ticking: { size: 0.36, draw: (x, a, b) => { fill(x, a); x.fillStyle = b; for (const k of [0, 128]) { x.fillRect(k + 20, 0, 12, N); x.globalAlpha = 0.55; x.fillRect(k + 42, 0, 5, N); x.fillRect(k + 5, 0, 5, N); x.globalAlpha = 1; } } },
  cafecheck: { size: 0.32, draw: (x, a, b) => { fill(x, a); x.fillStyle = b; x.globalAlpha = 0.5; for (const k of [0, 128]) { x.fillRect(k, 0, 64, N); x.fillRect(0, k, N, 64); } x.globalAlpha = 0.1; x.strokeStyle = b; x.lineWidth = 2; for (let k = 0; k < N; k += 8) line(x, [k, 0, k, N]); x.globalAlpha = 1; } },
  /** Big open garden flowers, all in shades of two colors. */
  bouquet: { size: 1.25, fine: true, draw: (x, a, b) => {
    fill(x, a); const [soft, mid, deep] = tones(a, b, [0.34, 0.66, 1]) as [string, string, string]; const green = mixHex(mixHex(a, b, 0.55), '#6f7f55', 0.62);
    wrap(x, [[66, 70, 1, 0.2], [194, 198, 1.08, 1.5], [200, 62, 0.62, 2.6], [58, 200, 0.66, 4]], () => {
      x.strokeStyle = green; x.lineWidth = 2; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(30, 26, 26, 62); x.moveTo(0, 0); x.quadraticCurveTo(-34, 14, -56, 40); x.stroke(); x.fillStyle = green;
      for (const [u, v, r] of [[24, 34, 0.4], [26, 48, 2.2], [-34, 18, 2.6], [-46, 28, 0.9], [20, -20, -0.7], [-22, -22, -2.4]] as const) { x.save(); x.translate(u, v); x.rotate(r); leaf(x, 25, 8); x.restore(); }
      x.fillStyle = soft; petals(x, 7, 20, 15, 11); x.fillStyle = mid; x.save(); x.rotate(0.4); petals(x, 6, 12, 11, 8); x.restore(); x.fillStyle = soft; petals(x, 5, 7, 7, 5); x.fillStyle = deep; circle(x, 0, 0, 4.4);
      x.strokeStyle = deep; x.globalAlpha = 0.4; x.lineWidth = 0.9; for (let i = 0; i < 7; i++) { x.save(); x.rotate((i / 7) * Math.PI * 2); line(x, [14, 0, 30, 0]); x.restore(); } x.globalAlpha = 1;
      x.fillStyle = mid; for (const [u, v] of [[27, 66], [-60, 43]] as const) { x.save(); x.translate(u, v); petals(x, 5, 5, 5, 3.6); x.restore(); }
    });
  } },
  /** Thin stems that climb, with buds. */
  vine: { size: 0.95, fine: true, draw: (x, a, b) => { fill(x, a); const green = mixHex(b, a, 0.18); const bud = mixHex(b, a, 0.42); for (const o of [0, 1]) { x.strokeStyle = green; x.lineWidth = 2.4; const at = (v: number): number => 64 + o * 128 + Math.sin((v / N) * Math.PI * 2 + o * 2.4) * 22; x.beginPath(); for (let v = -8; v <= N + 8; v += 4) x.lineTo(at(v), v); x.stroke(); for (let i = -1; i < 9; i++) { const v = i * 32 + o * 16; const s = i & 1 ? 1 : -1; x.save(); x.translate(at(v), v); x.rotate(s > 0 ? -0.5 : Math.PI + 0.5); x.fillStyle = green; leaf(x, 31, 9); x.rotate(s * 1.1); x.lineWidth = 1.4; line(x, [0, 0, 17, 0]); x.translate(20, 0); x.fillStyle = bud; petals(x, 5, 4.6, 4.8, 3.4); x.restore(); } } } },
  /** Squares that miss a beat here and there. */
  brokencheck: { size: 1.2, draw: (x, a, b) => { fill(x, a); const m = mixHex(a, b, 0.45); const q = N / 6; const on = ['101010', '010001', '101110', '000101', '111010', '010100']; on.forEach((r, j) => [...r].forEach((v, i) => { x.fillStyle = v === '1' ? b : (i * 5 + j * 3) % 11 === 0 ? m : a; x.fillRect(i * q, j * q, q + 0.5, q + 0.5); })); x.strokeStyle = mixHex(a, b, 0.22); x.lineWidth = 1.2; for (let k = 0; k <= 6; k++) { line(x, [k * q, 0, k * q, N]); line(x, [0, k * q, N, k * q]); } } },
  fans: { size: 0.56, fine: true, draw: (x, a, b) => { fill(x, a); for (let j = 0; j <= 5; j++) for (let i = -1; i <= 4; i++) { const u = i * 64 + (j & 1 ? 32 : 0); const v = j * 64 - 32; for (const [r, c] of [[36.5, a], [32.5, b], [25, a], [21.5, b], [14, a]] as const) { x.fillStyle = c; x.beginPath(); x.arc(u + 0, v + 32, r, Math.PI, 0); x.fill(); } } } },
  /** Tiny square tiles, no two quite the same. */
  mosaic: { size: 0.5, fine: true, draw: (x, a, b) => { fill(x, b); const q = N / 12; const l = [a, a, mixHex(a, b, 0.1), mixHex(a, '#ffffff', 0.18), mixHex(a, '#4a3a3a', 0.07), a]; for (let i = 0; i < 12; i++) for (let j = 0; j < 12; j++) { x.fillStyle = l[Math.floor(rnd(i * 13 + j * 7) * 6)]!; x.fillRect(i * q + 1.2, j * q + 1.2, q - 2.4, q - 2.4); } } },
  finechips: { size: 1.1, fine: true, draw: (x, a, b) => { fill(x, a); const l = [b, mixHex(b, a, 0.45), mixHex(b, '#ffffff', 0.55), mixHex(b, '#5a4a44', 0.4)]; for (let i = 0; i < 150; i++) { x.fillStyle = l[i % 4]!; const k = 0.35 + rnd(i + 7) * 0.75; wrap(x, [[rnd(i) * N, rnd(i + 500) * N, k, rnd(i + 900) * 6]], () => { x.beginPath(); x.moveTo(-6, -2); x.lineTo(0, -5); x.lineTo(6, -1); x.lineTo(3, 5); x.lineTo(-4, 4); x.fill(); }); } } },
  cork: { size: 1, draw: (x, a, b) => { fill(x, a); const l = [b, mixHex(a, '#ffffff', 0.3), mixHex(a, b, 0.5), mixHex(b, '#2a1a10', 0.35)]; for (let i = 0; i < 700; i++) { x.fillStyle = l[i % 4]!; x.globalAlpha = 0.45; wrap(x, [[rnd(i) * N, rnd(i + 1000) * N, 0.5 + rnd(i + 5) * 0.9, rnd(i + 2000) * 6]], () => { x.beginPath(); x.ellipse(0, 0, 4.4, 2.2, 0, 0, 7); x.fill(); }); } x.globalAlpha = 0.28; x.strokeStyle = b; x.lineWidth = 1.6; for (const k of [0, 128]) { line(x, [k, 0, k, N]); line(x, [0, k, N, k]); } x.globalAlpha = 1; } },
  oldboards: { size: 1.7, fine: true, draw: (x, a, b) => { fill(x, a); const n = 8; const q = N / n; for (let j = 0; j < n; j++) { x.fillStyle = b; x.globalAlpha = [0.08, 0.4, 0.2, 0.52, 0.02, 0.3, 0.14, 0.44][j]!; x.fillRect(0, j * q, N, q); x.strokeStyle = b; x.lineWidth = 0.9; for (let g = 0; g < 5; g++) { x.globalAlpha = 0.3; const v = j * q + 4 + g * 5.6; x.beginPath(); for (let u = 0; u <= N; u += 8) x.lineTo(u, v + Math.sin((u / N) * Math.PI * 2 * (1 + (g % 2)) + j + g) * 1.5); x.stroke(); } x.globalAlpha = 0.9; x.strokeStyle = mixHex(b, '#120a06', 0.45); x.lineWidth = 1.3; line(x, [0, j * q, N, j * q]); const k = (j * 83 + 20) % N; line(x, [k, j * q, k, (j + 1) * q]); } x.globalAlpha = 1; } },
  gridtile: { size: 0.9, fine: true, draw: (x, a, b) => { fill(x, a); const q = N / 6; for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) { x.fillStyle = rnd(i * 7 + j * 11) > 0.5 ? mixHex(a, '#ffffff', 0.09) : mixHex(a, '#3a2a2a', 0.05); x.fillRect(i * q, j * q, q, q); } x.strokeStyle = b; x.lineWidth = 2.2; for (let k = 0; k <= 6; k++) { line(x, [k * q, 0, k * q, N]); line(x, [0, k * q, N, k * q]); } } },
  softpile: { size: 0.9, draw: (x, a, b) => { fill(x, a); x.lineCap = 'round'; const l = [b, mixHex(a, '#ffffff', 0.4), mixHex(a, b, 0.5)]; for (let i = 0; i < 1100; i++) { x.strokeStyle = l[i % 3]!; x.globalAlpha = 0.34; x.lineWidth = 2.2; wrap(x, [[rnd(i) * N, rnd(i + 3000) * N, 1, rnd(i + 6000) * 6]], () => line(x, [-3.4, 0, 3.4, 1])); } x.globalAlpha = 1; } },
};
export default now;
