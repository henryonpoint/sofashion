import { N, fill, line, mixHex, petals, rnd, wrap, type Pattern } from './pen';

/** Two walls from Starlight House. */
type X = CanvasRenderingContext2D;
const spot = (x: X, c: string, r: number, o: number, sx = 1, sy = 1): void => { x.save(); x.scale(sx, sy); const g = x.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, c + Math.round(o * 255).toString(16).padStart(2, '0')); g.addColorStop(0.55, c + Math.round(o * 170).toString(16).padStart(2, '0')); g.addColorStop(1, `${c}00`); x.fillStyle = g; x.fillRect(-r, -r, r * 2, r * 2); x.restore(); };
const house: Record<string, Pattern> = {
  /** Small flowers as if painted with a wet brush. */
  posy: { size: 1.05, fine: true, draw: (x, a, b) => {
    fill(x, a); const pale = mixHex(a, b, 0.3); const mid = mixHex(a, b, 0.52); const deep = mixHex(a, b, 0.8); const green = mixHex(a, '#8a9a74', 0.52);
    const at: [number, number, number, number][] = [[34, 40, 0.8, 0.3], [122, 22, 0.55, 2.1], [204, 58, 0.86, 1.2], [76, 112, 0.64, 4.4], [164, 128, 0.84, 5.4], [240, 142, 0.52, 0.7], [28, 176, 0.88, 2.6], [112, 202, 0.72, 0.1], [196, 214, 0.8, 3.5]];
    wrap(x, at, () => {
      x.lineCap = 'round'; x.strokeStyle = green; x.lineWidth = 1.5; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(8, 18, 2, 34); x.moveTo(4, 14); x.quadraticCurveTo(14, 18, 20, 14); x.stroke();
      for (const [u, v, r] of [[5, 22, 0.5], [3, 28, 2.5], [13, 17, -0.6]] as const) { x.save(); x.translate(u, v); x.rotate(r); x.globalAlpha = 0.75; x.fillStyle = green; x.beginPath(); x.ellipse(6, 0, 6.5, 2.6, 0, 0, 7); x.fill(); x.restore(); }
      for (let i = 0; i < 5; i++) { x.save(); x.rotate(i * 1.257 + 0.2); x.translate(7.5, 0); spot(x, i % 2 ? pale : mid, 9, 0.95, 1.05, 0.8); x.restore(); }
      x.globalAlpha = 0.5; x.fillStyle = mid; petals(x, 5, 4.4, 4, 2.4); x.globalAlpha = 1; spot(x, deep, 4, 0.8); x.save(); x.translate(21, 13); x.fillStyle = pale; petals(x, 4, 2.4, 2.8, 2); x.restore();
    });
    for (let i = 0; i < 16; i++) { x.globalAlpha = 0.5; x.fillStyle = i % 3 ? pale : green; x.beginPath(); x.arc(rnd(i + 3) * N, rnd(i + 40) * N, 1.3, 0, 7); x.fill(); } x.globalAlpha = 1;
  } },
  /** Glossy tiles up to the shelf, smooth paint above. The picture is 4 m tall and begins at the floor. */
  tiledado: { size: 4, fine: true, draw: (x, a, b) => {
    const top = N - N * 1.56 / 4; fill(x, a); const h = (N - top) / 14; const w = N / 20;
    for (let j = 0; j < 14; j++) for (let i = -1; i < 20; i++) { const k = rnd(i * 13 + j * 29); const u = i * w + (j % 2 ? w / 2 : 0); const v = top + j * h; const g = x.createLinearGradient(0, v, 0, v + h); g.addColorStop(0, mixHex(b, '#ffffff', 0.62)); g.addColorStop(0.35, mixHex(b, '#ffffff', 0.2 + k * 0.1)); g.addColorStop(1, mixHex(b, '#a08860', 0.02 + k * 0.035)); x.fillStyle = g; x.fillRect(u, v, w + 0.3, h); }
    x.strokeStyle = mixHex(b, '#a08860', 0.2); x.lineWidth = 0.4; for (let j = 0; j <= 14; j++) line(x, [0, top + j * h, N, top + j * h]); for (let j = 0; j < 14; j++) for (let i = 0; i <= 20; i++) { const u = i * w + (j % 2 ? w / 2 : 0); line(x, [u, top + j * h, u, top + (j + 1) * h]); }
    x.fillStyle = mixHex(b, '#ffffff', 0.55); x.fillRect(0, top - 2.6, N, 2.6); x.fillStyle = mixHex(b, '#a08860', 0.28); x.fillRect(0, top - 0.5, N, 0.6);
  } },
};
export default house;
