import { N, fill, heart, line, mixHex, petals, star, wrap, type Pattern } from './pen';

/** Papers for children's rooms: quiet, small and hand-drawn. */
const blob = (x: CanvasRenderingContext2D, u: number, v: number, a: number, b: number, r = 0): void => { x.beginPath(); x.ellipse(u, v, a, b, r, 0, 7); x.fill(); };
const at = (x: CanvasRenderingContext2D, u: number, v: number, k: number, f: () => void): void => wrap(x, [[u, v, k, 0]], f);
const kids: Record<string, Pattern> = {
  /** Slim trees and leaf-shaped trees, with a hare and a fox asleep between them. */
  woodland: { size: 1.5, fine: true, draw: (x, a, b) => {
    fill(x, a); const pale = mixHex(b, a, 0.55); const mid = mixHex(b, a, 0.25);
    const fir = (u: number, v: number, k: number, c: string): void => at(x, u, v, k, () => { x.fillStyle = c; for (let i = 0; i < 4; i++) { const w = 13 + i * 5; const y = -44 + i * 15; x.beginPath(); x.moveTo(0, y - 14); x.quadraticCurveTo(w * 0.4, y + 6, w, y + 12); x.quadraticCurveTo(0, y + 18, -w, y + 12); x.quadraticCurveTo(-w * 0.4, y + 6, 0, y - 14); x.fill(); } x.fillRect(-2, 14, 4, 13); });
    const leaf = (u: number, v: number, k: number, c: string): void => at(x, u, v, k, () => { x.fillStyle = c; blob(x, 0, -20, 17, 28); x.strokeStyle = a; x.lineWidth = 2; line(x, [0, 8, 0, -36]); for (const q of [-4, -14, -24]) { line(x, [0, q, 9, q - 8]); line(x, [0, q, -9, q - 8]); } x.fillRect(-1.5, 6, 3, 20); });
    fir(36, 66, 1.05, mid); leaf(92, 88, 0.95, pale); fir(140, 54, 0.8, pale); leaf(206, 62, 1.1, mid); fir(24, 196, 0.85, pale); leaf(82, 214, 1, mid); fir(170, 196, 1.1, mid); leaf(232, 190, 0.85, pale);
    x.fillStyle = b;
    at(x, 150, 116, 0.9, () => { x.fillStyle = b; blob(x, 0, 0, 14, 10); blob(x, 13, -8, 7, 6); blob(x, 11, -20, 2.5, 9, -0.2); blob(x, 17, -19, 2.5, 9, 0.2); x.fillStyle = a; blob(x, -14, 0, 4, 4); });
    at(x, 126, 244, 0.95, () => { x.fillStyle = b; blob(x, 0, 0, 19, 10); x.beginPath(); x.moveTo(9, -3); x.lineTo(12, -17); x.lineTo(18, -11); x.lineTo(25, -16); x.lineTo(27, 0); x.lineTo(16, 7); x.fill(); x.fillStyle = pale; blob(x, -10, 5, 11, 4, 0.1); });
    x.fillStyle = pale; for (const [u, v] of [[60, 128], [190, 130], [110, 150], [240, 118], [44, 246], [208, 246]] as const) { blob(x, u, v, 2.5, 2.5); blob(x, u + 7, v + 4, 1.8, 1.8); blob(x, u - 6, v + 5, 1.8, 1.8); }
  } },
  /** Hand-drawn stars and dots, a moon now and then. */
  night: { size: 1.3, fine: true, draw: (x, a, b) => {
    fill(x, a); x.fillStyle = b; wrap(x, [[40, 44, 0.8, 0.2], [148, 30, 0.45, 0], [222, 92, 0.75, -0.2], [98, 118, 0.6, 0.5], [30, 172, 0.5, 0], [190, 180, 0.9, 0.1], [92, 226, 0.55, 0.3], [246, 238, 0.4, 0]], () => star(x, 14));
    at(x, 148, 84, 1, () => { x.beginPath(); x.arc(0, 0, 15, 0.7, 5.6); x.quadraticCurveTo(-7, 0, 11.5, 9.6); x.fill(); });
    x.globalAlpha = 0.6; for (const [u, v] of [[84, 24], [186, 52], [16, 98], [62, 84], [130, 160], [240, 142], [64, 196], [146, 220], [210, 226], [12, 226], [110, 66], [170, 132]] as const) blob(x, u, v, 2.2, 2.2); x.globalAlpha = 1;
  } },
  /** Wide awning stripes with a hairline beside each. */
  ticking: { size: 0.56, fine: true, draw: (x, a, b) => { fill(x, a); x.fillStyle = b; for (const k of [0, 128]) { x.fillRect(k + 20, 0, 36, N); x.fillRect(k + 9, 0, 4, N); x.fillRect(k + 63, 0, 4, N); x.globalAlpha = 0.35; x.fillRect(k + 94, 0, 4, N); x.globalAlpha = 1; } } },
  /** Little sprigs in rows. */
  sprig: { size: 0.72, fine: true, draw: (x, a, b) => {
    fill(x, a); const g = mixHex(b, '#7f9a72', 0.7); const tip = mixHex(b, '#ffffff', 0.35);
    wrap(x, [[64, 64, 1, 0.2], [192, 64, 0.9, -0.3], [128, 192, 1, -0.15], [0, 192, 0.9, 0.3]], () => { x.strokeStyle = g; x.lineWidth = 3; x.beginPath(); x.moveTo(-4, 34); x.quadraticCurveTo(4, 14, 0, -6); x.stroke(); x.fillStyle = g; blob(x, 10, 16, 10, 4, -0.6); blob(x, -8, 20, 9, 4, 0.6); x.fillStyle = b; petals(x, 5, 9, 7, 6); x.fillStyle = tip; blob(x, 0, 0, 4, 4); });
    x.fillStyle = b; x.globalAlpha = 0.6; for (const [u, v] of [[0, 64], [128, 64], [64, 192], [192, 192]] as const) wrap(x, [[u, v, 1, 0]], () => heart(x, 4)); x.globalAlpha = 1;
  } },
  /** Soft brush strokes. */
  dashes: { size: 0.9, fine: true, draw: (x, a, b) => { fill(x, a); x.fillStyle = b; const s: [number, number, number, number][] = []; for (let i = 0; i < 25; i++) s.push([(i % 5) * 51 + (Math.floor(i / 5) % 2) * 25 + 13, Math.floor(i / 5) * 51 + 25, 0.85 + ((i * 7) % 5) * 0.07, ((i * 37) % 11) * 0.28]); wrap(x, s, () => blob(x, 0, 0, 11, 4)); } },
};
export default kids;
