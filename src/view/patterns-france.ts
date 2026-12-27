import { N, fill, line, mixHex, rnd, type Pattern } from './pen';

/** A palace wall with gilded frames, and the oak floor in big woven squares. */
type X = CanvasRenderingContext2D;
/** A thin gilded frame whose corners step in, with a scroll in each. */
const gilt = (x: X, u: number, v: number, w: number, h: number, b: string, r = 9): void => {
  const dark = mixHex(b, '#6b4a1c', 0.45); const pale = mixHex(b, '#fff6d6', 0.65);
  for (const [o, c, l] of [[0.9, dark, 1.6], [0, b, 2.1], [-0.6, pale, 0.7]] as const) { x.strokeStyle = c; x.lineWidth = l; x.beginPath(); x.moveTo(u + r + o, v + o); x.lineTo(u + w - r + o, v + o); x.arc(u + w + o, v + o, r, Math.PI, Math.PI / 2, true); x.lineTo(u + w + o, v + h - r + o); x.arc(u + w + o, v + h + o, r, -Math.PI / 2, Math.PI, true); x.lineTo(u + r + o, v + h + o); x.arc(u + o, v + h + o, r, 0, -Math.PI / 2, true); x.lineTo(u + o, v + r + o); x.arc(u + o, v + o, r, Math.PI / 2, 0, true); x.stroke(); }
};
/** A sprig of gilded leaves that opens to both sides. */
const sprig = (x: X, u: number, v: number, k: number, b: string, up = 1): void => {
  x.save(); x.translate(u, v); x.scale(k, k * up); const dark = mixHex(b, '#6b4a1c', 0.3); x.lineCap = 'round'; for (const s of [-1, 1]) { x.strokeStyle = b; x.lineWidth = 1.5; x.beginPath(); x.moveTo(0, 4); x.bezierCurveTo(s * 8, 8, s * 17, 5, s * 17, -1); x.bezierCurveTo(s * 17, -5, s * 11, -5, s * 11.5, -1); x.stroke(); x.beginPath(); x.moveTo(s * 13, 4); x.bezierCurveTo(s * 20, 9, s * 27, 6, s * 31, 1); x.stroke(); for (const [a, c, q] of [[5, 5, 0.5], [9, 6, 0.9], [22, 6, 1.1], [27, 4, 1.4]] as const) { x.save(); x.translate(s * a, c); x.rotate(s * q); x.fillStyle = a % 2 ? b : dark; x.beginPath(); x.ellipse(0, -4, 1.7, 4.4, 0, 0, 7); x.fill(); x.restore(); } }
  x.fillStyle = b; for (const a of [-0.65, 0, 0.65]) { x.save(); x.rotate(a); x.beginPath(); x.ellipse(0, -7, 2.5, 7, 0, 0, 7); x.fill(); x.restore(); } x.fillStyle = mixHex(b, '#fff6d6', 0.6); x.beginPath(); x.arc(0, 2, 2.6, 0, 7); x.fill(); x.restore();
};
const FRANCE: Record<string, Pattern> = {
  /** Tall panels in gilded frames over a low one, from floor to ceiling. */
  giltpanel: { size: 2.9, fine: true, draw: (x, a, b) => {
    fill(x, a); const lift = mixHex(a, '#ffffff', 0.38); const shade = mixHex(a, '#5a4630', 0.2); const rail = 184;
    for (const u of [10, 138]) { x.fillStyle = lift; x.fillRect(u, 20, 108, rail - 34); x.fillRect(u, rail + 13, 108, 42); x.fillStyle = a; for (const [v, r] of [[20, 9], [rail - 14, 9], [rail + 13, 6], [rail + 55, 6]] as const) for (const q of [u, u + 108]) { x.beginPath(); x.arc(q, v, r, 0, 7); x.fill(); } gilt(x, u, 20, 108, rail - 34, b); x.globalAlpha = 0.75; gilt(x, u + 9, 29, 90, rail - 52, b, 5); x.globalAlpha = 1; gilt(x, u, rail + 13, 108, 42, b, 6); sprig(x, u + 54, 40, 0.95, b, 1); sprig(x, u + 54, rail - 34, 0.95, b, -1); sprig(x, u + 54, rail + 34, 0.7, b); }
    for (const [y, h, c] of [[0, 9, '#ffffff'], [9, 1.6, b], [12, 1, shade], [rail - 3, 6, '#ffffff'], [rail - 4.5, 1.5, b], [rail + 3, 1.6, b], [rail + 5, 1.4, shade], [246, 10, '#ffffff'], [244.4, 1.6, b]] as const) { x.fillStyle = c; x.fillRect(0, y, N, h); }
  } },
  /** Oak squares laid corner to corner, each woven of long boards in a frame. */
  palaceparquet: { size: 1.7, fine: true, draw: (x, a, b) => {
    const dark = mixHex(b, '#2a1d14', 0.45); fill(x, b); const S = N / Math.SQRT2;
    const board = (u: number, v: number, w: number, h: number, s: number): void => { x.fillStyle = mixHex(a, b, rnd(s) * 0.5); x.fillRect(u, v, w, h); x.strokeStyle = b; x.lineWidth = 0.8; for (let i = 1; i < 4; i++) { x.globalAlpha = 0.16 + rnd(s + i) * 0.2; if (w > h) line(x, [u + 1, v + h * i / 4, u + w - 1, v + h * i / 4 + rnd(s * i) * 2 - 1]); else line(x, [u + w * i / 4, v + 1, u + w * i / 4 + rnd(s * i) * 2 - 1, v + h - 1]); } x.globalAlpha = 0.6; x.strokeStyle = dark; x.lineWidth = 1.1; x.strokeRect(u, v, w, h); x.globalAlpha = 1; };
    for (const [cu, cv, z] of [[128, 128, 0], [0, 0, 90], [N, 0, 90], [0, N, 90], [N, N, 90]] as const) { x.save(); x.translate(cu, cv); x.rotate(Math.PI / 4); const R = S / 2; const f = 13; x.beginPath(); x.rect(-R, -R, S, S); x.clip();
      // Boards over and under each other, turned a quarter inside the frame.
      x.save(); x.beginPath(); x.rect(-R + f, -R + f, S - f * 2, S - f * 2); x.clip(); x.rotate(Math.PI / 4); const q = 37; const g = 13; for (let i = -4; i < 5; i++) for (let j = -4; j < 5; j++) { const n = (i + 9) * 13 + (j + 9) * 7 + z; board(i * q + g / 2, j * q + g / 2, q - g, q - g, n); if ((i + j) % 2) board(i * q - g / 2, j * q - q / 2 + 0, g, q, n + 3); else board(i * q - q / 2, j * q - g / 2, q, g, n + 5); } x.restore();
      board(-R, -R, S, f, z + 1); board(-R, R - f, S, f, z + 2); board(-R, -R + f, f, S - f * 2, z + 3); board(R - f, -R + f, f, S - f * 2, z + 4); x.restore(); }
  } },
};
export default FRANCE;
