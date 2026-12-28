import { N, fill, line, mixHex, rnd, type Pattern } from './pen';

/** Hand-painted tiles from the warm coast: lemons, little fish, big stars, and clay with painted squares. */
type X = CanvasRenderingContext2D;
/** `n` by `n` glazed tiles, each a touch lighter or darker, with a soft joint. */
const glaze = (x: X, a: string, n: number, vary = 0.05): void => {
  const w = N / n; fill(x, mixHex(a, '#b9ab97', 0.35)); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const k = rnd(i + j * 17) * vary * 2 - vary; x.fillStyle = k > 0 ? mixHex(a, '#ffffff', k * 4) : mixHex(a, '#8f7f68', -k); x.fillRect(i * w + 0.7, j * w + 0.7, w - 1.4, w - 1.4); }
};
const at = (x: X, u: number, v: number, turn: number, f: () => void): void => { x.save(); x.translate(u, v); x.rotate(turn); f(); x.restore(); };
const leaf = (x: X, u: number, v: number, l: number, w: number, r: number): void => { at(x, u, v, r, () => { x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(l * 0.5, -w, l, 0); x.quadraticCurveTo(l * 0.5, w, 0, 0); x.fill(); }); };
const dot = (x: X, u: number, v: number, r: number): void => { x.beginPath(); x.arc(u, v, r, 0, 7); x.fill(); };
const SUN = '#f2c12e'; const LEAF = '#5f9a5c';
/** Two lemons on a twig, middle at 0,0, about 100 wide. */
const lemons = (x: X, b: string): void => {
  x.strokeStyle = mixHex(LEAF, '#3d5a35', 0.3); x.lineWidth = 2.4; x.lineCap = 'round'; x.beginPath(); x.moveTo(-34, -34); x.quadraticCurveTo(-6, -36, 6, -14); x.moveTo(-10, -31); x.quadraticCurveTo(-24, -20, -21, -4); x.stroke();
  x.fillStyle = LEAF; for (const [u, v, l, r] of [[-30, -34, 26, -0.7], [-14, -33, 28, -0.25], [0, -24, 30, 0.05], [-26, -28, 24, 2.3]] as const) leaf(x, u, v, l, 8, r); x.fillStyle = mixHex(LEAF, '#d8e59a', 0.35); for (const [u, v, l, r] of [[-20, -34, 20, -1.2], [2, -18, 24, 0.5]] as const) leaf(x, u, v, l, 6, r);
  for (const [u, v, k, r] of [[-20, 14, 0.86, 1.75], [15, 6, 1, 1.25]] as const) at(x, u, v, r, () => { x.scale(k, k); x.fillStyle = SUN; x.beginPath(); x.ellipse(0, 0, 21, 15.5, 0, 0, 7); x.fill(); x.beginPath(); x.ellipse(21, 0, 5.5, 4, 0, 0, 7); x.fill(); x.globalAlpha = 0.55; x.fillStyle = '#e09a1e'; x.beginPath(); x.ellipse(-2, 5, 16, 7, 0.1, 0, 7); x.fill(); x.globalAlpha = 0.8; x.fillStyle = '#ffe98f'; x.beginPath(); x.ellipse(-3, -5, 9, 4, 0.1, 0, 7); x.fill(); x.globalAlpha = 1; });
  x.fillStyle = b; for (const [u, v] of [[34, -30], [-40, 34], [36, 34], [40, -4], [-42, 0]] as const) dot(x, u, v, 2.6);
};
/** A corner scroll. Four of them meet to make a flower between the tiles. */
const corner = (x: X, b: string, w: number): void => {
  x.fillStyle = b; for (let i = 0; i < 4; i++) at(x, 0, 0, i * Math.PI / 2, () => { x.translate(-w / 2, -w / 2); x.beginPath(); x.moveTo(0, 0); x.lineTo(w * 0.2, 0); x.quadraticCurveTo(w * 0.17, w * 0.17, 0, w * 0.2); x.fill(); leaf(x, w * 0.13, w * 0.13, w * 0.13, w * 0.045, Math.PI / 4); });
};
const RIVIERA: Record<string, Pattern> = {
  lemontile: { size: 0.56, fine: true, draw: (x, a, b) => {
    glaze(x, a, 2); const w = N / 2; for (const [i, j] of [[0, 0], [1, 1], [1, 0], [0, 1]] as const) at(x, (i + 0.5) * w, (j + 0.5) * w, 0, () => {
      corner(x, b, w - 3); if (i === j) { if (i) x.scale(-1, 1); lemons(x, b); return; }
      // A blue star flower on the tiles between.
      for (let k = 0; k < 8; k++) { x.fillStyle = k % 2 ? mixHex(b, a, 0.45) : b; leaf(x, 0, 0, k % 2 ? 34 : 45, k % 2 ? 9 : 10, k * Math.PI / 4); } x.fillStyle = a; dot(x, 0, 0, 10); x.fillStyle = SUN; dot(x, 0, 0, 7); x.strokeStyle = b; x.lineWidth = 1.6; x.beginPath(); x.arc(0, 0, 50, 0, 7); x.stroke();
    });
  } },
  fishtile: { size: 0.6, fine: true, draw: (x, a, b) => {
    glaze(x, a, 4); const w = N / 4; for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) at(x, (i + 0.5) * w, (j + 0.5) * w, 0, () => {
      const q = (i + j * 2) % 4; x.strokeStyle = b; x.fillStyle = b; x.lineWidth = 2; x.lineCap = 'round';
      if (q === 0) { const s = j % 2 ? 1 : -1; x.scale(s, 1); x.beginPath(); x.moveTo(-20, 0); x.quadraticCurveTo(-4, -15, 14, 0); x.quadraticCurveTo(-4, 15, -20, 0); x.fill(); x.beginPath(); x.moveTo(11, 0); x.lineTo(24, -9); x.quadraticCurveTo(20, 0, 24, 9); x.fill(); x.fillStyle = a; dot(x, -12, -2, 2.4); x.strokeStyle = a; x.lineWidth = 1.5; for (const u of [-5, 0, 5]) { x.beginPath(); x.arc(u - 5, 0, 7, -0.8, 0.8); x.stroke(); } }
      else if (q === 2) { x.strokeStyle = mixHex(b, a, 0.35); for (const v of [-10, 0, 10]) { x.beginPath(); for (let u = -22; u <= 22; u += 2) x.lineTo(u, v + Math.sin(u * 0.28 + i) * 3.4); x.stroke(); } }
      else if (q === 1) { x.fillStyle = mixHex(b, a, 0.45); for (const [u, v] of [[-22, -22], [22, -22], [-22, 22], [22, 22]] as const) dot(x, u, v, 3); }
      else if (q === 3 && (i + j) % 2) { x.fillStyle = SUN; at(x, 0, 0, 0.3, () => { x.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 7 : 16; x.lineTo(Math.cos(k * 0.6283) * r, Math.sin(k * 0.6283) * r); } x.fill(); }); }
    });
  } },
  startile: { size: 1.5, fine: true, draw: (x, a, b) => {
    glaze(x, a, 4, 0.03); const pale = mixHex(b, a, 0.5); const ochre = mixHex('#eebb3c', a, 0.12);
    for (const [u, v] of [[N / 2, N / 2], [0, 0], [N, 0], [0, N], [N, N]] as const) at(x, u, v, 0, () => {
      x.strokeStyle = b; x.lineWidth = 3; x.beginPath(); x.arc(0, 0, 86, 0, 7); x.stroke(); x.strokeStyle = pale; x.lineWidth = 1.6; x.beginPath(); x.arc(0, 0, 79, 0, 7); x.stroke();
      x.fillStyle = pale; for (let k = 0; k < 8; k++) leaf(x, 0, 0, 72, 15, (k + 0.5) * Math.PI / 4); x.fillStyle = b; for (let k = 0; k < 8; k++) leaf(x, 0, 0, 76, 12, k * Math.PI / 4); x.fillStyle = ochre; for (let k = 0; k < 8; k++) dot(x, Math.cos((k + 0.5) * Math.PI / 4) * 66, Math.sin((k + 0.5) * Math.PI / 4) * 66, 5); x.fillStyle = a; dot(x, 0, 0, 21); x.fillStyle = ochre; dot(x, 0, 0, 16); x.fillStyle = b; for (let k = 0; k < 6; k++) dot(x, Math.cos(k * 1.047) * 9, Math.sin(k * 1.047) * 9, 2.6);
    });
    // Little crosses fill the corners between the rings.
    for (const [u, v] of [[N / 2, 0], [N / 2, N], [0, N / 2], [N, N / 2]] as const) at(x, u, v, 0, () => { x.fillStyle = b; for (let k = 0; k < 4; k++) leaf(x, 0, 0, 34, 9, k * Math.PI / 2 + Math.PI / 4); x.fillStyle = ochre; dot(x, 0, 0, 7); });
    x.strokeStyle = mixHex(a, '#a89a86', 0.5); x.globalAlpha = 0.5; x.lineWidth = 1; for (let i = 0; i <= 4; i++) { line(x, [i * N / 4, 0, i * N / 4, N]); line(x, [0, i * N / 4, N, i * N / 4]); } x.globalAlpha = 1;
  } },
  insetclay: { size: 1.3, fine: true, draw: (x, a, b) => {
    fill(x, mixHex(a, '#f0e2cc', 0.5)); const n = 4; const w = N / n; const c = w * 0.21;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const k = rnd(i * 3 + j * 11); const [u, v] = [i * w, j * w]; x.fillStyle = mixHex(a, k > 0.5 ? '#ffe3c8' : '#8a4a34', 0.04 + k * 0.12); x.beginPath(); for (const [p, q] of [[c, 1], [w - c, 1], [w - 1, c], [w - 1, w - c], [w - c, w - 1], [c, w - 1], [1, w - c], [1, c]] as const) x.lineTo(u + p, v + q); x.fill(); x.fillStyle = mixHex(a, '#ffffff', 0.35); x.globalAlpha = 0.12; x.beginPath(); x.ellipse(u + w * (0.3 + k * 0.4), v + w * 0.45, w * 0.3, w * 0.16, k * 3, 0, 7); x.fill(); x.globalAlpha = 1; }
    for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) at(x, i * w, j * w, Math.PI / 4, () => { const s = c * 1.24; x.fillStyle = '#fbf6ea'; x.fillRect(-s / 2, -s / 2, s, s); x.fillStyle = b; for (let k = 0; k < 4; k++) leaf(x, 0, 0, s * 0.46, s * 0.16, k * Math.PI / 2 + Math.PI / 4); x.fillStyle = SUN; dot(x, 0, 0, s * 0.1); });
  } },
};
export default RIVIERA;
