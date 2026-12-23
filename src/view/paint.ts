import { palettes, type Look } from '../game/look';

/**
 * Paints the face: eyes, brows, mouth and makeup. Everything is measured in the head's own units
 * (y points up), so the picture lands exactly on the sculpted face.
 */
export const FACE = { x: -0.2, y: 0.15, span: 0.4 };
type C = CanvasRenderingContext2D;
type P = [number, number];
const TAU = Math.PI * 2;
const pow = Math.pow;

export function mix(a: string, b: string, t: number): string {
  const f = (h: string, i: number): number => parseInt(h.slice(i, i + 2), 16);
  return '#' + [1, 3, 5].map((i) => Math.round(f(a, i) + (f(b, i) - f(a, i)) * t).toString(16).padStart(2, '0')).join('');
}
const rgba = (h: string, a: number): string => h + Math.round(Math.max(0, Math.min(1, a)) * 255).toString(16).padStart(2, '0');

interface Eye { w: number; t: number; b: number; pt?: number; pb?: number; tilt?: number; cat?: number; crease?: number; tall?: number }
const EYES: Eye[] = [
  { w: 0.0512, t: 0.0447, b: 0.0382, pt: 0.9, pb: 1.15, tilt: 0.05 },
  { w: 0.0539, t: 0.0493, b: 0.0410, pt: 0.85, pb: 1.1, tilt: 0.04 },
  { w: 0.0550, t: 0.0394, b: 0.0325, pt: 1.0, pb: 1.3, tilt: 0.11 },
  { w: 0.0561, t: 0.0377, b: 0.0313, pt: 1.0, pb: 1.35, tilt: 0.19, cat: 0.006 },
  { w: 0.0534, t: 0.0284, b: 0.0388, pt: 0.75, pb: 1.1, tilt: 0.02 },
  { w: 0.0528, t: 0.0418, b: 0.0370, pt: 0.9, pb: 1.15, tilt: -0.11 },
  { w: 0.0484, t: 0.0557, b: 0.0467, pt: 0.82, pb: 1.05, tilt: 0.05, tall: 1.22 },
  { w: 0.0561, t: 0.0307, b: 0.0279, pt: 0.95, pb: 1.25, tilt: 0.09 },
  { w: 0.0534, t: 0.0429, b: 0.0217, pt: 0.9, pb: 0.9, tilt: 0.04 },
];
interface Mouth { w: number; sag: number; open: number; teeth?: number; tongue?: number; skew?: number; full?: number; out?: boolean; kitty?: boolean; clench?: boolean }
const MOUTHS: Mouth[] = [
  { w: 0.05, sag: 0.011, open: 0.017, teeth: 0.01, tongue: 1 },
  { w: 0.044, sag: 0.0125, open: 0 },
  { w: 0.053, sag: 0.0125, open: 0.0165, teeth: 0.03, clench: true },
  { w: 0.042, sag: 0.008, open: 0, skew: 0.012 },
  { w: 0.027, sag: 0.0035, open: 0, full: 2.1 },
  { w: 0.047, sag: 0.005, open: 0.034, teeth: 0.009, tongue: 1.5 },
  { w: 0.046, sag: 0.011, open: 0.014, teeth: 0.007, out: true },
  { w: 0.034, sag: 0.006, open: 0, kitty: true, full: 0.5 },
];
interface Brow { arch: number; tilt: number; th: number; len: number; peak?: number; slit?: boolean; hairs?: boolean }
const BROWS: Brow[] = [
  { arch: 0.013, tilt: -0.006, th: 0.0078, len: 0.074 },
  { arch: 0.004, tilt: 0.0, th: 0.0082, len: 0.074 },
  { arch: 0.016, tilt: -0.003, th: 0.0066, len: 0.078, peak: 0.66 },
  { arch: 0.022, tilt: -0.004, th: 0.0072, len: 0.066 },
  { arch: 0.012, tilt: -0.002, th: 0.0125, len: 0.078 },
  { arch: 0.016, tilt: -0.004, th: 0.0038, len: 0.074 },
  { arch: 0.013, tilt: -0.003, th: 0.0085, len: 0.076, slit: true },
  { arch: 0.012, tilt: -0.002, th: 0.0102, len: 0.076, hairs: true },
];

function poly(c: C, p: P[]): void { c.beginPath(); p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); }
const heart = (c: C, x: number, y: number, r: number): void => { c.beginPath(); c.moveTo(x, y - r); c.bezierCurveTo(x - r * 1.9, y + r * 0.2, x - r * 0.9, y + r * 1.4, x, y + r * 0.45); c.bezierCurveTo(x + r * 0.9, y + r * 1.4, x + r * 1.9, y + r * 0.2, x, y - r); c.closePath(); };
const star = (c: C, x: number, y: number, r: number, k = 5, inner = 0.48): void => poly(c, Array.from({ length: k * 2 }, (_, i): P => { const a = i / k * Math.PI + Math.PI / 2; const q = i % 2 ? r * inner : r; return [x + Math.cos(a) * q, y + Math.sin(a) * q]; }));
const disc = (c: C, x: number, y: number, rx: number, ry = rx): void => { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); };

export class FacePainter {
  readonly open = document.createElement('canvas');
  readonly shut = document.createElement('canvas');
  /** Red: painted things that shine by themselves (eyes, teeth). Green: glossy. Blue: glitter. */
  readonly mask = document.createElement('canvas');
  readonly shutMask = document.createElement('canvas');
  private k: number;
  constructor(private size: number) {
    this.k = size / FACE.span;
    for (const v of [this.open, this.shut]) v.width = v.height = size;
    for (const v of [this.mask, this.shutMask]) v.width = v.height = size / 2;
  }
  paint(l: Look): void { this.face(this.open, this.mask, l, false); this.face(this.shut, this.shutMask, l, true); }

  /** Fill the current path with blurred edges. Uses shadows because phones do not all support canvas filters. */
  private soft(c: C, path: (dx: number) => void, col: string, blur: number): void {
    const off = 2;
    c.save();
    c.shadowColor = col; c.shadowBlur = blur * this.k * 2; c.shadowOffsetX = -off * this.k; c.fillStyle = '#000';
    path(off); c.fill();
    c.restore();
  }
  private face(cv: HTMLCanvasElement, mk: HTMLCanvasElement, l: Look, shut: boolean): void {
    const c = cv.getContext('2d')!; const m = mk.getContext('2d')!;
    const k = this.k;
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, this.size, this.size);
    c.setTransform(k, 0, 0, -k, -FACE.x * k, FACE.y * k);
    m.setTransform(1, 0, 0, 1, 0, 0); m.fillStyle = '#000'; m.fillRect(0, 0, mk.width, mk.height);
    m.setTransform(k / 2, 0, 0, -k / 2, -FACE.x * k / 2, FACE.y * k / 2);
    c.lineCap = m.lineCap = 'round'; c.lineJoin = 'round';
    const skin = palettes.skin[l.skin]!;
    this.cheeks(c, l, skin);
    this.freckles(c, l, skin);
    for (const s of [-1, 1]) this.eye(c, m, l, s, shut, skin);
    for (const s of [-1, 1]) this.brow(c, l, s);
    this.mouth(c, m, l, skin);
    this.sticker(c, m, l);
  }

  private cheeks(c: C, l: Look, skin: string): void {
    const col = mix(palettes.blush[l.blushCol]!, skin, 0.08);
    const ny = -0.086 + l.noseY * 0.0022;
    const glow = (x: number, y: number, rx: number, ry: number, a: number, cc = col): void => {
      c.save(); c.translate(x, y); c.scale(rx, ry);
      const g = c.createRadialGradient(0, 0, 0, 0, 0, 1); for (let i = 0; i <= 8; i++) { const t = i / 8; g.addColorStop(t, rgba(cc, a * (Math.exp(-t * t * 3.6) - Math.exp(-3.6)))); }
      c.fillStyle = g; c.beginPath(); c.arc(0, 0, 1, 0, TAU); c.fill(); c.restore();
    };
    const pale = Math.min(1, (parseInt(skin.slice(3, 5), 16) - 40) / 160);
    glow(0, ny, 0.020, 0.014, 0.06 + 0.2 * pale, mix(skin, '#e8604f', 0.55));
    const st = l.blush;
    for (const s of [-1, 1]) {
      if (st === 0) glow(s * 0.098, -0.092, 0.044, 0.024, 0.55);
      if (st === 2) { c.save(); c.translate(s * 0.118, -0.074); c.rotate(s * 0.45); glow(0, 0, 0.066, 0.034, 0.8); c.restore(); }
      if (st === 3) glow(s * 0.085, -0.084, 0.085, 0.036, 0.62);
      if (st === 4) this.soft(c, (d) => heart(c, s * 0.108 + d, -0.093, 0.019), rgba(col, 0.85), 0.0022);
      if (st === 5) this.soft(c, (d) => disc(c, s * 0.108 + d, -0.094, 0.0225), rgba(col, 0.75), 0.0035);
    }
    if (st === 3) glow(0, -0.078, 0.07, 0.03, 0.5);
  }
  private freckles(c: C, l: Look, skin: string): void {
    const col = mix(skin, '#6b2a14', 0.5);
    const n = [0, 9, 20, 34][l.freckles]!;
    let q = 48271; const r = (): number => { q = (q * 16807) % 2147483647; return q / 2147483647; };
    for (const s of [-1, 1]) for (let i = 0; i < n; i++) {
      const wide = l.freckles === 3;
      const x = s * (0.018 + r() * (wide ? 0.13 : 0.095)); const y = -0.079 - Math.abs(x) * 0.06 + (r() - 0.5) * (wide ? 0.075 : 0.036);
      c.fillStyle = rgba(col, 0.38 + r() * 0.3); disc(c, x, y, 0.0012 + r() * 0.0014); c.fill();
    }
    const at = [null, [0.047, -0.112], [-0.088, -0.101], [0.094, -0.074]][l.mark];
    if (at) { c.fillStyle = mix(skin, '#2a100c', 0.8); disc(c, at[0]!, at[1]!, 0.0027); c.fill(); }
  }

  private eye(c: C, m: C, l: Look, s: number, shut: boolean, skin: string): void {
    const e = EYES[l.eye]!;
    const z = 1 + l.eyeSize * 0.036;
    const w = e.w * z; const tilt = (e.tilt ?? 0) + l.eyeTilt * 0.027;
    const top = (a: number, grow = 0): P => { const x = Math.cos(a); const v = Math.max(0, Math.sin(a)); return [(w + grow) * x, (e.t * z + grow) * pow(v, e.pt ?? 1) + tilt * w * x + (e.cat ?? 0) * pow(Math.max(0, x), 3)]; };
    const bot = (a: number, grow = 0): P => { const x = Math.cos(a); const v = Math.max(0, Math.sin(a)); return [(w + grow) * x, -(e.b * z + grow) * pow(v, e.pb ?? 1) + tilt * w * x + (e.cat ?? 0) * pow(Math.max(0, x), 3)]; };
    const ring = (g = 0): P[] => [...Array.from({ length: 41 }, (_, i) => top(Math.PI * (1 - i / 40), g)), ...Array.from({ length: 41 }, (_, i) => bot(Math.PI * i / 40, g))];
    const shift = (p: P[], d: number): P[] => p.map(([x, y]) => [x + d * s, y]);
    const line = '#2a1620';
    c.save(); m.save();
    for (const q of [c, m]) { q.translate(s * (0.0785 + l.eyeGap * 0.0021), -0.038 + l.eyeY * 0.0026); q.scale(s, 1); }

    // makeup on the lid, then a natural warm shade so the eye sits in the face
    const sc = palettes.shadow[l.shadowCol]!;
    const lid = (h: number, wing: number): P[] => [...Array.from({ length: 31 }, (_, i): P => { const a = Math.PI * (1 - i / 30); const [x, y] = top(a); return [x * 1.05 + wing * pow(i / 30, 4), y + h * pow(Math.sin(a), 0.7) + wing * 0.55 * pow(i / 30, 4)]; }), ...Array.from({ length: 31 }, (_, i) => top(Math.PI * i / 30))];
    if (l.shadow === 1 && !shut) this.soft(c, (d) => poly(c, shift(lid(0.013, 0.004), d)), rgba(sc, 0.72), 0.005);
    if (l.shadow === 2 && !shut) this.soft(c, (d) => poly(c, shift(lid(0.022, 0.008), d)), rgba(sc, 0.9), 0.0045);
    if (l.shadow === 3 && !shut) this.soft(c, (d) => poly(c, shift(lid(0.012, 0.026), d)), rgba(sc, 0.95), 0.0022);
    if (l.shadow === 4 && !shut) {
      this.soft(c, (d) => poly(c, shift(lid(0.018, 0.008), d)), rgba(sc, 0.7), 0.004);
      for (let i = 0; i < 46; i++) { const a = 0.12 + (i * 0.618 % 1) * 2.9; const [x, y] = top(a); const h = ((i * 0.377) % 1) * 0.018 * Math.sin(a) + 0.003; c.fillStyle = i % 3 ? '#fffdf5' : mix(sc, '#ffffff', 0.5); star(c, x, y + h, 0.0009 + (i % 4) * 0.00045, 4, 0.35); c.fill(); m.fillStyle = '#00a0ff'; disc(m, x, y + h, 0.0016); m.fill(); }
    }
    if (!shut) this.soft(c, (d) => poly(c, shift([...Array.from({ length: 31 }, (_, i) => top(Math.PI * (1 - i / 30), 0.006)), ...Array.from({ length: 31 }, (_, i) => top(Math.PI * i / 30))], d)), rgba(mix(skin, '#a03c34', 0.45), 0.55), 0.0035);
    if (!shut) { c.strokeStyle = rgba(mix(skin, '#6b2620', 0.55), 0.7); c.lineWidth = 0.0014; c.beginPath(); for (let i = 3; i <= 27; i++) { const [x, y] = top(Math.PI * (1 - i / 30)); c.lineTo(x, y + 0.0085 * Math.sin(Math.PI * i / 30) + 0.0065); } c.stroke(); }

    const lash = (from: P, dir: P, len: number, th: number, up: number): void => {
      const d = Math.hypot(...dir); const u: P = [dir[0] / d, dir[1] / d]; const nx = -u[1]; const ny = u[0];
      const tip: P = [from[0] + u[0] * len, from[1] + u[1] * len + up * len * 0.5]; const mid: P = [from[0] + u[0] * len * 0.55, from[1] + u[1] * len * 0.5];
      c.beginPath(); c.moveTo(from[0] + nx * th, from[1] + ny * th); c.quadraticCurveTo(mid[0] + nx * th * 0.7, mid[1] + ny * th * 0.7, tip[0], tip[1]); c.quadraticCurveTo(mid[0] - nx * th * 0.7, mid[1] - ny * th * 0.7, from[0] - nx * th, from[1] - ny * th); c.closePath(); c.fillStyle = line; c.fill();
    };
    if (shut) {
      this.soft(c, (d) => poly(c, shift([...lid(0.004, l.shadow > 1 ? 0.006 : 0), ...Array.from({ length: 21 }, (_, i): P => { const x = 1 - i / 10; return [w * x, 0.011 * (1 - x * x) - 0.009 + tilt * w * x * 0.6]; })].filter((_, i) => i < 31 || i > 61), d)), l.shadow ? rgba(sc, 0.62) : rgba(mix(skin, '#c8604f', 0.4), 0.34), 0.005);
      // closed eyes smile
      const arc = (i: number): P => { const x = -1 + 2 * i / 30; return [w * x, 0.011 * (1 - x * x) - 0.009 + tilt * w * x * 0.6]; };
      c.strokeStyle = line; c.lineWidth = 0.0040; c.beginPath(); for (let i = 0; i <= 30; i++) c.lineTo(...arc(i)); c.stroke();
      if (l.lash) for (const i of [22, 26, 30]) { const p = arc(i); lash(p, [0.7 + (i - 22) * 0.05, -0.5], 0.0105, 0.0016, 0.6); }
      c.restore(); m.restore();
      return;
    }
    // the eye
    c.save();
    poly(c, ring()); c.clip();
    let g = c.createLinearGradient(0, e.t * z, 0, -e.b * z); g.addColorStop(0, '#b9adb3'); g.addColorStop(0.4, '#ece6e5'); g.addColorStop(1, '#f3efed'); c.fillStyle = g; c.fillRect(-0.1, -0.1, 0.2, 0.2);
    const col = palettes.eye[s < 0 || l.eyeCol2 < 0 ? l.eyeCol : l.eyeCol2]!;
    const R = 0.0408 * z * (1 + l.iris * 0.035); const ty = e.tall ?? 1.12; const ix = -0.0028; const iy = 0.0005 + tilt * w * -0.05;
    c.translate(ix, iy); c.scale(1, ty);
    g = c.createRadialGradient(0, 0, R * 0.88, 0, 0, R * 1.03); g.addColorStop(0, mix(col, '#1c0c0a', 0.78)); g.addColorStop(0.65, mix(col, '#1c0c0a', 0.78)); g.addColorStop(1, rgba(mix(col, '#1c0c0a', 0.78), 0)); c.fillStyle = g; disc(c, 0, 0, R * 1.03); c.fill();
    g = c.createLinearGradient(0, R, 0, -R); g.addColorStop(0, mix(col, '#1a0a1c', 0.72)); g.addColorStop(0.42, mix(col, '#1a0a1c', 0.22)); g.addColorStop(0.7, col); g.addColorStop(1, mix(col, '#ffffff', 0.55)); c.fillStyle = g; disc(c, 0, 0, R * 0.88); c.fill();
    for (let i = 0; i < 36; i++) { const a = i / 36 * TAU; const q = 0.5 + 0.5 * Math.sin(i * 12.9); c.strokeStyle = i % 2 ? `rgba(255,245,205,${0.07 + 0.16 * q})` : `rgba(30,10,12,${0.05 + 0.1 * q})`; c.lineWidth = R * 0.022; c.beginPath(); c.moveTo(Math.cos(a) * R * 0.58, Math.sin(a) * R * 0.58); c.lineTo(Math.cos(a) * R * 0.82, Math.sin(a) * R * 0.82); c.stroke(); }
    g = c.createRadialGradient(0, 0, R * 0.36, 0, 0, R * 0.50); g.addColorStop(0, '#1c0d0c'); g.addColorStop(1, '#1c0d0c00'); c.fillStyle = g; disc(c, 0, 0, R * 0.50); c.fill();
    // a soft glow low in the eye, as in a drawing
    g = c.createRadialGradient(0, -R * 0.55, 0, 0, -R * 0.55, R * 0.5); g.addColorStop(0, rgba(mix(col, '#ffffff', 0.7), 0.75)); g.addColorStop(1, rgba(mix(col, '#ffffff', 0.7), 0)); c.fillStyle = g; disc(c, 0, -R * 0.5, R * 0.5, R * 0.34); c.fill();
    c.scale(s, 1); // sparkles fall on the same side in both eyes
    c.fillStyle = '#ffffff';
    if (l.spark === 0) { disc(c, -R * 0.36, R * 0.42, R * 0.25, R * 0.29); c.fill(); c.globalAlpha = 0.85; disc(c, R * 0.4, -R * 0.34, R * 0.11); c.fill(); }
    if (l.spark === 1) { disc(c, -R * 0.32, R * 0.36, R * 0.27, R * 0.31); c.fill(); disc(c, R * 0.36, -R * 0.36, R * 0.13); c.fill(); disc(c, R * 0.1, -R * 0.6, R * 0.06); c.fill(); c.globalAlpha = 0.45; c.beginPath(); c.arc(0, 0, R * 0.7, Math.PI * 1.2, Math.PI * 1.75); c.lineWidth = R * 0.09; c.strokeStyle = '#fff'; c.stroke(); }
    if (l.spark === 2) { heart(c, -R * 0.3, R * 0.34, R * 0.24); c.fill(); heart(c, R * 0.38, -R * 0.36, R * 0.11); c.fill(); }
    if (l.spark === 3) { star(c, -R * 0.3, R * 0.36, R * 0.34, 4, 0.3); c.fill(); star(c, R * 0.38, -R * 0.34, R * 0.18, 4, 0.3); c.fill(); }
    c.restore();
    // shadow the upper lid throws on the eye
    c.save(); poly(c, ring()); c.clip();
    this.soft(c, (d) => poly(c, shift([...Array.from({ length: 31 }, (_, i) => top(Math.PI * (1 - i / 30), 0.004)), ...Array.from({ length: 31 }, (_, i): P => { const [x, y] = top(Math.PI * i / 30); return [x, y - 0.0035]; })], d)), 'rgba(50,20,30,.5)', 0.0022);
    c.restore();
    c.save(); poly(c, ring()); c.clip(); c.strokeStyle = 'rgba(176,160,164,.75)'; c.lineWidth = 0.0036; poly(c, ring()); c.stroke(); c.restore();
    m.fillStyle = '#ff0000'; poly(m, ring()); m.fill();

    // lower rim, lash line, liner, lashes
    c.strokeStyle = rgba(mix(skin, '#6b2620', 0.62), 0.62); c.lineWidth = 0.0013; c.beginPath(); for (let i = 1; i <= 19; i++) c.lineTo(...bot(Math.PI * i / 30)); c.stroke();
    const th = [0.0066, 0.0082, 0.0082, 0.0105][l.liner]!; const wing = [0.0085, 0.0095, 0.021, 0.030][l.liner]!;
    const up: P[] = []; const down: P[] = [];
    for (let i = 0; i <= 36; i++) { const t = i / 36; const a = Math.PI * (0.985 - 0.985 * t); const [x, y] = top(a); const n: P = [Math.cos(a), Math.sin(a) + 0.15]; const q = 0.0007 + th * pow(Math.sin(Math.min(1, t * 0.9 + 0.04) * Math.PI), 0.7) * (0.55 + 0.6 * t); up.push([x + n[0] * q, y + n[1] * q]); down.unshift([x - n[0] * 0.0007, y - n[1] * 0.0007]); }
    const end = top(0); c.fillStyle = line; poly(c, [...up, [end[0] + wing * 0.86, end[1] + wing * (0.55 + tilt)], ...down]); c.fill();
    const sets: [number, number][][] = [[], [[0.05, 0.0125], [0.13, 0.0145], [0.22, 0.012]], [[0.02, 0.013], [0.1, 0.0155], [0.18, 0.0155], [0.27, 0.0135], [0.37, 0.0115], [0.48, 0.0095]], [[0.02, 0.0135], [0.1, 0.016], [0.19, 0.016], [0.29, 0.0145], [0.4, 0.013], [0.52, 0.0115], [0.65, 0.01]], [[0.0, 0.017], [0.07, 0.02], [0.14, 0.021], [0.22, 0.0195], [0.31, 0.017], [0.42, 0.0145], [0.54, 0.012]], [[0.03, 0.017], [0.055, 0.013], [0.15, 0.018], [0.175, 0.013], [0.28, 0.0155], [0.3, 0.011], [0.43, 0.0125]]];
    for (const [t, len] of sets[l.lash]!) { const a = Math.PI * t; const p = top(a, 0.001); lash(p, [Math.cos(a) * 1.05 + 0.12, Math.sin(a) + 0.22], (len * 1.25 + 0.0055) * (0.6 + 0.4 * z), l.lash >= 3 ? 0.0025 : 0.0022, 0.5); }
    if (l.lash === 3 || l.lash === 4) for (const t of [0.08, 0.17, 0.27, 0.38]) { const a = Math.PI * t; lash(bot(a), [Math.cos(a) + 0.1, -Math.sin(a) - 0.2], 0.0095, 0.0015, -0.2); }
    c.restore(); m.restore();
  }

  private brow(c: C, l: Look, s: number): void {
    const b = BROWS[l.brow]!;
    const hair = palettes.hair[l.browCol < 0 ? l.hairCol : l.browCol]!;
    const col = l.browCol < 0 ? mix(hair, '#2a1614', 0.55) : mix(hair, '#2a1614', 0.12);
    const th = b.th * 0.62 * (1 + l.browSize * 0.1); const tilt = l.browTilt * 0.0017;
    const x0 = 0.042 + l.eyeGap * 0.0012; const y0 = 0.045 + l.browY * 0.0028 + l.eyeY * 0.0014; const peak = b.peak ?? 0.55;
    const mid = (u: number): P => { const k = u < peak ? Math.sin(u / peak * Math.PI / 2) : Math.cos((u - peak) / (1 - peak) * Math.PI / 2 * 0.95); return [x0 + b.len * u, y0 + b.arch * k + b.tilt * u - tilt * (0.5 - u) * 3 - (0.5 - u) * 0.002]; };
    const wide = (u: number): number => th * 0.86 * Math.min(1, Math.sqrt(u * 11 + 0.12)) * (1 - 0.93 * pow(u, 2.1));
    c.save(); c.scale(s, 1);
    if (b.hairs) {
      c.strokeStyle = col; c.lineWidth = 0.0019;
      for (let i = 0; i < 46; i++) { const u = i / 45; const [x, y] = mid(u); const h = wide(u) * 1.15; const lean = 0.15 + u * 1.3; const o = ((i * 0.618) % 1 - 0.5) * h; c.beginPath(); c.moveTo(x - 0.002, y - h + o * 0.4); c.quadraticCurveTo(x, y, x + Math.sin(lean) * h * 1.7, y + Math.cos(lean) * h * 1.35 + o * 0.5); c.stroke(); }
    }
    const pts = Array.from({ length: 31 }, (_, i) => i / 30); const w = b.hairs ? 0.6 : 1;
    const shape: P[] = [...pts.map((u): P => { const [x, y] = mid(u); return [x, y + wide(u) * w]; }), ...pts.slice().reverse().map((u): P => { const [x, y] = mid(u); return [x, y - wide(u) * w]; })];
    this.soft(c, (d) => poly(c, shape.map(([x, y]) => [x + d * s, y])), rgba(col, 0.6), 0.001);
    c.fillStyle = col; poly(c, shape);
    if (b.slit) { c.save(); c.beginPath(); c.rect(-0.3, -0.3, x0 + b.len * 0.66 + 0.3, 0.6); c.rect(x0 + b.len * 0.71, -0.3, 0.3, 0.6); c.clip(); poly(c, shape); c.fill(); c.restore(); } else c.fill();
    c.restore();
  }

  private mouth(c: C, m: C, l: Look, skin: string): void {
    const d = MOUTHS[l.mouth]!;
    const w = d.w * 0.68 * (1 + l.mouthSize * 0.045); const full = Math.max(0.25, (d.full ?? 1) * (1 + l.lips * 0.15));
    const xs = Array.from({ length: 61 }, (_, i) => -w + 2 * w * i / 60);
    const kk = (x: number): number => Math.max(0, 1 - pow(Math.abs(x) / w, 2));
    const top = (x: number): number => (d.kitty ? -0.0085 * Math.abs(Math.sin(x / w * Math.PI)) : -d.sag * 0.72 * kk(x)) + (d.skew ?? 0) * (x / w) * 0.5 + (d.skew ? 0.003 * pow(Math.max(0, x / w), 2) : 0);
    const bot = (x: number): number => top(x) - d.open * 0.82 * pow(kk(x), d.open > 0.025 ? 0.6 : 0.85);
    const upT = (x: number): number => 0.8 * (0.0044 * pow(kk(x), 0.7) + 0.0016 * Math.exp(-pow((Math.abs(x) - 0.0085) / 0.0065, 2)) - 0.0012 * Math.exp(-pow(x / 0.004, 2))) * full;
    const loT = (x: number): number => 0.0062 * pow(kk(x), 0.6) * full;
    const pick = palettes.lip[l.lipCol]!;
    const nat = mix(skin, '#c8323c', d.full && d.full > 1 ? 0.5 : 0.42); const fin = l.lipFin;
    const col = fin === 0 ? nat : fin === 1 ? mix(nat, pick, 0.6) : pick; const al = [0.72, 0.82, 0.96, 0.92][fin]!;
    c.save(); m.save();
    for (const q of [c, m]) q.translate(0, -0.125 + l.mouthY * 0.0024);
    const upper: P[] = [...xs.map((x): P => [x, top(x) + upT(x)]), ...xs.slice().reverse().map((x): P => [x, top(x) - 0.0004])];
    const lower: P[] = [...xs.map((x): P => [x, bot(x) + 0.0004]), ...xs.slice().reverse().map((x): P => [x, bot(x) - loT(x)])];
    const edge = fin >= 2 ? 0.0004 : 0.0011;
    if (!d.kitty || fin > 0) {
      this.soft(c, (o) => poly(c, upper.map(([x, y]) => [x + o, y])), rgba(mix(col, '#7a1a2a', 0.1), al * (fin === 0 ? 0.85 : 1)), edge);
      this.soft(c, (o) => poly(c, lower.map(([x, y]) => [x + o, y])), rgba(col, al), edge);
      if (fin >= 2) { c.globalAlpha = al; c.fillStyle = mix(col, '#7a1a2a', 0.1); poly(c, upper); c.fill(); c.fillStyle = col; poly(c, lower); c.fill(); c.globalAlpha = 1; }
      m.fillStyle = `rgb(0,${[40, 60, 12, 230][fin]},0)`; poly(m, upper); m.fill(); poly(m, lower); m.fill();
      const sh = fin === 3 ? 0.85 : fin === 2 ? 0.12 : 0.3; const by = bot(0) - loT(0) * 0.42;
      this.soft(c, (o) => disc(c, o, by, w * 0.3, loT(0) * 0.12), rgba('#ffffff', sh), 0.0009);
      if (fin === 3) this.soft(c, (o) => { disc(c, o - 0.008, top(0.008) + upT(0.008) * 0.55, 0.0035, 0.0008); }, 'rgba(255,255,255,.8)', 0.0005);
    }
    if (d.open > 0) {
      const hole: P[] = [...xs.map((x): P => [x, top(x)]), ...xs.slice().reverse().map((x): P => [x, bot(x)])];
      m.fillStyle = '#900000'; poly(m, hole); m.fill();
      c.save(); poly(c, hole); c.clip();
      c.fillStyle = '#64202c'; c.fillRect(-0.1, -0.1, 0.2, 0.2);
      if (d.tongue) this.soft(c, (o) => disc(c, o, bot(0) - 0.001, w * 0.52, 0.0075 * d.tongue!), '#e2707a', 0.0007);
      const tb = (x: number): number => (d.clench ? bot(x) + 0.0008 : top(x) - (d.teeth ?? 0) * pow(kk(x), 0.55));
      const teeth: P[] = [...xs.map((x): P => [x, top(x) + 0.001]), ...xs.slice().reverse().map((x): P => [x, tb(x)])];
      c.fillStyle = '#fbf6f0'; poly(c, teeth); c.fill();
      c.save(); poly(c, teeth); c.clip();
      if (d.clench) { c.strokeStyle = 'rgba(150,110,110,.55)'; c.lineWidth = 0.0009; c.beginPath(); xs.forEach((x) => c.lineTo(x, (top(x) + bot(x)) / 2)); c.stroke(); }
      if (l.teeth === 1) { c.fillStyle = '#64202c'; c.fillRect(-0.0015, -0.1, 0.003, 0.2); }
      if (l.teeth === 2) {
        const y = (x: number): number => top(x) - (d.clench ? d.open * 0.27 : (d.teeth ?? 0) * 0.52) * pow(kk(x), 0.6);
        c.strokeStyle = '#9aa0b4'; c.lineWidth = 0.0008; c.beginPath(); xs.forEach((x) => c.lineTo(x, y(x))); c.stroke();
        for (let i = -4; i <= 4; i++) { const x = i * 0.0088; if (Math.abs(x) > w * 0.86) continue; c.fillStyle = '#aab0c4'; c.fillRect(x - 0.0017, y(x) - 0.0017, 0.0034, 0.0034); c.fillStyle = ['#ff8fb8', '#8fd3ff', '#c9a4f5'][(i + 6) % 3]!; c.fillRect(x - 0.0009, y(x) - 0.0009, 0.0018, 0.0018); }
      }
      c.restore();
      this.soft(c, (o) => poly(c, [...xs.map((x): P => [x + o, top(x) + 0.003]), ...xs.slice().reverse().map((x): P => [x + o, top(x) - 0.0012])]), 'rgba(80,20,30,.5)', 0.0011);
      c.restore();
    } else if (l.teeth === 2 || l.teeth === 1) { /* hidden behind closed lips */ }
    const ink = mix(skin, '#4a0e14', 0.74);
    c.strokeStyle = rgba(ink, d.open > 0 ? 0.75 : 0.95); c.lineWidth = d.open > 0 ? 0.0014 : (d.full ?? 1) > 1 ? 0.0015 : 0.0024; c.beginPath(); xs.forEach((x) => c.lineTo(x, top(x))); c.stroke();
    if (d.out) { const y = bot(0) + 0.004; c.fillStyle = '#ee7f8c'; c.beginPath(); c.moveTo(-0.0115, y); c.bezierCurveTo(-0.014, y - 0.027, 0.014, y - 0.027, 0.0115, y); c.closePath(); c.fill(); c.strokeStyle = 'rgba(150,40,60,.55)'; c.lineWidth = 0.0012; c.stroke(); c.beginPath(); c.moveTo(0, y - 0.002); c.lineTo(0, y - 0.0125); c.stroke(); m.fillStyle = '#400000'; disc(m, 0, y - 0.01, 0.0105); m.fill(); }
    for (const s of [-1, 1]) this.soft(c, (o) => disc(c, s * w + o, top(s * w), 0.0021, 0.0026), rgba(ink, 0.62), 0.0011);
    c.restore(); m.restore();
  }

  private sticker(c: C, m: C, l: Look): void {
    const gem = (x: number, y: number, r: number, col: string): void => { c.fillStyle = col; disc(c, x, y, r); c.fill(); c.fillStyle = '#ffffffcc'; disc(c, x - r * 0.3, y + r * 0.3, r * 0.36); c.fill(); m.fillStyle = '#60ff80'; disc(m, x, y, r); m.fill(); };
    const y0 = -0.094 + l.eyeY * 0.0026;
    for (const s of [-1, 1]) {
      if (l.sticker === 1) { c.fillStyle = '#ff5f93'; heart(c, s * 0.098, y0 - 0.006, 0.0075); c.fill(); c.fillStyle = '#ff9dc0'; heart(c, s * 0.121, y0 + 0.002, 0.005); c.fill(); }
      if (l.sticker === 2) { c.fillStyle = '#ffc93c'; star(c, s * 0.098, y0 - 0.005, 0.0105); c.fill(); c.fillStyle = '#ffe08a'; star(c, s * 0.12, y0 + 0.004, 0.0065); c.fill(); }
      if (l.sticker === 3) for (let i = 0; i < 4; i++) gem(s * (0.066 + i * 0.0165), y0 + 0.001 + i * i * 0.0011, 0.0034 - i * 0.0003, ['#ff9dcb', '#a7dcff', '#d6b8ff', '#fff0a8'][i]!);
      if (l.sticker === 5 && s > 0) ['#ff7a8a', '#ffb45e', '#ffe36e', '#8fdc8f', '#7fc4ff', '#b79cf5'].forEach((q, i) => { c.strokeStyle = q; c.lineWidth = 0.0031; c.beginPath(); c.arc(0.108, y0 - 0.02, 0.024 - i * 0.003, 0.15, Math.PI - 0.15); c.stroke(); });
      if (l.sticker === 6) for (const [x, y, r, q] of [[0.1, -0.007, 0.0052, '#ffffff'], [0.124, 0.003, 0.0038, '#ffb3d1']] as const) { c.fillStyle = q; for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + 0.3; disc(c, s * x + Math.cos(a) * r, y0 + y + Math.sin(a) * r, r * 0.68); c.fill(); } c.fillStyle = '#ffc93c'; disc(c, s * x, y0 + y, r * 0.55); c.fill(); }
    }
    if (l.sticker === 4) {
      c.save(); c.translate(0, -0.068 + l.noseY * 0.0022); c.rotate(0.12);
      c.fillStyle = '#ffd0b0'; c.strokeStyle = '#d99a78'; c.lineWidth = 0.001; c.beginPath(); c.roundRect(-0.026, -0.0075, 0.052, 0.015, 0.0072); c.fill(); c.stroke(); c.fillStyle = '#ffb48f'; c.fillRect(-0.008, -0.0072, 0.016, 0.0144); c.fillStyle = '#ff6f9f'; heart(c, 0, -0.0002, 0.0044); c.fill();
      c.restore();
    }
  }
}
