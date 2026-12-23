import type { Look } from '../game/types';
import face from '../data/face.json';
import wear from '../data/wear.json';

export type Mood = 'smile' | 'happy' | 'joy' | 'wow' | 'wink' | 'sleep' | 'kiss' | 'chew' | 'cheeky' | 'calm';
export interface FaceState { mood: Mood; blink: number; lx: number; ly: number }
export const FACE_SIZE = 512;
const INK = '#3a2140';

const shade = (hex: string, f: number): string => {
  const n = parseInt(hex.slice(1), 16);
  const c = [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.round(Math.min(255, f > 1 ? v + (255 - v) * (f - 1) : v * f)));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
};
const alpha = (hex: string, a: number): string => hex + Math.round(a * 255).toString(16).padStart(2, '0');

export function heartPath(c: CanvasRenderingContext2D, x: number, y: number, s: number): void {
  c.beginPath();
  c.moveTo(x, y + s * 0.5);
  c.bezierCurveTo(x - s * 0.3, y + s * 0.2, x - s * 0.55, y, x - s * 0.5, y - s * 0.2);
  c.bezierCurveTo(x - s * 0.45, y - s * 0.5, x - s * 0.1, y - s * 0.5, x, y - s * 0.24);
  c.bezierCurveTo(x + s * 0.1, y - s * 0.5, x + s * 0.45, y - s * 0.5, x + s * 0.5, y - s * 0.2);
  c.bezierCurveTo(x + s * 0.55, y, x + s * 0.3, y + s * 0.2, x, y + s * 0.5);
  c.closePath();
}
export function starPath(c: CanvasRenderingContext2D, x: number, y: number, r: number, n = 5, inner = 0.48): void {
  c.beginPath();
  for (let i = 0; i < n * 2; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / n;
    const q = i % 2 ? r * inner : r;
    c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q);
  }
  c.closePath();
}

/** Draws the whole face: this is where makeup lives. */
export function drawFace(c: CanvasRenderingContext2D, look: Look, st: FaceState): void {
  const S = FACE_SIZE;
  const skin = wear.skins[look.skin] ?? wear.skins[1]!;
  const deep = look.skin >= 5;
  const paint = (i: number): string => wear.makeup[i % wear.makeup.length]!;
  c.globalAlpha = 1;
  c.fillStyle = skin;
  c.fillRect(0, 0, S, S);
  c.lineCap = 'round';
  c.lineJoin = 'round';

  // Cheeks
  const cheekY = 376;
  const blushCol = paint(look.blush.col);
  for (const s of [-1, 1]) {
    const x = 256 + s * 166;
    const b = look.blush.id;
    if (b === 'soft' || b === 'sunkissed') {
      const g = c.createRadialGradient(0, 0, 2, 0, 0, 44);
      g.addColorStop(0, alpha(blushCol, deep ? 0.62 : 0.6));
      g.addColorStop(0.55, alpha(blushCol, deep ? 0.36 : 0.34));
      g.addColorStop(1, alpha(blushCol, 0));
      c.save(); c.translate(x, cheekY); c.scale(1.15, 0.78); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 44, 0, 7); c.fill(); c.restore();
    } else if (b === 'hearts') {
      c.fillStyle = alpha(blushCol, 0.72); heartPath(c, x, cheekY, 40); c.fill();
    } else if (b === 'lines') {
      c.strokeStyle = alpha(blushCol, 0.9); c.lineWidth = 6;
      for (const k of [-1, 0, 1]) { c.beginPath(); c.moveTo(x + k * 15 + 5, cheekY - 10); c.lineTo(x + k * 15 - 5, cheekY + 10); c.stroke(); }
    }
  }
  if (look.blush.id === 'sunkissed') {
    c.save(); c.translate(256, 334); c.scale(1.9, 0.5);
    const g = c.createRadialGradient(0, 0, 2, 0, 0, 48);
    g.addColorStop(0, alpha(blushCol, 0.45)); g.addColorStop(1, alpha(blushCol, 0));
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, 48, 0, 7); c.fill(); c.restore();
  }

  // Eyes
  const def = face.eyes.find((e) => e.id === look.eyes.id) ?? face.eyes[0]!;
  const lash = face.lashes.find((l) => l.id === look.lashes.id) ?? face.lashes[0]!;
  const irisCol = wear.irises[look.eyes.col % wear.irises.length]!;
  const lashCol = look.lashes.col > 0 ? paint(look.lashes.col - 1) : INK;
  const m = st.mood;
  for (const s of [-1, 1]) {
    const closed = m === 'joy' || m === 'sleep' || m === 'kiss' || (m === 'wink' && s === 1);
    const open = Math.max(0, (1 - st.blink) * (1 - def.lid * 0.8) * (m === 'wow' ? 1.08 : 1));
    const w = 54 * def.w;
    const h = 72 * def.h;
    c.save();
    c.translate(256 + s * 100, 284);
    c.scale(s, 1); // draw every eye as the right-hand one, so lashes point outwards
    c.rotate(def.tilt);
    // Eyeshadow
    const sh = look.shadow.id;
    const sc = paint(look.shadow.col);
    if (sh !== 'none' && sh !== 'liner') {
      const lift = sh === 'smoky' ? 34 : 25;
      if (sh === 'rainbow') {
        const g = c.createLinearGradient(-w, 0, w, 0);
        ['#ff8fb8', '#ffc56b', '#ffe97a', '#8be3b4', '#8fcfff', '#c6a0ff'].forEach((q, i) => g.addColorStop(i / 5, q));
        c.fillStyle = g; c.globalAlpha = 0.85;
      } else {
        const g = c.createLinearGradient(0, -h - lift, 0, 0);
        g.addColorStop(0, alpha(sc, sh === 'smoky' ? 0.15 : 0)); g.addColorStop(0.55, alpha(sh === 'smoky' ? sc : sc, sh === 'smoky' ? 0.85 : 0.7)); g.addColorStop(1, alpha(sc, 0.8));
        c.fillStyle = g;
      }
      c.beginPath(); c.ellipse(4, -12, w + (sh === 'smoky' ? 17 : 10), h + lift - 14, 0, Math.PI, 0); c.fill();
      c.globalAlpha = 1;
      if (sh === 'glitter') {
        c.fillStyle = '#ffffff';
        for (let i = 0; i < 13; i++) { const a = Math.PI + 0.25 + (i / 12) * (Math.PI - 0.5); const q = 1.07 + ((i * 5) % 3) * 0.1; starPath(c, 4 + Math.cos(a) * w * q, -10 + Math.sin(a) * h * q, 4 + (i % 3) * 1.6, 4, 0.35); c.fill(); }
      }
    }
    if (closed || open < 0.14) {
      const up = m === 'joy' || m === 'wink' || m === 'kiss';
      c.strokeStyle = lashCol; c.lineWidth = 11;
      c.beginPath();
      if (up) c.arc(0, 26, w * 0.92, Math.PI * 1.12, Math.PI * 1.88); else c.arc(0, -18, w * 0.98, Math.PI * 0.14, Math.PI * 0.86);
      c.stroke();
      if (lash.n || lash.wing) {
        c.lineWidth = 6;
        for (let i = 0; i < 3; i++) {
          const a = up ? Math.PI * (1.88 - i * 0.1) : Math.PI * (0.14 + i * 0.11);
          const cy = up ? 26 : -18;
          const x = Math.cos(a) * w * 0.95; const y = cy + Math.sin(a) * w * 0.95;
          c.beginPath(); c.moveTo(x, y); c.lineTo(x + 13 - i * 2, y + (up ? 3 - i * 5 : 9 + i * 2)); c.stroke();
        }
      }
    } else {
      // White of the eye
      const eye = (k = 1): void => {
        c.beginPath();
        c.moveTo(-w * k, 6);
        c.bezierCurveTo(-w * k, -h * 1.12 * open * k, w * 0.92 * k, -h * 1.2 * open * k, w * k, -2);
        c.bezierCurveTo(w * k, h * 1.05 * k, -w * 0.9 * k, h * 1.08 * k, -w * k, 6);
        c.closePath();
      };
      c.fillStyle = '#fffdfd'; eye(); c.fill();
      c.save(); eye(); c.clip();
      const ix = st.lx * s * 11 - 3; const iy = 1 + st.ly * 9;
      const iw = w * 0.84 * (m === 'wow' ? 0.86 : 1); const ih = h * 0.86 * (m === 'wow' ? 0.86 : 1);
      const g = c.createLinearGradient(0, iy - ih, 0, iy + ih);
      g.addColorStop(0, shade(irisCol, 0.42)); g.addColorStop(0.5, irisCol); g.addColorStop(1, shade(irisCol, 1.55));
      c.fillStyle = g; c.beginPath(); c.ellipse(ix, iy, iw, ih, 0, 0, 7); c.fill();
      c.strokeStyle = shade(irisCol, 0.38); c.lineWidth = 5; c.stroke();
      c.fillStyle = '#25142f'; c.beginPath(); c.ellipse(ix, iy - 2, iw * 0.52, ih * 0.54, 0, 0, 7); c.fill();
      // Soft shade under the lid
      const g2 = c.createLinearGradient(0, -h * open, 0, -h * open + 40);
      g2.addColorStop(0, 'rgba(50,20,70,.42)'); g2.addColorStop(1, 'rgba(50,20,70,0)');
      c.fillStyle = g2; c.fillRect(-w, -h * 1.1, w * 2, h);
      // Sparkles stay on the same side in both eyes
      c.fillStyle = '#fff';
      c.beginPath(); c.ellipse(ix - s * 16, iy - ih * 0.36, 17, 20, 0, 0, 7); c.fill();
      c.beginPath(); c.arc(ix + s * 14, iy + ih * 0.34, 9, 0, 7); c.fill();
      c.globalAlpha = 0.85; starPath(c, ix + s * 15, iy - ih * 0.42, 9, 4, 0.36); c.fill(); c.globalAlpha = 1;
      c.restore();
      // Lash line
      const line = (width: number, col: string, dy = 0): void => {
        c.strokeStyle = col; c.lineWidth = width; c.beginPath(); c.moveTo(-w * 0.98, 2 + dy);
        c.bezierCurveTo(-w, -h * 1.12 * open + dy, w * 0.92, -h * 1.2 * open + dy, w + 2, -4 + dy); c.stroke();
      };
      if (sh === 'liner') line(20, sc, -5);
      line(12, lashCol);
      c.fillStyle = lashCol;
      const wing = lash.wing ?? 9;
      c.beginPath(); c.moveTo(w * 0.72, -h * 0.62 * open); c.quadraticCurveTo(w + 4, -h * 0.32, w + 6 + wing, -h * 0.42 - wing * 0.4); c.quadraticCurveTo(w + 8, -4, w - 2, 5); c.closePath(); c.fill();
      c.strokeStyle = lashCol;
      for (let i = 0; i < lash.n; i++) {
        const t = 0.99 - i * (lash.n > 5 ? 0.12 : 0.13);
        const q = 1 - t;
        const x = -w * 0.98 * q ** 3 + 3 * -w * q * q * t + 3 * w * 0.92 * q * t * t + (w + 2) * t ** 3;
        const y = 2 * q ** 3 + 3 * -h * 1.12 * open * q * q * t + 3 * -h * 1.2 * open * q * t * t - 4 * t ** 3;
        const a = -0.5 - i * 0.24;
        const L = lash.len * (1 - i * 0.05);
        c.lineWidth = 6;
        c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a) * L * 0.7, y + Math.sin(a) * L * 0.35, x + Math.cos(a) * L, y + Math.sin(a) * L); c.stroke();
        if (lash.star) { c.fillStyle = '#ffd45e'; starPath(c, x + Math.cos(a) * (L + 3), y + Math.sin(a) * (L + 3), 7); c.fill(); }
      }
      c.lineWidth = 3.5;
      for (let i = 0; i < (lash.low ?? 0); i++) { const x = w * (0.82 - i * 0.2); const y = h * (0.42 + i * 0.13); c.beginPath(); c.moveTo(x, y); c.lineTo(x + 6 - i, y + 9); c.stroke(); }
      c.strokeStyle = alpha(shadeHex(skin, 0.62), 0.55); c.lineWidth = 3.5;
      c.beginPath(); c.moveTo(-w * 0.5, h * 0.76); c.quadraticCurveTo(0, h * 0.9, w * 0.55, h * 0.7); c.stroke();
    }
    c.restore();
    // Brows
    const lift = m === 'wow' ? -14 : m === 'joy' || m === 'happy' ? -7 : m === 'cheeky' && s === 1 ? -14 : 0;
    c.save(); c.translate(256 + s * 100, 180 + lift); c.scale(s, 1);
    c.strokeStyle = BROWS[look.brows % BROWS.length]!; c.lineWidth = 9;
    c.beginPath(); c.moveTo(-27, 5); c.quadraticCurveTo(4, -13, 33, 4); c.stroke();
    c.restore();
  }

  // Nose
  c.strokeStyle = alpha(shadeHex(skin, deep ? 0.62 : 0.72), 0.9); c.lineWidth = 6;
  c.beginPath(); c.arc(256, 352, 8, Math.PI * 0.2, Math.PI * 0.8); c.stroke();
  c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(256, 346, 5, 4, 0, 0, 7); c.fill();

  drawMouth(c, look, st, paint(look.lips.col), skin);

  // Finishing touches
  const ex = look.extra.id;
  if (ex === 'freckles') {
    c.fillStyle = alpha(shadeHex(skin, 0.62), 0.75);
    for (const s of [-1, 1]) for (const [x, y, r] of [[96, 338, 4], [116, 348, 3.4], [134, 336, 4], [152, 350, 3.4], [108, 362, 3], [44, 330, 3.2], [62, 342, 3.6]] as const) { c.beginPath(); c.arc(256 + s * x, y, r, 0, 7); c.fill(); }
  } else if (ex === 'mark') { c.fillStyle = '#4a2838'; c.beginPath(); c.arc(312, 386, 5, 0, 7); c.fill(); }
  else if (ex === 'gems' || ex === 'stars' || ex === 'glitter') {
    const cols = ex === 'gems' ? ['#ffffff', '#ffb6da', '#bfe6ff'] : ['#ffd75e', '#ff8fc0', '#8fd3ff'];
    for (const s of [-1, 1]) {
      const pts = ex === 'glitter'
        ? [[120, 334, 4], [134, 344, 6], [150, 334, 4], [166, 346, 5], [142, 360, 4], [118, 354, 4], [176, 330, 4], [158, 366, 3]]
        : [[120, 344, 8], [142, 352, 6], [162, 344, 8]];
      pts.forEach(([x, y, r], i) => {
        c.fillStyle = cols[i % 3]!;
        if (ex === 'stars') starPath(c, 256 + s * x!, y!, r! * 1.8); else starPath(c, 256 + s * x!, y!, r! * 1.3, 4, ex === 'gems' ? 0.75 : 0.35);
        c.fill();
        if (ex !== 'glitter') { c.strokeStyle = 'rgba(120,60,130,.35)'; c.lineWidth = 2; c.stroke(); }
      });
    }
  }
}
const shadeHex = (hex: string, f: number): string => '#' + [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * f).toString(16).padStart(2, '0')).join('');
export const BROWS = ['#5a3a46', '#3b2c44', '#8a4b38', '#b8864a', '#c05a38', '#b06a94', '#7f6fb0'];

function drawMouth(c: CanvasRenderingContext2D, look: Look, st: FaceState, col: string, skin: string): void {
  const x = 256;
  const y = 400;
  const bare = look.lips.id === 'bare';
  const line = bare ? shadeHex(skin, 0.5) : shadeHex(col, 0.62);
  const m = st.mood;
  c.save(); c.translate(x, y); c.scale(1.3, 1.3); c.translate(-x, -y);
  c.lineWidth = 7;
  mouth(c, look, st, col, skin, x, y, bare, line, m);
  c.restore();
}
function mouth(c: CanvasRenderingContext2D, look: Look, st: FaceState, col: string, skin: string, x: number, y: number, bare: boolean, line: string, m: Mood): void {
  void skin;
  if (m === 'joy' || m === 'happy') {
    const w = m === 'joy' ? 42 : 34; const h = m === 'joy' ? 42 : 30;
    c.beginPath(); c.moveTo(x - w, y - 8); c.quadraticCurveTo(x, y + 4, x + w, y - 8); c.bezierCurveTo(x + w * 0.86, y + h * 1.0, x - w * 0.86, y + h * 1.0, x - w, y - 8); c.closePath();
    c.fillStyle = '#7c2545'; c.fill();
    c.save(); c.clip();
    c.fillStyle = '#fff'; c.beginPath(); c.ellipse(x, y - 7, w * 0.8, 13, 0, 0, 7); c.fill();
    c.fillStyle = '#ff8198'; c.beginPath(); c.ellipse(x, y + h * 0.74, w * 0.5, h * 0.34, 0, 0, 7); c.fill();
    c.restore();
    // Trace the mouth again: the tongue and teeth replaced the path.
    c.beginPath(); c.moveTo(x - w, y - 8); c.quadraticCurveTo(x, y + 4, x + w, y - 8); c.bezierCurveTo(x + w * 0.86, y + h, x - w * 0.86, y + h, x - w, y - 8); c.closePath();
    c.strokeStyle = bare ? line : col; c.lineWidth = bare ? 5 : 7; c.stroke();
    return;
  }
  if (m === 'wow' || m === 'chew') {
    const r = m === 'wow' ? 15 : 10 + Math.sin(st.blink * 9) * 2;
    c.fillStyle = '#7c2545'; c.beginPath(); c.ellipse(x, y + 4, r * 0.86, r * 1.1, 0, 0, 7); c.fill();
    c.strokeStyle = bare ? line : col; c.lineWidth = 8; c.stroke();
    return;
  }
  if (m === 'kiss') { c.fillStyle = bare ? line : col; heartPath(c, x, y, 30); c.fill(); return; }
  const w = look.lips.id === 'full' ? 31 : 27;
  if (bare) {
    c.strokeStyle = line; c.beginPath();
    if (m === 'cheeky') { c.moveTo(x - 22, y + 2); c.quadraticCurveTo(x + 10, y + 16, x + 28, y - 9); } else { c.moveTo(x - 25, y - 4); c.quadraticCurveTo(x, y + (m === 'calm' || m === 'sleep' ? 9 : 19), x + 25, y - 4); }
    c.stroke();
    return;
  }
  // Painted lips with a smile
  const up = look.lips.id === 'bow' ? 13 : look.lips.id === 'full' ? 12 : 8;
  const dn = look.lips.id === 'full' ? 27 : 21;
  c.beginPath(); c.moveTo(x - w, y - 5);
  c.quadraticCurveTo(x - w * 0.4, y - up, x - 4, y - up * 0.4 + 1); c.lineTo(x, y - up * 0.2 + 2); c.lineTo(x + 4, y - up * 0.4 + 1);
  c.quadraticCurveTo(x + w * 0.4, y - up, x + w, y - 5);
  c.bezierCurveTo(x + w * 0.62, y + dn, x - w * 0.62, y + dn, x - w, y - 5); c.closePath();
  if (look.lips.id === 'ombre') {
    const g = c.createRadialGradient(x, y + 3, 2, x, y + 3, w);
    g.addColorStop(0, shadeHex(col, 0.72)); g.addColorStop(1, shade(col, 1.45)); c.fillStyle = g;
  } else c.fillStyle = col;
  c.fill();
  c.strokeStyle = line; c.lineWidth = 4.5;
  c.beginPath(); c.moveTo(x - w - 3, y - 6); c.quadraticCurveTo(x, y + 13, x + w + 3, y - 6); c.stroke();
  c.fillStyle = 'rgba(255,255,255,.75)';
  c.beginPath(); c.ellipse(x - 7, y + 10, look.lips.id === 'gloss' ? 9 : 5, 3, 0.1, 0, 7); c.fill();
}
