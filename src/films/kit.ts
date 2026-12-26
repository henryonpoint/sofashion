/** Everything the little films are drawn with: flat shapes, a camera, light, and people who can act. No three.js in here, only a canvas. */
export type G = CanvasRenderingContext2D;
export const W = 640; export const H = 400;
export type Pt = readonly [number, number];
const D = Math.PI / 180;
export const clamp = (x: number, a = 0, b = 1): number => Math.max(a, Math.min(b, x));
/** How far t is from a to b: straight, soft, or springing past the end and back. */
export const seg = (t: number, a: number, b: number): number => clamp((t - a) / (b - a));
export const io = (t: number, a: number, b: number): number => { const x = seg(t, a, b); return x * x * (3 - 2 * x); };
export const pop = (t: number, a: number, b: number): number => { const x = seg(t, a, b); return x <= 0 ? 0 : x >= 1 ? 1 : 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2; };
export const mix = (a: number, b: number, k: number): number => a + (b - a) * k;
export const wave = (t: number, hz = 1, size = 1, off = 0): number => Math.sin((t * hz + off) * Math.PI * 2) * size;
/** A number that is always the same for the same i. */
export const rnd = (i: number): number => { const s = Math.sin(i * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
/** Soft steps through a list of moments. */
export function key(t: number, l: readonly Pt[]): number { let q = l[0]!; for (const n of l) { if (t < n[0]) return mix(q[1], n[1], io(t, q[0], n[0])); q = n; } return q[1]; }
export function shade(hex: string, k: number): string { const n = parseInt(hex.slice(1), 16); return `rgb(${[n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k)).join()})`; }

/* ---------- Shapes ---------- */
export const rect = (g: G, x: number, y: number, w: number, h: number, c: string | CanvasGradient): void => { g.fillStyle = c; g.fillRect(x, y, w, h); };
export function round(g: G, x: number, y: number, w: number, h: number, r: number, c: string): void { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); }
export function oval(g: G, x: number, y: number, a: number, b: number, c: string | CanvasGradient, turn = 0): void { if (a <= 0 || b <= 0) return; g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, turn, 0, 7); g.fill(); }
export function ring(g: G, x: number, y: number, a: number, b: number, c: string, w = 2, from = 0, to = 7, turn = 0): void { if (a <= 0 || b <= 0) return; g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.ellipse(x, y, a, b, turn, from, to); g.stroke(); }
export function line(g: G, l: readonly Pt[], c: string, w = 2): void { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); l.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.stroke(); }
export function poly(g: G, l: readonly Pt[], c: string | CanvasGradient): void { g.fillStyle = c; g.beginPath(); l.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.fill(); }
const paths = new Map<string, Path2D>(); const shapeOf = (d: string): Path2D => { let p = paths.get(d); if (!p) { if (paths.size > 900) paths.clear(); p = new Path2D(d); paths.set(d, p); } return p; };
/** A shape written the way SVG writes them. */
export const fill = (g: G, d: string, c: string | CanvasGradient): void => { g.fillStyle = c; g.fill(shapeOf(d)); };
export const ink = (g: G, d: string, c: string, w = 2): void => { g.strokeStyle = c; g.lineWidth = w; g.stroke(shapeOf(d)); };
/** Move, scale and turn for a moment. */
export function at(g: G, x: number, y: number, f: () => void, k = 1, turn = 0, kx = k): void { g.save(); g.translate(x, y); if (turn) g.rotate(turn * D); g.scale(kx, k); f(); g.restore(); }
/** The camera: which point is in the middle, how close, how tilted. */
export const cam = (g: G, x: number, y: number, zoom: number, f: () => void, turn = 0): void => { g.save(); g.translate(W / 2, H / 2); g.rotate(turn * D); g.scale(zoom, zoom); g.translate(-x, -y); f(); g.restore(); };
export function sky(g: G, l: readonly string[], y0 = 0, y1 = H): void { const q = g.createLinearGradient(0, y0, 0, y1); l.forEach((c, i) => q.addColorStop(i / (l.length - 1), c)); rect(g, -W, y0 - H, W * 3, y1 - y0 + H * 2, q); }
export function glow(g: G, x: number, y: number, r: number, c: string, a = 1, add = true): void { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, c); q.addColorStop(1, `${c.slice(0, 7)}00`); g.save(); g.globalAlpha *= a; if (add) g.globalCompositeOperation = 'lighter'; oval(g, x, y, r, r, q); g.restore(); }
export const fade = (g: G, a: number, c = '#0d0616'): void => { if (a <= 0) return; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = Math.min(1, a); rect(g, 0, 0, W * 4, H * 4, c); g.restore(); };
/** Dark all round, with a hole that opens and shuts. */
export function iris(g: G, x: number, y: number, r: number, c = '#0d0616', heart = false): void { g.fillStyle = c; g.beginPath(); g.rect(-20, -20, W + 40, H + 40); if (r > 0) { if (heart) { const k = r / 14; g.moveTo(x, y + 14 * k); g.bezierCurveTo(x - 26 * k, y - 4 * k, x - 14 * k, y - 22 * k, x, y - 8 * k); g.bezierCurveTo(x + 14 * k, y - 22 * k, x + 26 * k, y - 4 * k, x, y + 14 * k); } else { g.moveTo(x + r, y); g.arc(x, y, r, 0, 7); } } g.fill('evenodd'); }
export const HEART = 'M0 10C-18 -3-10-15 0-6 10-15 18-3 0 10Z'; export const STAR = 'M0-12 3.5-4 12-3.700 5.300 1.600 7.600 10 0 5.200-7.600 10-5.300 1.600-12-3.700-3.5-4Z'; const SPARK = 'M0-10Q1-1 10 0 1 1 0 10-1 1-10 0-1-1 0-10Z';
export const heart = (g: G, x: number, y: number, k: number, c = '#ff5a86', turn = 0): void => at(g, x, y, () => fill(g, HEART, c), k, turn);
export const star = (g: G, x: number, y: number, k: number, c = '#ffe08a', turn = 0): void => at(g, x, y, () => fill(g, STAR, c), k, turn);
export const spark = (g: G, x: number, y: number, k: number, c = '#fff', turn = 0): void => at(g, x, y, () => fill(g, SPARK, c), k, turn);
export function stars(g: G, t: number, n: number, y1 = H, c = '#fff', w = W): void { for (let i = 0; i < n; i++) { g.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(t * (0.6 + rnd(i + 3)) + i * 2)); const s = 0.7 + rnd(i + 9) * 1.5; oval(g, rnd(i) * w, rnd(i + 50) * y1, s, s, c); } g.globalAlpha = 1; }
/** Clouds, smoke and steam. */
export function puffs(g: G, x: number, y: number, k: number, c: string): void { for (const [a, b, r] of [[-30, 4, 16], [-12, -6, 22], [12, -3, 20], [32, 5, 14]] as const) oval(g, x + a * k, y + b * k, r * k, r * k * 0.8, c); round(g, x - 44 * k, y + 3 * k, 88 * k, 14 * k, 7 * k, c); }

/* ---------- People ---------- */
export type Hair = 'bob' | 'bun' | 'long' | 'afro' | 'pony' | 'wave' | 'crop' | 'quiff' | 'curls' | 'buns' | 'none';
export interface Who {
  skin: string; hair: string; hs: Hair; lip?: string; shoes?: string; heel?: boolean; glasses?: string; ear?: string; brows?: string;
  /** Upper part, and below it a skirt (`skirt` is how long, `flare` how wide) or trousers. */
  top: string; low?: string; skirt?: number; flare?: number; pants?: boolean; /** 0 bare arms, 0.5 to the elbow, 1 long. */ sleeve?: number; collar?: string; belt?: string; buttons?: string; bare?: boolean; band?: string;
  guy?: boolean; hat?: (g: G) => void; /** Drawn over the clothes, from the neck down. */ over?: (g: G) => void; k?: number;
}
export type Eye = 'open' | 'shut' | 'happy' | 'wide' | 'wink' | 'half' | 'down' | 'heart';
export type Mouth = 'smile' | 'big' | 'o' | 'flat' | 'sad' | 'sing' | 'pout' | 'grin';
/** Angles in degrees. Arms and legs hang at 0 and swing forward. First the near one, then the far one. */
export interface Pose { lean?: number; tilt?: number; /** -1 to 1: where the face looks. */ turn?: number; arm?: readonly [number, number, number, number]; leg?: readonly [number, number, number, number]; eye?: Eye; mouth?: Mouth; brow?: number; sway?: number; blush?: number; lift?: number; hold?: (g: G) => void; far?: (g: G) => void; back?: boolean; float?: boolean }
export const STAND: Pose = { arm: [6, 8, -4, 8], leg: [2, 2, -3, 2] };
/** One pose turning into another; faces change half way. */
export function blend(a: Pose, b: Pose, k: number): Pose { if (k <= 0) return a; if (k >= 1) return b; const n = (x = 0, y = 0): number => mix(x, y, k); const four = (x = STAND.arm!, y = STAND.arm!): [number, number, number, number] => [0, 1, 2, 3].map((i) => mix(x[i]!, y[i]!, k)) as [number, number, number, number]; const o = k < 0.5 ? a : b; return { ...o, lean: n(a.lean, b.lean), tilt: n(a.tilt, b.tilt), turn: n(a.turn, b.turn), brow: n(a.brow, b.brow), sway: n(a.sway, b.sway), lift: n(a.lift, b.lift), blush: n(a.blush, b.blush), arm: four(a.arm, b.arm), leg: four(a.leg ?? STAND.leg, b.leg ?? STAND.leg) }; }
/** A step cycle; `quick` steps a second. */
export function walk(t: number, quick = 1.7, size = 1, p: Pose = {}): Pose { const s = Math.sin(t * quick * Math.PI); const c = Math.cos(t * quick * Math.PI); return { sway: -s * 5 * size, tilt: s * 2, ...p, lean: 4 * size + (p.lean ?? 0), leg: [s * 26 * size, 6 + Math.max(0, c) * 40 * size, -s * 26 * size, 6 + Math.max(0, -c) * 40 * size], arm: p.arm ?? [-s * 24 * size, 14 + 10 * size, s * 24 * size, 14 + 10 * size] }; }
export const run = (t: number, quick = 3, p: Pose = {}): Pose => { const s = Math.sin(t * quick * Math.PI); const c = Math.cos(t * quick * Math.PI); return { sway: -8, tilt: s * 3, lean: 14, ...p, leg: [10 + s * 44, 14 + Math.max(0, c) * 78, 10 - s * 44, 14 + Math.max(0, -c) * 78], arm: p.arm ?? [-s * 46, 78, s * 46, 78] }; };

const rad = (a: number): number => a * D; const go = (p: Pt, a: number, l: number): Pt => [p[0] + Math.sin(rad(a)) * l, p[1] + Math.cos(rad(a)) * l];
const UP = 33; const FORE = 31; const THIGH = 47; const SHIN = 45;
function limb(g: G, l: readonly Pt[], c: string, w: number): void { g.lineJoin = 'round'; g.lineCap = 'round'; line(g, l, c, w); }
/** Someone standing with their feet at x, y; about 205 high at size 1. */
export function person(g: G, w: Who, x: number, y: number, size: number, p: Pose, flip = false): void {
  const k = size * (w.k ?? 1); const arm = p.arm ?? STAND.arm!; const leg = p.leg ?? STAND.leg!; const lean = p.lean ?? 0; g.save(); g.translate(x, y); g.scale(flip ? -k : k, k);
  const hip: Pt = [0, 0]; const feet = ([0, 2] as const).map((i): [Pt, Pt] => { const kn = go([i ? -4 : 4, 0], leg[i], THIGH); return [kn, go(kn, leg[i] - leg[i + 1]!, SHIN)]; });
  // The lower foot stands on the floor.
  g.translate(0, p.float ? -96 : -Math.max(feet[0]![1][1], feet[1]![1][1]) - 6 - (p.lift ?? 0)); const cloth = w.low ?? w.top; const dark = shade(cloth, -0.16);
  const drawLeg = (i: 0 | 1): void => {
    const [kn, ft] = feet[i]!; const from: Pt = [i ? -4 : 4, 0]; const c = w.pants ? (i ? dark : cloth) : i ? shade(w.skin, -0.12) : w.skin; limb(g, [from, kn, ft], c, w.pants ? 17 : 11.5); if (w.pants) limb(g, [kn, ft], c, 16);
    const a = leg[i * 2]! - leg[i * 2 + 1]!; at(g, ft[0], ft[1], () => { if (w.pants) round(g, -8, -5, 16, 7, 2, c); const s = w.shoes ?? '#4a2a3c'; if (w.heel) fill(g, 'M-6-5Q-1-3 5 2L14 6Q15 9 10 9L4 8-4 2-5 9-7.5 9-7.5-1Z', i ? shade(s, -0.18) : s); else fill(g, 'M-7-3Q-2-1 4-2 15 1 15 6V8H-7Z', i ? shade(s, -0.18) : s); }, 1, -a * (Math.abs(a) > 24 ? 0.9 : 0.4));
  };
  const top = (f: () => void): void => { g.save(); g.rotate(rad(lean)); f(); g.restore(); };
  const drawArm = (i: 0 | 1): void => {
    const s: Pt = [i ? -10 : 9, -47]; const e = go(s, arm[i * 2]!, UP); const h = go(e, arm[i * 2]! + arm[i * 2 + 1]!, FORE); const sk = i ? shade(w.skin, -0.12) : w.skin; const c = i ? shade(w.top, -0.16) : w.top; const sl = w.sleeve ?? 0;
    limb(g, [s, e, h], sk, 8.5); oval(g, h[0], h[1], 5.6, 5.6, sk); if (sl > 0) limb(g, sl > 0.6 ? [s, e, [mix(e[0], h[0], 0.82), mix(e[1], h[1], 0.82)]] : [s, [mix(s[0], e[0], sl * 1.5), mix(s[1], e[1], sl * 1.5)]], c, w.guy ? 14 : 12.5);
    const hold = i ? p.far : p.hold; if (hold) at(g, h[0], h[1], () => { g.rotate(-rad(lean)); hold(g); });
  };
  const head = (f: () => void): void => { g.save(); g.translate(0, -60); g.rotate(rad(p.tilt ?? 0)); g.translate(0, -27); f(); g.restore(); };
  top(() => { head(() => hairBack(g, w, p)); drawArm(1); }); drawLeg(1); drawLeg(0);
  if (w.skirt) { // hangs from the waist, or lies over her knees when she sits
    const sw = p.sway ?? 0; const L = w.skirt; const f = w.flare ?? 18; if (leg[0] > 48 && leg[2] > 48) { const [kn, ft] = feet[0]!; g.lineCap = 'butt'; limb(g, [[-3, -4], [kn[0] + 1, kn[1]]], cloth, 26); const m = clamp((L - THIGH) / SHIN); if (m > 0) limb(g, [[kn[0], kn[1]], [mix(kn[0], ft[0], m * 0.9), mix(kn[1], ft[1], m * 0.9)]], dark, 24 + f * 0.12); }
    else { const wide = Math.max(f, ...feet.map(([kn, ft]) => { const m = clamp((L - THIGH) / SHIN); return Math.abs(L < THIGH ? mix(0, kn[0], L / THIGH) : mix(kn[0], ft[0], m)) + 9; })); const u = Math.sin(rad(lean)) * 20;
      const d = `M${-11 + u} -20C${-15 + u} -8 ${-wide * 0.7 + sw * 0.4} ${L * 0.4} ${-wide + sw} ${L}Q${sw} ${L + 7} ${wide + sw} ${L}C${wide * 0.7 + sw * 0.4} ${L * 0.4} ${15 + u} -8 ${11 + u} -20Z`; g.fillStyle = cloth; g.fill(new Path2D(d)); g.strokeStyle = dark; g.lineWidth = 1.8; g.lineCap = 'round'; for (const q of [-0.45, 0.1, 0.55]) { g.beginPath(); g.moveTo(q * 15 + u * 0.5, -4); g.quadraticCurveTo(q * wide * 0.6 + sw * 0.4, L * 0.5, q * wide + sw, L - 1); g.stroke(); } } }
  top(() => {
    round(g, -4.5, -66, 9, 18, 4, shade(w.skin, -0.1));
    if (w.guy) fill(g, 'M-9-55Q-20-54-19-42L-15-2Q0 6 15-2L19-42Q20-54 9-55 0-50-9-55Z', w.top); else if (w.bare) { fill(g, 'M-6-55Q-15-54-14-44L14-44Q15-54 6-55 0-52-6-55Z', w.skin); fill(g, 'M-13-46Q-7-50 0-45 7-50 13-46L11-20Q16-6 14 3 0 9-14 3-16-6-11-20Z', w.top); } else fill(g, 'M-7-56Q-17-55-15-42L-11-20Q-16-6-14 3 0 9 14 3 16-6 11-20L15-42Q17-55 7-56 0-51-7-56Z', w.top);
    if (w.collar) fill(g, 'M-7-58L0-47 7-58 10-51 3-41 0-45-3-41-10-51Z', w.collar); if (w.belt) round(g, -12.5, -22, 25, 5, 2, w.belt); if (w.buttons) for (const b of [-36, -27, -12, -3]) oval(g, 0, b, 1.7, 1.7, w.buttons); w.over?.(g);
    head(() => { if (p.back) { oval(g, 0, -1, 27, 28, w.hair); if (w.hs === 'crop' || w.hs === 'quiff') oval(g, 0, 12, 20, 14, w.hair); else if (w.hs !== 'wave' && w.hs !== 'pony') hairTop(g, w, p); w.hat?.(g); } else { face(g, w, p); hairTop(g, w, p); w.hat?.(g); } }); drawArm(0);
  });
  void hip; g.restore();
}
function face(g: G, w: Who, p: Pose): void {
  const t = (p.turn ?? 0.35) * 9; const s = w.skin; oval(g, -21 + t * 0.3, 3, 4.5, 6, shade(s, -0.1)); if (Math.abs(t) < 7) oval(g, 21 + t * 0.3, 3, 4.5, 6, shade(s, -0.1)); fill(g, 'M-23-4C-23-32 23-32 23-4 23 14 11 26 0 26-11 26-23 14-23-4Z', s);
  if (w.ear) { oval(g, -20 + t * 0.3, 14, 2.6, 3.6, w.ear); oval(g, 21 + t * 0.3, 14, 2.6, 3.6, w.ear); }
  g.globalAlpha = 0.35 + (p.blush ?? 0) * 0.5; for (const q of [-1, 1]) oval(g, q * 13 + t, 11, 5.5, 3.6, '#ff7f8f'); g.globalAlpha = 1; const eye = p.eye ?? 'open'; const lash = '#2f1a2b'; g.lineCap = 'round';
  for (const q of [-1, 1] as const) {
    const near = q * t > 0 ? 1 - Math.abs(t) * 0.022 : 1; const x = q * 10.5 * near + t; const y = 2; const b = (p.brow ?? 0) - 3; const up = p.eye === 'wide' ? 4.5 : 0; ink(g, `M${x - 5} ${-9 - up + q * b * 0.35}Q${x} ${-12.5 - up * 1.2 - b * 0.1} ${x + 5} ${-9 - up - q * b * 0.35}`, w.brows ?? shade(w.hair, -0.3), 2.2);
    const shut = eye === 'shut' || (eye === 'wink' && q === 1); if (eye === 'heart') { heart(g, x, y, 0.6, '#ff3f72'); continue; }
    if (shut) ink(g, `M${x - 5} ${y}Q${x} ${y + 5} ${x + 5} ${y}M${x + q * 5} ${y}l${q * 2.5} 2`, lash, 2.2); else if (eye === 'happy') ink(g, `M${x - 5} ${y + 2}Q${x} ${y - 6} ${x + 5} ${y + 2}`, lash, 2.6);
    else if (eye === 'wide') { /* Surprise: a big iris right up against the lid, so no white shows over it. */ oval(g, x, y + 0.6, 6.2 * near, 6.4, '#fff'); oval(g, x, y - 0.5, 4.7 * near, 6, lash); oval(g, x + 1.4, y - 2.6, 1.6, 1.8, '#fff'); ink(g, `M${x - 6.2 * near} ${y - 1.5}C${x - 5 * near} ${y - 8.6} ${x + 5 * near} ${y - 8.6} ${x + 6.2 * near} ${y - 1.5}`, lash, 2.4); }
    else { const h = eye === 'half' || eye === 'down' ? 3.4 : 5; oval(g, x, y + (5 - h), 3.9 * near, h, lash); oval(g, x + 1.2, y - 1.5 + (5 - h) * 1.4, 1.3, 1.5, '#fff'); if (w.guy) ink(g, `M${x - 4.5} ${y - 3.5 + (5 - h) * 1.4}Q${x} ${y - 6.5 + (5 - h) * 1.8} ${x + 4.5} ${y - 3.5 + (5 - h) * 1.4}`, lash, 1.8); else ink(g, `M${x - q * 4.5} ${y - 3 + (5 - h) * 1.4}Q${x} ${y - 7.5 + (5 - h) * 1.8} ${x + q * 5.5} ${y - 3.5 + (5 - h) * 1.4}L${x + q * 8.5} ${y - 6 + (5 - h) * 1.4}`, lash, 2.3); }
  }
  ink(g, `M${t * 1.25 - 1} 8q2 2 3 0`, shade(s, -0.28), 1.6); const lip = w.lip ?? '#d9566e'; const x = t * 1.05; const m = eye !== 'wide' ? p.mouth ?? 'smile' : !p.mouth || p.mouth === 'flat' ? 'o' : p.mouth === 'smile' ? 'grin' : p.mouth;
  if (m === 'smile') ink(g, `M${x - 6} 15Q${x} 20 ${x + 6} 15`, lip, 2.8); else if (m === 'flat') ink(g, `M${x - 4} 17h8`, lip, 2.6); else if (m === 'sad') ink(g, `M${x - 5} 19Q${x} 14 ${x + 5} 19`, lip, 2.6); else if (m === 'pout') { oval(g, x - 1.6, 16.5, 2.8, 2.2, lip); oval(g, x + 1.6, 16.5, 2.8, 2.2, lip); oval(g, x, 18, 3.6, 2.2, lip); }
  else if (m === 'o') { oval(g, x, 17.5, 3.6, 4.6, lip); oval(g, x, 17.5, 2, 3, '#6b1c34'); } else if (m === 'sing') { oval(g, x, 17, 5.5, 6.5, lip); oval(g, x, 17.5, 3.8, 4.7, '#6b1c34'); oval(g, x, 20, 2.8, 1.8, '#ff8fa0'); }
  else { const d = m === 'big' ? 11 : 7; fill(g, `M${Math.round(x * 4) / 4 - 7.5} 13.500Q${Math.round(x * 4) / 4} 15.5 ${Math.round(x * 4) / 4 + 7.5} 13.500Q${Math.round(x * 4) / 4 + 6} ${14 + d} ${Math.round(x * 4) / 4} ${14 + d} ${Math.round(x * 4) / 4 - 6} ${14 + d} ${Math.round(x * 4) / 4 - 7.5} 13.500Z`, lip); round(g, x - 5, 14.8, 10, 2.6, 1.2, '#fff'); }
  if (w.glasses) { ring(g, -10.5 + t, 3, 8, 8, w.glasses, 2); ring(g, 10.5 + t, 3, 8, 8, w.glasses, 2); ink(g, `M${t - 3} 2q3-2 6 0`, w.glasses, 2); }
}
function hairBack(g: G, w: Who, p: Pose): void {
  const c = shade(w.hair, -0.14); const s = (p.sway ?? 0) * 0.5; const t = -(p.turn ?? 0.35) * 5;
  switch (w.hs) {
    case 'long': g.fillStyle = c; g.fill(new Path2D(`M-27-6C-30-36 30-36 27-6C31 20 ${30 + s} 40 ${27 + s} 58Q${s} 68 ${-27 + s} 58C${-30 + s} 40-31 20-27-6Z`)); break; case 'bob': fill(g, 'M-28-6C-30-38 30-38 28-6 32 14 30 24 26 27H-26C-30 24-32 14-28-6Z', c); break;
    case 'wave': g.fillStyle = c; g.fill(new Path2D(`M-27-6C-32-36 32-36 28-6C36 6 26 14 ${34 + s} 26 ${30 + s} 42 ${16 + s} 42H${-16 + s}C${-30 + s} 42 ${-34 + s} 26-26 14-36 6-27-6-27-6Z`)); break;
    case 'afro': for (let i = 0; i < 13; i++) { const a = i / 13 * 6.283; oval(g, Math.cos(a) * 30, -10 + Math.sin(a) * 28, 13, 13, c); } oval(g, 0, -10, 32, 30, c); break; case 'curls': for (let i = 0; i < 12; i++) { const a = Math.PI * (0.88 + i / 11 * 1.24); oval(g, Math.cos(a) * 28, -2 + Math.sin(a) * 26, 11, 11, c); } for (const q of [-1, 1]) for (const y of [8, 22, 35]) oval(g, q * (27 - y * 0.05) + s * y * 0.03, y, 10, 10, c); break;
    case 'pony': oval(g, t * 1.4 - 24, -18, 9, 9, c); g.fillStyle = c; g.fill(new Path2D(`M${t - 24}-24C${t - 46}-22 ${t - 48 + s * 2} 10 ${t - 34 + s * 3} 34 ${t - 26 + s} 14 ${t - 22} 0 ${t - 16}-14Z`)); break;
    case 'bun': oval(g, t * 0.6, -34, 13, 12, c); break; case 'buns': for (const q of [-1, 1]) oval(g, q * 21 + t * 0.4, -28, 11, 11, c); break; default: break;
  }
}
function hairTop(g: G, w: Who, p: Pose): void {
  const c = w.hair; const hi = shade(c, 0.14); if (w.hs === 'none') return; const back = p.back;
  if (w.guy) { if (w.hs === 'crop') fill(g, 'M-25 0C-29-36 29-36 25 0 23-8 20-14 15-17 4-13-8-13-17-17-21-13-23-8-25 0Z', c); else { fill(g, 'M-25 0C-28-24-22-34-8-36 8-44 32-34 25 0 23-8 21-13 17-16 6-12-6-13-13-18-19-14-23-8-25 0Z', c); ink(g, 'M-10-30Q4-36 16-26', hi, 2.4); } if (back) oval(g, 0, 2, 25, 24, c); return; }
  switch (w.hs) {
    case 'bob': fill(g, 'M-27 12C-31-38 31-38 27 12 25 4 24-6 21-10 8-7-8-7-20-10-24-6-25 4-27 12Z', c); ink(g, 'M-16-24Q0-32 14-24', hi, 3); break;
    case 'afro': fill(g, 'M-26 0C-32-36 32-36 26 0 24-12 14-17 0-17-14-17-24-12-26 0Z', c); for (let i = 0; i < 7; i++) oval(g, -21 + i * 7, -19 - Math.sin(i / 6 * 3.1) * 5, 7, 7, c); break;
    case 'curls': for (let i = 0; i < 8; i++) oval(g, -23 + i * 6.6, -12 - Math.sin(i / 7 * 3.14) * 12, 8, 8, i % 3 ? c : hi); break;
    case 'wave': fill(g, 'M-27 8C-34-38 32-40 28 2 27-8 20-13 13-18 2-10-14-10-20-4-24-1-26 4-27 8Z', c); ink(g, 'M-19-13Q-6-27 11-23', hi, 3); break;
    case 'bun': case 'buns': case 'pony': fill(g, 'M-25 2C-29-34 29-34 25 2 24-8 18-14 8-19-2-13-16-13-21-8-24-4-24-1-25 2Z', c); ink(g, 'M-14-23Q0-30 12-24', hi, 2.6); break;
    default: fill(g, 'M-26 14C-32-37 32-37 26 14 25-2 20-12 0-21-20-12-25-2-26 14Z', c); ink(g, 'M-15-24Q-4-30 6-27', hi, 3);
  }
  if (w.band) ink(g, 'M-24-13Q0-36 24-13', w.band, 5);
}
/** A cat, sitting or strolling. */
export function cat(g: G, x: number, y: number, k: number, t: number, c: string, o: { walk?: boolean; eye?: Eye; look?: number; collar?: string; flip?: boolean; belly?: string } = {}): void {
  at(g, x, y, () => {
    const d = shade(c, -0.2); g.lineCap = 'round'; const e = o.look ?? 0; const eye = (ex: number, ey: number): void => { if (o.eye === 'shut' || o.eye === 'happy') ink(g, `M${ex - 3} ${ey}q3 ${o.eye === 'happy' ? -4 : 3} 6 0`, '#1d1226', 1.8); else { oval(g, ex, ey, o.eye === 'wide' ? 5 : 3.6, o.eye === 'wide' ? 5.5 : 4, '#ffe27a'); oval(g, ex + e, ey, o.eye === 'wide' ? 3.4 : 1.6, o.eye === 'wide' ? 5.6 : 4, '#1d1226'); } };
    const head = (hx: number, hy: number): void => at(g, hx, hy, () => { fill(g, 'M-13-6L-12-20-3-12H3L12-20 13-6C15 6 8 12 0 12-8 12-15 6-13-6Z', c); fill(g, 'M-10-10L-10-16-5-12ZM10-10L10-16 5-12Z', '#ff9db0'); eye(-5.5, -1); eye(5.5, -1); fill(g, 'M-1.8 3.500H1.800L0 5.500Z', '#ff9db0'); ink(g, 'M0 5.500q-3 4-5 1M0 5.500q3 4 5 1M-9 4l-9-1M-9 6l-8 2M9 4l9-1M9 6l8 2', o.belly ?? shade(c, 0.4), 1); });
    if (o.walk) { const s = Math.sin(t * 9); for (const [lx, q] of [[-16, 1], [-9, -1], [12, -1], [19, 1]] as const) line(g, [[lx, -16], [lx + s * q * 7, 0]], q > 0 ? c : d, 6); ink(g, `M-22-22Q-38-26-34 ${-44 + s * 3}`, c, 6); round(g, -24, -30, 50, 18, 9, c); if (o.collar) round(g, 20, -33, 7, 10, 3, o.collar); head(30, -34); }
    else { ink(g, `M12-4Q34-2 28 ${-18 + Math.sin(t * 3) * 4}`, c, 6); fill(g, 'M-15 0C-19-22-10-34 0-34 10-34 19-22 15 0Z', c); if (o.belly) oval(g, 0, -10, 8, 10, o.belly); round(g, -10, -5, 8, 5, 2.5, d); round(g, 2, -5, 8, 5, 2.5, d); if (o.collar) round(g, -9, -32, 18, 5, 2.5, o.collar); head(0, -40); }
  }, k, 0, o.flip ? -k : k);
}
/** Four notes of light and dark round the edge, as an old projector has. */
let edge: CanvasGradient | null = null; let edgeOf: G | null = null;
export function print(g: G, t: number): void { if (edgeOf !== g) { edgeOf = g; edge = g.createRadialGradient(W / 2, H / 2, H * 0.45, W / 2, H / 2, W * 0.66); edge.addColorStop(0, '#12041e00'); edge.addColorStop(1, '#12041e88'); } rect(g, 0, 0, W, H, edge!); const f = Math.floor(t * 12); g.globalAlpha = 0.14; for (let i = 0; i < 3; i++) if (rnd(f + i * 31) > 0.6) oval(g, rnd(f * 3 + i) * W, rnd(f * 5 + i) * H, 1.4, 1.4, '#fff'); g.globalAlpha = 1; }

/* ---------- A film ---------- */
export interface Shot { d: number; /** What colour it throws on the audience. */ light: string; draw(g: G, t: number, u: number): void }
/** What the audience does at a moment. */
export type Feel = 'laugh' | 'gasp' | 'aww' | 'clap';
export interface Film { id: string; secs: number; shots: Shot[]; feels: [number, Feel][]; score: import('../audio/score').Score; /** The picture on its poster, in a box of 200 by 280. */ poster(g: G, t: number): void }
export const total = (l: Shot[]): number => l.reduce((s, x) => s + x.d, 0);
export function drawFilm(g: G, f: Film, t: number): Shot { let q = 0; let s = f.shots[f.shots.length - 1]!; let from = f.secs - s.d; for (const x of f.shots) { if (t < q + x.d) { s = x; from = q; break; } q += x.d; } const u = Math.min(s.d, t - from); g.save(); g.lineCap = 'round'; g.lineJoin = 'round'; s.draw(g, u, u / s.d); g.restore(); print(g, t); return s; }
