import { N, fill, line, mixHex, rnd, wrap, type Pattern } from './pen';

/** Walls and floors from Lantern Bay: cloud silk, rice paper, slats, wave tiles, ink mountains, nonya tiles, stones in moss, raked gravel and long boards. */
type X = CanvasRenderingContext2D;
const at = (x: X, u: number, v: number, turn: number, f: () => void): void => { x.save(); x.translate(u, v); x.rotate(turn); f(); x.restore(); };
const dot = (x: X, u: number, v: number, r: number): void => { x.beginPath(); x.arc(u, v, r, 0, 7); x.fill(); };
const leaf = (x: X, u: number, v: number, l: number, w: number, r: number): void => { at(x, u, v, r, () => { x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(l * 0.5, -w, l, 0); x.quadraticCurveTo(l * 0.5, w, 0, 0); x.fill(); }); };
/** A curl of cloud, drawn in one line: three round heads and a long tail. */
const curl = (x: X, s: number): void => {
  for (const [u, v, r] of [[-20, 0, 13], [2, -9, 17], [24, 1, 12]] as const) for (const k of [1, 0.55]) { x.beginPath(); x.arc(u * s, v * s, r * s * k, Math.PI * 0.95, Math.PI * (k === 1 ? 2.05 : 2.5)); x.stroke(); }
  x.beginPath(); x.moveTo(-46 * s, 13 * s); x.quadraticCurveTo(0, 7 * s, 50 * s, 13 * s); x.moveTo(-26 * s, 19 * s); x.quadraticCurveTo(10 * s, 15 * s, 30 * s, 19 * s); x.stroke();
};
/** A range of steep hills over the whole width, fading into mist at the foot. */
const hills = (x: X, c: string, a: string, foot: number, tall: number, seed: number): void => {
  const top = (u: number): number => { let h = 0; for (let i = 0; i < 5; i++) { const m = (i + rnd(i + seed) * 0.6) * N / 5; const w = N * (0.09 + rnd(i + seed + 9) * 0.07); const k = tall * (0.5 + rnd(i + seed + 20) * 0.5); for (const o of [-N, 0, N]) { const d = Math.abs(u - m - o) / w; if (d < 1.6) h = Math.max(h, k * Math.max(0, 1 - (d / 1.6) ** 1.5)); } } return foot - h + Math.sin(u / N * Math.PI * 2 * 9 + seed) * tall * 0.02; };
  const g = x.createLinearGradient(0, foot - tall, 0, foot + 10); g.addColorStop(0, c); g.addColorStop(0.45, mixHex(c, a, 0.35)); g.addColorStop(1, a); x.fillStyle = g; x.beginPath(); x.moveTo(0, foot + 12); for (let u = 0; u <= N; u += 2) x.lineTo(u, top(u)); x.lineTo(N, foot + 12); x.fill();
};
const ASIA: Record<string, Pattern> = {
  cloudsilk: { size: 0.95, fine: true, draw: (x, a, b) => {
    fill(x, a); x.globalAlpha = 0.16; for (let i = 0; i < N; i += 2) { x.fillStyle = i % 4 ? '#ffffff' : mixHex(a, '#4a3a30', 0.4); x.fillRect(0, i, N, 1); } x.globalAlpha = 1; x.strokeStyle = b; x.lineWidth = 1.7; x.lineCap = 'round';
    wrap(x, [[64, 60, 1, 0], [196, 132, 0.9, 0], [70, 196, 0.8, 0], [190, 22, 0.62, 0]], () => curl(x, 1)); x.fillStyle = b; x.globalAlpha = 0.7; for (const [u, v] of [[128, 88], [20, 128], [128, 226], [244, 74], [120, 30]] as const) dot(x, u, v, 1.8); x.globalAlpha = 1;
  } },
  ricepaper: { size: 0.92, fine: true, draw: (x, a, b) => {
    fill(x, a); x.lineCap = 'round'; for (let i = 0; i < 90; i++) { x.strokeStyle = i % 3 ? '#ffffff' : mixHex(a, '#8f7a58', 0.5); x.globalAlpha = i % 3 ? 0.7 : 0.35; x.lineWidth = 0.6 + rnd(i) * 0.7; const u = rnd(i + 5) * N; const v = rnd(i + 50) * N; const r = rnd(i + 90) * 6.3; x.beginPath(); x.moveTo(u, v); x.quadraticCurveTo(u + Math.cos(r) * 12, v + Math.sin(r) * 12, u + Math.cos(r + 0.7) * 22, v + Math.sin(r + 0.7) * 22); x.stroke(); }
    x.globalAlpha = 0.1; x.fillStyle = '#6b5a40'; x.fillRect(7, 0, 5, N); x.fillRect(0, 7, N, 4); x.globalAlpha = 1; x.fillStyle = b; x.fillRect(0, 0, 7, N); x.fillStyle = mixHex(b, '#ffffff', 0.22); x.fillRect(0, 0, 2.2, N); x.fillStyle = b; x.fillRect(0, 0, N, 5); x.fillRect(N / 2 - 1.6, 0, 3.2, N); x.fillRect(0, N / 2 - 1.6, N, 3.2);
  } },
  slatwall: { size: 0.42, fine: true, draw: (x, a, b) => {
    fill(x, b); const n = 9; const w = N / n; for (let i = 0; i < n; i++) { const c = mixHex(a, i % 2 ? '#ffffff' : '#5a3b28', rnd(i + 3) * 0.12); x.fillStyle = c; x.fillRect(i * w, 0, w * 0.7, N); x.fillStyle = mixHex(c, '#ffffff', 0.25); x.fillRect(i * w, 0, 2.4, N); x.fillStyle = mixHex(c, b, 0.45); x.fillRect(i * w + w * 0.6, 0, w * 0.1, N); x.strokeStyle = mixHex(c, b, 0.3); x.lineWidth = 0.8; x.globalAlpha = 0.6; for (const k of [0.24, 0.42]) { x.beginPath(); for (let v = 0; v <= N; v += 8) x.lineTo(i * w + w * k + Math.sin(v / N * Math.PI * 2 * (1 + i % 3) + i) * 1.6, v); x.stroke(); } x.globalAlpha = 1; }
  } },
  wavetile: { size: 0.5, fine: true, draw: (x, a, b) => {
    fill(x, a); const r = N / 6; for (let j = -1; j < 14; j++) for (let i = -1; i < 5; i++) { const u = i * r * 2 + (j % 2 ? r : 0); const v = j * r * 0.5 + r * 0.5; if (v > N + r) continue; for (const [k, c] of [[1, b], [0.87, a], [0.72, b], [0.6, a], [0.44, b], [0.32, a], [0.16, b]] as const) { x.fillStyle = k === 1 ? mixHex(b, a, 0.1 + 0.18 * rnd((i + 5) % 3 + ((j + 12) % 12) * 7)) : c; x.beginPath(); x.arc(u, v, r * k, 0, 7); x.fill(); } }
    x.globalAlpha = 0.16; x.fillStyle = '#ffffff'; x.fillRect(0, 0, N, N * 0.04); x.globalAlpha = 1; x.strokeStyle = mixHex(a, '#8f8a7a', 0.35); x.lineWidth = 1.4; for (const k of [0, N / 2, N]) { line(x, [k, 0, k, N]); line(x, [0, k, N, k]); }
  } },
  inkhills: { size: 1.7, fine: true, draw: (x, a, b) => {
    fill(x, a); hills(x, mixHex(b, a, 0.72), a, 122, 84, 3); hills(x, mixHex(b, a, 0.5), a, 170, 88, 11); hills(x, mixHex(b, a, 0.2), a, 228, 78, 27);
    // A pine or two, birds, and bands of mist.
    x.strokeStyle = mixHex(b, '#2f3a36', 0.45); x.lineCap = 'round'; x.fillStyle = x.strokeStyle; for (const [u, v, s] of [[58, 196, 1], [70, 202, 0.7], [186, 206, 0.9]] as const) { x.lineWidth = 1.6 * s; x.beginPath(); x.moveTo(u, v); x.quadraticCurveTo(u + 3 * s, v - 9 * s, u - 1, v - 20 * s); x.stroke(); for (const [p, q, w] of [[-4, -20, 9], [4, -14, 8], [-5, -9, 6]] as const) { x.beginPath(); x.ellipse(u + p * s, v + q * s, w * s, 2.6 * s, -0.08, 0, 7); x.fill(); } }
    x.lineWidth = 1.2; for (const [u, v] of [[128, 38], [141, 33], [150, 41], [30, 58]] as const) { x.beginPath(); x.moveTo(u - 5, v - 2); x.quadraticCurveTo(u - 2, v - 3.5, u, v); x.quadraticCurveTo(u + 2, v - 3.5, u + 5, v - 2); x.stroke(); }
    x.fillStyle = a; x.globalAlpha = 0.55; for (const [u, v, w] of [[60, 118, 46], [190, 100, 52], [130, 166, 60], [10, 160, 40], [240, 160, 40]] as const) for (const o of [-N, 0, N]) { x.beginPath(); x.ellipse(u + o, v, w, 4.5, 0, 0, 7); x.fill(); } x.globalAlpha = 1;
  } },
  nonyatile: { size: 0.8, fine: true, draw: (x, a, b) => {
    const w = N / 2; const pink = '#e58a97'; const sun = '#eab54a'; const green = '#6fa36b'; fill(x, a);
    for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) at(x, (i + 0.5) * w, (j + 0.5) * w, 0, () => {
      x.fillStyle = mixHex(b, a, 0.62); x.fillRect(-w / 2, -w / 2, w, w); x.fillStyle = a; x.beginPath(); for (let k = 0; k < 8; k++) { const t = k * Math.PI / 4; const q = k % 2 ? w * 0.44 : w * 0.48; x.quadraticCurveTo(Math.cos(t - Math.PI / 8) * w * 0.55, Math.sin(t - Math.PI / 8) * w * 0.55, Math.cos(t) * q, Math.sin(t) * q); } x.closePath(); x.fill(); x.strokeStyle = b; x.lineWidth = 2; x.stroke();
      for (let k = 0; k < 4; k++) { const t = k * Math.PI / 2 + Math.PI / 4; x.fillStyle = b; leaf(x, 0, 0, w * 0.4, w * 0.1, t); x.fillStyle = green; leaf(x, Math.cos(t) * 20, Math.sin(t) * 20, 26, 8, t + 0.7); leaf(x, Math.cos(t) * 20, Math.sin(t) * 20, 26, 8, t - 0.7); x.fillStyle = sun; dot(x, Math.cos(t - Math.PI / 4) * w * 0.36, Math.sin(t - Math.PI / 4) * w * 0.36, 4.4); }
      x.fillStyle = pink; for (let k = 0; k < 8; k++) at(x, 0, 0, k * Math.PI / 4, () => { x.beginPath(); x.ellipse(13, 0, 10.5, 6, 0, 0, 7); x.fill(); }); x.fillStyle = mixHex(pink, '#ffffff', 0.5); for (let k = 0; k < 8; k++) at(x, 0, 0, (k + 0.5) * Math.PI / 4, () => { x.beginPath(); x.ellipse(8, 0, 6, 3.4, 0, 0, 7); x.fill(); }); x.fillStyle = sun; dot(x, 0, 0, 5);
      for (let k = 0; k < 4; k++) at(x, 0, 0, k * Math.PI / 2, () => { x.translate(w / 2, w / 2); x.fillStyle = pink; for (let q = 0; q < 3; q++) leaf(x, 0, 0, 19, 6, Math.PI * (1.08 + q * 0.17)); x.fillStyle = sun; dot(x, 0, 0, 5); });
    });
    x.strokeStyle = mixHex(a, '#9a8f7a', 0.6); x.lineWidth = 1.3; for (const k of [0, w, N]) { line(x, [k, 0, k, N]); line(x, [0, k, N, k]); }
  } },
  mossstones: { size: 1.9, fine: true, draw: (x, a, b) => {
    fill(x, a); for (let i = 0; i < 700; i++) { x.fillStyle = i % 3 ? mixHex(a, '#d6e39a', rnd(i) * 0.4) : mixHex(a, '#3f5a35', rnd(i + 7) * 0.4); x.globalAlpha = 0.5; const [u, v, r] = [rnd(i + 100) * N, rnd(i + 900) * N, 2 + rnd(i + 40) * 5]; for (const p of [-N, 0, N]) for (const q of [-N, 0, N]) if (u + p > -8 && u + p < N + 8 && v + q > -8 && v + q < N + 8) dot(x, u + p, v + q, r); } x.globalAlpha = 1;
    const stone = (u: number, v: number, s: number, k: number): void => { for (const o of [-N, 0, N]) for (const e of [-N, 0, N]) { if (u + o < -60 || u + o > N + 60 || v + e < -60 || v + e > N + 60) continue; const shape = (g: number): void => { x.beginPath(); for (let i = 0; i <= 9; i++) { const t = i / 9 * Math.PI * 2; const r = s * g * (0.88 + rnd(i % 9 + k * 11) * 0.2); x.lineTo(u + o + Math.cos(t) * r * 1.18, v + e + Math.sin(t) * r); } x.lineJoin = 'round'; }; x.fillStyle = mixHex(a, '#2f4028', 0.45); shape(1.1); x.fill(); const c = mixHex(b, k % 2 ? '#ffffff' : '#6f6a60', rnd(k) * 0.22); x.fillStyle = c; shape(1); x.fill(); x.fillStyle = mixHex(c, '#ffffff', 0.25); x.globalAlpha = 0.5; x.beginPath(); x.ellipse(u + o - s * 0.2, v + e - s * 0.25, s * 0.6, s * 0.35, -0.3, 0, 7); x.fill(); x.globalAlpha = 0.35; x.fillStyle = '#5f5a50'; for (let i = 0; i < 7; i++) dot(x, u + o + (rnd(i + k) - 0.5) * s * 1.5, v + e + (rnd(i + k + 30) - 0.5) * s * 1.2, 1.2); x.globalAlpha = 1; } };
    ([[52, 46, 38], [158, 30, 30], [214, 104, 38], [112, 118, 34], [30, 150, 28], [176, 190, 36], [84, 212, 34], [246, 226, 22]] as const).forEach(([u, v, s], i) => stone(u, v, s, i));
  } },
  raked: { size: 1.1, fine: true, draw: (x, a, b) => {
    fill(x, a); for (let i = 0; i < 1500; i++) { x.fillStyle = i % 2 ? mixHex(a, '#ffffff', 0.5) : b; x.globalAlpha = 0.4; x.fillRect(rnd(i) * N, rnd(i + 2000) * N, 1.6, 1.6); } x.globalAlpha = 1;
    const n = 12; for (let i = 0; i < n; i++) for (const [o, c, w] of [[0, mixHex(b, '#7a705c', 0.18), 3], [3, mixHex(a, '#ffffff', 0.6), 2.6]] as const) { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); for (let u = 0; u <= N; u += 4) x.lineTo(u, (i + 0.4) * N / n + o + Math.sin(u / N * Math.PI * 2) * 5); x.stroke(); }
  } },
  hinoki: { size: 1.5, fine: true, draw: (x, a, b) => {
    const n = 9; const w = N / n; for (let i = 0; i < n; i++) { const c = mixHex(a, i % 2 ? '#ffffff' : b, rnd(i + 2) * 0.2); x.fillStyle = c; x.fillRect(0, i * w, N, w); x.strokeStyle = mixHex(c, b, 0.4); x.lineWidth = 0.9; x.globalAlpha = 0.55; for (const k of [0.25, 0.5, 0.76]) { x.beginPath(); for (let u = 0; u <= N; u += 6) x.lineTo(u, i * w + w * k + Math.sin(u / N * Math.PI * 2 * (1 + (i % 2)) + i * 2 + k * 5) * 1.8); x.stroke(); } x.globalAlpha = 1; if (i % 3 === 1) { const u = rnd(i + 8) * N * 0.7 + 30; x.strokeStyle = mixHex(c, b, 0.6); x.beginPath(); x.ellipse(u, i * w + w / 2, 6, 2.8, 0, 0, 7); x.stroke(); }
      x.fillStyle = mixHex(b, '#2f2018', 0.3); x.fillRect(0, i * w, N, 1.3); x.fillStyle = mixHex(c, '#ffffff', 0.3); x.fillRect(0, i * w + 1.3, N, 1.1); const e = (i * 97) % N; x.fillStyle = mixHex(b, '#2f2018', 0.3); x.fillRect(e, i * w, 1.3, w); }
  } },
  // Mats of one by two in a staircase, so four corners never meet. A slim cloth border runs along both long edges only.
  tatamimat: { size: 3.7, fine: true, draw: (x, a, b) => {
    const u = N / 4; const mat = (p: number, q: number, up: boolean, k: number): void => { x.save(); x.translate(p * u, q * u); if (up) { x.translate(u, 0); x.rotate(Math.PI / 2); }
      const L = u * 2; const c = mixHex(a, k % 3 ? '#ffffff' : '#8f9a5a', 0.05 + rnd(k) * 0.12); x.fillStyle = c; x.fillRect(0, 0, L, u); x.lineWidth = 0.35; for (let i = 0; i < 128; i++) { x.strokeStyle = i % 2 ? mixHex(c, '#8a7f4c', 0.3 + rnd(i + k) * 0.18) : mixHex(c, '#ffffff', 0.3); x.globalAlpha = 0.55; line(x, [i * L / 128 + 0.3, 0, i * L / 128 + 0.3, u]); } x.globalAlpha = 0.14; x.strokeStyle = '#6f6a3f'; for (let i = 1; i < 16; i++) line(x, [0, i * u / 16, L, i * u / 16]); x.globalAlpha = 1;
      x.fillStyle = b; x.fillRect(0, 0, L, 1.7); x.fillRect(0, u - 1.7, L, 1.7); x.fillStyle = mixHex(b, '#ffffff', 0.22); x.fillRect(0, 0.7, L, 0.3); x.fillRect(0, u - 1, L, 0.3); x.fillStyle = mixHex(a, '#4a4228', 0.6); x.globalAlpha = 0.55; x.fillRect(0, 0, 0.6, u); x.fillRect(0, 0, L, 0.4); x.globalAlpha = 1; x.restore(); };
    for (let y = -1; y < 4; y++) for (const o of [-4, 0, 4]) { mat(-y + o, y, false, (y + 4) % 4); mat(-y + 2 + o, y, true, (y + 4) % 4 + 5); }
  } },
};
export default ASIA;
