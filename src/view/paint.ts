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
  { w: 0.0402, t: 0.0302, b: 0.0272, pt: 0.9, pb: 0.95, tilt: 0.06 },
  { w: 0.0467, t: 0.0345, b: 0.0325, tilt: 0.04 },
  { w: 0.0488, t: 0.0337, b: 0.0265, pt: 1.12, pb: 1.25, tilt: 0.12 },
  { w: 0.0499, t: 0.0326, b: 0.0255, pt: 1.1, pb: 1.25, tilt: 0.2, cat: 0.006 },
  { w: 0.0473, t: 0.0230, b: 0.0335, pt: 0.75, tilt: 0.02, crease: 1 },
  { w: 0.0462, t: 0.0358, b: 0.0325, tilt: -0.12 },
  { w: 0.0425, t: 0.0395, b: 0.0345, pt: 0.85, tilt: 0.05, tall: 1.18 },
  { w: 0.0499, t: 0.0251, b: 0.0225, pt: 1.05, pb: 1.15, tilt: 0.09 },
  { w: 0.0473, t: 0.0369, b: 0.0175, pb: 0.9, tilt: 0.04, crease: 0.5 },
];
interface Mouth { w: number; sag: number; open: number; teeth?: number; tongue?: number; skew?: number; full?: number; out?: boolean; flat?: number; reach?: number; low?: number; kitty?: boolean; clench?: boolean }
const MOUTHS: Mouth[] = [
  { w: 0.0465, sag: 0.0098, open: 0.0142, teeth: 0.0082, tongue: 0.6, flat: 2.5, reach: 0.78, low: 1.15 },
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
  { arch: 0.0125, tilt: -0.013, th: 0.0078, len: 0.086 },
  { arch: 0.004, tilt: 0.0, th: 0.0082, len: 0.074 },
  { arch: 0.016, tilt: -0.003, th: 0.0066, len: 0.078, peak: 0.66 },
  { arch: 0.022, tilt: -0.004, th: 0.0072, len: 0.066 },
  { arch: 0.012, tilt: -0.002, th: 0.0125, len: 0.078 },
  { arch: 0.016, tilt: -0.004, th: 0.0038, len: 0.074 },
  { arch: 0.013, tilt: -0.003, th: 0.0085, len: 0.076, slit: true },
  { arch: 0.012, tilt: -0.002, th: 0.0102, len: 0.076, hairs: true },
  { arch: 0.0135, tilt: -0.004, th: 0.0108, len: 0.082, hairs: true, peak: 0.62 },
  { arch: 0.0175, tilt: 0.004, th: 0.0078, len: 0.084, hairs: true, peak: 0.72 },
  { arch: 0.0065, tilt: -0.010, th: 0.0066, len: 0.08 },
  { arch: 0.0105, tilt: -0.004, th: 0.0104, len: 0.062 },
];

function poly(c: C, p: P[]): void { c.beginPath(); p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); }
const heart = (c: C, x: number, y: number, r: number): void => { c.beginPath(); c.moveTo(x, y - r); c.bezierCurveTo(x - r * 1.9, y + r * 0.2, x - r * 0.9, y + r * 1.4, x, y + r * 0.45); c.bezierCurveTo(x + r * 0.9, y + r * 1.4, x + r * 1.9, y + r * 0.2, x, y - r); c.closePath(); };
const star = (c: C, x: number, y: number, r: number, k = 5, inner = 0.48): void => poly(c, Array.from({ length: k * 2 }, (_, i): P => { const a = i / k * Math.PI + Math.PI / 2; const q = i % 2 ? r * inner : r; return [x + Math.cos(a) * q, y + Math.sin(a) * q]; }));
const disc = (c: C, x: number, y: number, rx: number, ry = rx): void => { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); };

/** Colour and strength of a beard, for the cheeks the painted picture does not reach. */
const beardCol = (l: Look): string => { const hair = palettes.hair[l.browCol < 0 ? l.hairCol : l.browCol]!; return mix(mix(hair, '#2a1614', 0.35), palettes.skin[l.skin]!, l.beard === 1 ? 0.3 : 0.05); };
export const beardOf = (l: Look): number[] => { const h = beardCol(l); return [...[1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255), l.beard === 3 ? 0 : [0, 0.34, 0.88][l.beard] ?? 0]; };

export class FacePainter {
  readonly open = document.createElement('canvas');
  readonly shut = document.createElement('canvas');
  /** Red: painted things that shine by themselves (eyes, teeth). Green: glossy. Blue: glitter. */
  readonly mask = document.createElement('canvas');
  readonly shutMask = document.createElement('canvas');
  private k: number;
  private small = document.createElement('canvas');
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
    if (l.beard) this.beard(c, l, skin);
    for (const s of [-1, 1]) this.eye(c, m, l, s, shut, skin);
    for (const s of [-1, 1]) this.brow(c, l, s);
    this.mouth(c, m, l, skin);
    this.airbrush(c, cv);
    this.sticker(c, m, l);
  }
  /** A light airbrushed finish: shrink the picture and stretch it back, so no edge is hard. */
  private airbrush(c: C, cv: HTMLCanvasElement): void {
    const n = Math.round(this.size * 0.36); const t = this.small; t.width = t.height = n;
    const x = t.getContext('2d')!; x.imageSmoothingQuality = 'high'; x.drawImage(cv, 0, 0, n, n);
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.imageSmoothingQuality = 'high'; c.globalCompositeOperation = 'copy'; c.drawImage(t, 0, 0, this.size, this.size); c.restore();
  }

  private cheeks(c: C, l: Look, skin: string): void {
    const pale = Math.min(1, (parseInt(skin.slice(3, 5), 16) - 40) / 160); const col = mix(palettes.blush[l.blushCol]!, skin, 0.08 + 0.42 * (1 - pale));
    const ny = -0.066 + l.noseY * 0.0022;
    const glow = (x: number, y: number, rx: number, ry: number, a: number, cc = col): void => {
      if (l.guy) a *= 0.42;
      c.save(); c.translate(x, y); c.scale(rx, ry);
      const g = c.createRadialGradient(0, 0, 0, 0, 0, 1); for (let i = 0; i <= 8; i++) { const t = i / 8; g.addColorStop(t, rgba(cc, a * (Math.exp(-pow(t, 2.1) * 3.8) - Math.exp(-3.8)))); }
      c.fillStyle = g; c.beginPath(); c.arc(0, 0, 1, 0, TAU); c.fill(); c.restore();
    };
    // the nose: a rosy little ball, shaded on the far side and underneath, with two soft nostrils
    const nz = 1 + l.noseSize * 0.06; const rosy = mix(skin, '#dd5148', (0.3 + 0.2 * pale) * (l.guy ? 0.4 : 1)); const deep = mix(skin, '#8e2c1c', 0.62);
    glow(0, ny + 0.002, 0.043 * nz, 0.038 * nz, 0.5, rosy);
    this.soft(c, (d) => disc(c, d, ny + 0.001, 0.0165 * nz, 0.0135 * nz), rgba(rosy, 0.4), 0.0055);
    this.soft(c, (d) => { c.beginPath(); c.ellipse(d + 0.001, ny + 0.0005, 0.0185 * nz, 0.0155 * nz, 0, -Math.PI * 0.62, Math.PI * 0.22); c.ellipse(d - 0.003, ny + 0.0015, 0.0172 * nz, 0.0145 * nz, 0, Math.PI * 0.22, -Math.PI * 0.62, true); c.closePath(); }, rgba(deep, 0.3), 0.0042);
    for (const s of [-1, 1]) this.soft(c, (d) => disc(c, s * 0.0088 * nz + d, ny - 0.0108 * nz, 0.0036, 0.0021), rgba(deep, 0.62), 0.0019);
    this.soft(c, (d) => disc(c, d - 0.0045, ny + 0.0075, 0.0042, 0.003), 'rgba(255,226,206,.5)', 0.0034);
    const st = l.blush;
    for (const s of [-1, 1]) {
      if (st === 0) glow(s * 0.108, -0.088, 0.066, 0.050, 0.72);
      if (st === 2) { c.save(); c.translate(s * 0.118, -0.074); c.rotate(s * 0.45); glow(0, 0, 0.066, 0.034, 0.8); c.restore(); }
      if (st === 3) glow(s * 0.085, -0.084, 0.085, 0.036, 0.62);
      if (st === 6) { c.save(); c.translate(s * 0.128, -0.052); c.rotate(s * 0.95); glow(0, 0, 0.078, 0.034, 0.85); c.restore(); glow(s * 0.106, -0.086, 0.052, 0.036, 0.45); }
      if (st === 7) { glow(s * 0.108, -0.092, 0.060, 0.042, 0.62); c.save(); c.translate(s * 0.112, -0.062); c.rotate(s * 0.5); glow(0, 0, 0.040, 0.0135, 0.6, '#fff0dc'); c.restore(); }
      if (st === 8) glow(s * 0.082, -0.068, 0.056, 0.026, 0.85);
      if (st === 4) this.soft(c, (d) => heart(c, s * 0.108 + d, -0.093, 0.019), rgba(col, 0.85), 0.0022);
      if (st === 5) this.soft(c, (d) => disc(c, s * 0.108 + d, -0.094, 0.0225), rgba(col, 0.75), 0.0035);
    }
    if (st === 3) glow(0, -0.078, 0.07, 0.03, 0.5);
    if (st === 7) { this.soft(c, (d) => disc(c, d, -0.036, 0.0035, 0.017), rgba('#fff0dc', 0.5), 0.004); this.soft(c, (d) => disc(c, d, ny + 0.007, 0.0042, 0.0034), rgba('#fff0dc', 0.6), 0.003); }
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

  /** 1 a day's stubble, 2 a short beard, 3 moustache and goatee. */
  private beard(c: C, l: Look, skin: string): void {
    const col = beardCol(l); const my = -0.095 + l.mouthY * 0.0024;
    const jaw = (d: number): void => { c.beginPath(); c.moveTo(-0.21 + d, -0.03); c.lineTo(-0.168 + d, -0.035); c.bezierCurveTo(-0.158 + d, -0.088, -0.128 + d, -0.112, -0.082 + d, my - 0.013); c.bezierCurveTo(-0.066 + d, my + 0.012, -0.04 + d, my + 0.0145, -0.012 + d, my + 0.0135); c.lineTo(0.012 + d, my + 0.0135); c.bezierCurveTo(0.04 + d, my + 0.0145, 0.066 + d, my + 0.012, 0.082 + d, my - 0.013); c.bezierCurveTo(0.128 + d, -0.112, 0.158 + d, -0.088, 0.168 + d, -0.035); c.lineTo(0.21 + d, -0.03); c.lineTo(0.21 + d, -0.26); c.lineTo(-0.21 + d, -0.26); c.closePath(); };
    const chin = (d: number): void => { c.beginPath(); c.moveTo(-0.056 + d, my - 0.012); c.bezierCurveTo(-0.054 + d, my + 0.012, -0.03 + d, my + 0.016, 0 + d, my + 0.0135); c.bezierCurveTo(0.03 + d, my + 0.016, 0.054 + d, my + 0.012, 0.056 + d, my - 0.012); c.bezierCurveTo(0.052 + d, -0.15, 0.04 + d, -0.2, 0 + d, -0.21); c.bezierCurveTo(-0.04 + d, -0.2, -0.052 + d, -0.15, -0.056 + d, my - 0.012); c.closePath(); };
    const area = l.beard === 3 ? chin : jaw; this.soft(c, area, rgba(col, [0, 0.3, 0.86, 0.82][l.beard]!), l.beard === 1 ? 0.007 : 0.0042);
    // the bare patch round the lips
    const lip = rgba(skin, l.beard === 1 ? 0.3 : 0.55); this.soft(c, (d) => { c.beginPath(); c.ellipse(d, my - 0.024, 0.021, 0.0045, 0, 0, TAU); }, lip, 0.0036);
    let q = 7717; const r = (): number => { q = (q * 16807) % 2147483647; return q / 2147483647; }; c.save(); area(0); c.clip(); c.lineCap = 'round'; c.lineWidth = 0.0011;
    for (let i = 0; i < 900; i++) { const x = (r() - 0.5) * 0.4; const y = -0.03 - r() * 0.2; const k = r(); c.strokeStyle = rgba(k > 0.5 ? mix(col, '#140a08', 0.3) : mix(col, skin, 0.35), l.beard === 1 ? 0.22 : 0.4); const h = l.beard === 1 ? 0.0022 : 0.0065; c.beginPath(); c.moveTo(x, y); c.lineTo(x + x * 0.03 + (k - 0.5) * 0.003, y - h); c.stroke(); }
    c.restore();
  }
  private eye(c: C, m: C, l: Look, s: number, shut: boolean, skin: string): void {
    const own = EYES[l.eye]!; const e = l.guy ? { ...own, w: own.w * 0.95, t: own.t * 0.86, b: own.b * 0.84, cat: 0, tall: 1 } : own;
    const z = 1 + l.eyeSize * 0.036;
    const w = e.w * z; const tilt = (e.tilt ?? 0) + l.eyeTilt * 0.027;
    const top = (a: number, grow = 0): P => { const x = Math.cos(a); const v = Math.max(0, Math.sin(a)); return [(w + grow) * x, (e.t * z + grow) * pow(v, e.pt ?? 1) + tilt * w * x + (e.cat ?? 0) * pow(Math.max(0, x), 3)]; };
    const bot = (a: number, grow = 0): P => { const x = Math.cos(a); const v = Math.max(0, Math.sin(a)); return [(w + grow) * x, -(e.b * z + grow) * pow(v, e.pb ?? 1) + tilt * w * x + (e.cat ?? 0) * pow(Math.max(0, x), 3)]; };
    const ring = (g = 0): P[] => [...Array.from({ length: 41 }, (_, i) => top(Math.PI * (1 - i / 40), g)), ...Array.from({ length: 41 }, (_, i) => bot(Math.PI * i / 40, g))];
    const shift = (p: P[], d: number): P[] => p.map(([x, y]) => [x + d * s, y]);
    const line = '#2f1812'; const ink = l.liner === 6 ? mix(palettes.shadow[l.shadowCol]!, '#3a1a3c', 0.12) : line;
    c.save(); m.save();
    for (const q of [c, m]) { q.translate(s * (0.0775 + l.eyeGap * 0.0021), -0.024 + l.eyeY * 0.0026); q.scale(s, 1); }

    // makeup on the lid, then a natural warm shade so the eye sits in the face
    const sc = palettes.shadow[l.shadowCol]!;
    const lid = (h: number, wing: number): P[] => [...Array.from({ length: 31 }, (_, i): P => { const a = Math.PI * (1 - i / 30); const [x, y] = top(a); return [x * 1.05 + wing * pow(i / 30, 4), y + h * pow(Math.sin(a), 0.7) + wing * 0.55 * pow(i / 30, 4)]; }), ...Array.from({ length: 31 }, (_, i) => top(Math.PI * i / 30))];
    if (l.shadow === 1 && !shut) this.soft(c, (d) => poly(c, shift(lid(0.013, 0.004), d)), rgba(sc, 0.72), 0.005);
    if (l.shadow === 2 && !shut) this.soft(c, (d) => poly(c, shift(lid(0.022, 0.008), d)), rgba(sc, 0.9), 0.0045);
    if (l.shadow === 3 && !shut) this.soft(c, (d) => poly(c, shift(lid(0.012, 0.026), d)), rgba(sc, 0.95), 0.0022);
    if (l.shadow === 4 && !shut) {
      this.soft(c, (d) => poly(c, shift(lid(0.018, 0.008), d)), rgba(sc, 0.7), 0.004);
      for (let i = 0; i < 34; i++) { const a = 0.35 + (i * 0.618 % 1) * 2.3; const [x, y] = top(a); const h = ((i * 0.755) % 1) * 0.017 * Math.sin(a) + 0.0095; c.fillStyle = i % 3 ? '#fffdf5' : mix(sc, '#ffffff', 0.5); star(c, x, y + h, 0.0009 + (i % 4) * 0.00045, 4, 0.35); c.fill(); m.fillStyle = '#00a0ff'; disc(m, x, y + h, 0.0016); m.fill(); }
    }
    // Part of the lid, from u0 (inner corner) to u1 (outer corner), and a band under the lower lashes.
    const part = (u0: number, u1: number, h: number, wing: number): P[] => { const at = (i: number): number => u0 + (u1 - u0) * i / 20; return [...Array.from({ length: 21 }, (_, i): P => { const u = at(i); const a = Math.PI * (1 - u); const [x, y] = top(a); return [x * 1.05 + wing * pow(u, 4), y + h * pow(Math.sin(a), 0.7) + wing * 0.55 * pow(u, 4)]; }), ...Array.from({ length: 21 }, (_, i) => top(Math.PI * (1 - at(20 - i))))]; };
    const under = (u0: number, h: number): P[] => { const at = (i: number): number => Math.PI * (1 - (u0 + (0.99 - u0) * i / 20)); return [...Array.from({ length: 21 }, (_, i) => bot(at(i), -0.001)), ...Array.from({ length: 21 }, (_, i): P => { const a = at(20 - i); const [x, y] = bot(a); return [x * 1.03, y - h * pow(Math.sin(a), 0.6)]; })]; };
    const wash = (p: P[], col: string, blur: number): void => this.soft(c, (d) => poly(c, shift(p, d)), col, blur);
    const twinkle = (x: number, y: number, r: number, col = '#fffdf5'): void => { c.fillStyle = col; star(c, x, y, r, 4, 0.35); c.fill(); };
    if (l.shadow === 5 && !shut) { const dk = mix(sc, '#2b1a22', 0.5); wash(lid(0.025, 0.012), rgba(sc, 0.62), 0.007); wash(lid(0.015, 0.014), rgba(dk, 0.72), 0.005); wash(under(0.3, 0.0075), rgba(dk, 0.55), 0.0034); }
    if (l.shadow === 6 && !shut) { wash(lid(0.022, 0.008), rgba('#ffc65c', 0.85), 0.005); wash(part(0.32, 1, 0.023, 0.012), rgba(sc, 0.85), 0.007); wash(part(0.68, 1, 0.022, 0.016), rgba(mix(sc, '#8a2a5c', 0.5), 0.75), 0.006); wash(under(0.55, 0.006), rgba(sc, 0.55), 0.003); }
    if (l.shadow === 7 && !shut) { wash(lid(0.020, 0.007), rgba(mix(sc, '#a86a58', 0.25), 0.62), 0.006); wash(part(0.3, 0.66, 0.013, 0), rgba(mix(sc, '#fff4dc', 0.72), 0.85), 0.0045); for (let i = 0; i < 26; i++) { const [x, y] = top(Math.PI * (0.32 + (i * 0.618 % 1) * 0.42)); twinkle(x, y + 0.010 + ((i * 0.755) % 1) * 0.013, 0.0009 + (i % 3) * 0.0005); } wash(part(0, 0.12, 0.006, 0), rgba('#fff4dc', 0.8), 0.0025); }
    if (l.shadow === 8 && !shut) { wash(lid(0.017, 0.006), rgba(sc, 0.7), 0.005); wash(under(0.12, 0.0085), rgba(sc, 0.58), 0.0036); wash(under(0.3, 0.0042), rgba('#fff1e6', 0.55), 0.0022); for (let i = 0; i < 5; i++) { const [x, y] = bot(Math.PI * (0.35 + i * 0.075)); twinkle(x, y - 0.0052, 0.0011 + (i === 2 ? 0.0008 : 0)); } }
    if (!shut) {
      const warm = mix(skin, '#8a3820', 0.62); const wk = l.shadow > 4 ? 0.3 : 1;
      this.soft(c, (d) => disc(c, d * s, e.t * z - 0.001, w * 0.86, 0.0125), rgba(warm, 0.92 * wk), 0.008);
      this.soft(c, (d) => disc(c, d * s - w * 1.02, 0.010, 0.0055, 0.019), rgba(warm, 0.66), 0.007);
      this.soft(c, (d) => disc(c, d * s + w * 0.95, 0.004, 0.006, 0.012), rgba(warm, 0.35 * wk), 0.006);
    }
    if (!shut) this.soft(c, (d) => poly(c, shift([...Array.from({ length: 31 }, (_, i) => top(Math.PI * (1 - i / 30), 0.009)), ...Array.from({ length: 31 }, (_, i) => top(Math.PI * i / 30))], d)), rgba(mix(skin, '#9c4030', 0.5), l.shadow > 4 ? 0.2 : 0.62), 0.0055);
    if (!shut) {
      // a faint fold above the eye and a soft lower lid, so the eye sits in real skin
      const fold = (at: (a: number) => P, off: number, al: number): void => this.soft(c, (d) => { const a = Array.from({ length: 25 }, (_, i) => { const u = Math.PI * (0.10 + 0.80 * i / 24); const [x, y] = at(u); const q = Math.sin(Math.PI * i / 24); return [x + d * s, y + off, q * 0.0011] as const; }); poly(c, [...a.map(([x, y, q]): P => [x, y + q]), ...a.slice().reverse().map(([x, y, q]): P => [x, y - q])]); }, rgba(mix(skin, '#8a3820', 0.6), al), 0.0013);
      if (!e.crease) fold((a) => top(a), 0.0105, 0.6);
      fold((a) => bot(a), -0.0052, 0.5);
    }
    if (e.crease && !shut) { c.strokeStyle = rgba(mix(skin, '#6b2620', 0.55), 0.7); c.lineWidth = 0.0014; c.beginPath(); for (let i = 3; i <= 27; i++) { const [x, y] = top(Math.PI * (1 - i / 30)); c.lineTo(x, y + 0.0095 * Math.sin(Math.PI * i / 30) + 0.002); } c.stroke(); }

    const lash = (from: P, dir: P, len: number, th: number, up: number, col = line): void => {
      const d = Math.hypot(...dir); const u: P = [dir[0] / d, dir[1] / d]; const nx = -u[1]; const ny = u[0];
      const tip: P = [from[0] + u[0] * len, from[1] + u[1] * len + up * len * 0.5]; const mid: P = [from[0] + u[0] * len * 0.55, from[1] + u[1] * len * 0.5];
      c.beginPath(); c.moveTo(from[0] + nx * th, from[1] + ny * th); c.quadraticCurveTo(mid[0] + nx * th * 0.7, mid[1] + ny * th * 0.7, tip[0], tip[1]); c.quadraticCurveTo(mid[0] - nx * th * 0.7, mid[1] - ny * th * 0.7, from[0] - nx * th, from[1] - ny * th); c.closePath(); c.fillStyle = col; c.fill();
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
    let g = c.createLinearGradient(0, e.t * z, 0, -e.b * z); g.addColorStop(0, '#b7aaa4'); g.addColorStop(0.42, '#f1ebe3'); g.addColorStop(1, '#f6f1e8'); c.fillStyle = g; c.fillRect(-0.1, -0.1, 0.2, 0.2);
    const col = palettes.eye[s < 0 || l.eyeCol2 < 0 ? l.eyeCol : l.eyeCol2]!;
    // House rule: the upper lid always covers the top of the iris. White above the iris makes her look startled.
    const ty = e.tall ?? 1.04; const ix = -0.0090; const at = Math.acos(ix / w); const lidY = top(at)[1]; const floor = bot(at)[1];
    const fit = Math.min(0.0254 * z * 1.42, Math.max(0.0254 * z, (lidY - floor - 0.001) / (1.8 * ty)));
    const R = fit * (1 + l.iris * (l.iris < 0 ? 0.022 : 0.035)); const iy = lidY - R * ty * 0.8;
    c.translate(ix, iy); c.scale(1, ty);
    g = c.createRadialGradient(0, 0, R * 0.88, 0, 0, R * 1.03); g.addColorStop(0, mix(col, '#1c0c0a', 0.78)); g.addColorStop(0.65, mix(col, '#1c0c0a', 0.78)); g.addColorStop(1, rgba(mix(col, '#1c0c0a', 0.78), 0)); c.fillStyle = g; disc(c, 0, 0, R * 1.03); c.fill();
    g = c.createLinearGradient(0, R, 0, -R); g.addColorStop(0, mix(col, '#1a0a08', 0.72)); g.addColorStop(0.4, mix(col, '#1a0a08', 0.3)); g.addColorStop(0.72, mix(col, '#ffd23c', 0.28)); g.addColorStop(1, mix(col, '#ffe27a', 0.55)); c.fillStyle = g; disc(c, 0, 0, R * 0.88); c.fill();
    for (let i = 0; i < 90; i++) { const a = i / 90 * TAU; const q = 0.5 + 0.5 * Math.sin(i * 12.9); c.strokeStyle = i % 2 ? `rgba(255,245,205,${0.03 + 0.08 * q})` : `rgba(30,10,12,${0.03 + 0.07 * q})`; c.lineWidth = R * 0.022; c.beginPath(); c.moveTo(Math.cos(a) * R * 0.58, Math.sin(a) * R * 0.58); c.lineTo(Math.cos(a) * R * 0.82, Math.sin(a) * R * 0.82); c.stroke(); }
    g = c.createRadialGradient(0, 0, R * 0.54, 0, 0, R * 0.7); g.addColorStop(0, '#1c0d0c'); g.addColorStop(1, '#1c0d0c00'); c.fillStyle = g; disc(c, 0, 0, R * 0.7); c.fill();
    c.scale(s, 1); // sparkles fall on the same side in both eyes
    c.fillStyle = '#ffffff';
    if (l.spark === 0) { this.soft(c, (d) => disc(c, -R * 0.36 + d, R * 0.4, R * 0.17), 'rgba(255,250,242,.9)', 0.0021); c.globalAlpha = 0.28; disc(c, R * 0.36, -R * 0.4, R * 0.08); c.fill(); }
    if (l.spark === 1) { disc(c, -R * 0.32, R * 0.36, R * 0.27, R * 0.31); c.fill(); disc(c, R * 0.36, -R * 0.36, R * 0.13); c.fill(); disc(c, R * 0.1, -R * 0.6, R * 0.06); c.fill(); c.globalAlpha = 0.45; c.beginPath(); c.arc(0, 0, R * 0.7, Math.PI * 1.2, Math.PI * 1.75); c.lineWidth = R * 0.09; c.strokeStyle = '#fff'; c.stroke(); }
    if (l.spark === 2) { heart(c, -R * 0.3, R * 0.34, R * 0.24); c.fill(); heart(c, R * 0.38, -R * 0.36, R * 0.11); c.fill(); }
    if (l.spark === 3) { star(c, -R * 0.3, R * 0.36, R * 0.34, 4, 0.3); c.fill(); star(c, R * 0.38, -R * 0.34, R * 0.18, 4, 0.3); c.fill(); }
    c.restore();
    // shadow the upper lid throws on the eye
    c.save(); poly(c, ring()); c.clip();
    this.soft(c, (d) => poly(c, shift([...Array.from({ length: 31 }, (_, i) => top(Math.PI * (1 - i / 30), 0.004)), ...Array.from({ length: 31 }, (_, i): P => { const [x, y] = top(Math.PI * i / 30); return [x, y - 0.0035]; })], d)), 'rgba(50,20,30,.5)', 0.0022);
    c.restore();
    c.save(); poly(c, ring()); c.clip(); c.strokeStyle = 'rgba(178,160,152,.6)'; c.lineWidth = 0.0034; poly(c, ring()); c.stroke(); c.restore();
    m.fillStyle = '#ff0000'; poly(m, ring()); m.fill();

    // lower rim, lash line, liner, lashes
    c.strokeStyle = rgba(mix(skin, '#8a3a28', 0.5), 0.5); c.lineWidth = 0.0012; c.beginPath(); for (let i = 0; i <= 30; i++) c.lineTo(...bot(Math.PI * i / 30)); c.stroke();
    const th = [0.0050, 0.0062, 0.0062, 0.0082, 0.0060, 0.0056, 0.0072, 0.0066][l.liner]! * (l.guy ? 0.62 : 1); const wing = l.guy ? 0.002 :  [0.0105, 0.0085, 0.021, 0.030, 0.027, 0.020, 0.024, 0.016][l.liner]!; const rise = l.liner === 7 ? -0.35 : l.liner === 4 ? 0.72 : 0.55;
    const up: P[] = []; const down: P[] = [];
    for (let i = 0; i <= 36; i++) { const t = i / 36; const a = Math.PI * (0.985 - 0.985 * t); const [x, y] = top(a); const n: P = [Math.cos(a), Math.sin(a) + 0.15]; const q = 0.0007 + th * pow(Math.sin(Math.min(1, t * 0.9 + 0.04) * Math.PI), 0.7) * (0.55 + 0.6 * t); up.push([x + n[0] * q, y + n[1] * q]); down.unshift([x - n[0] * 0.0007, y - n[1] * 0.0007]); }
    const end = top(0); c.fillStyle = ink; poly(c, [...up, [end[0] + wing * 0.86, end[1] + wing * (rise + tilt)], ...down]); c.fill();
    this.soft(c, (d) => poly(c, shift([...up, ...down], d)), rgba(ink, 0.55), 0.0012);
    if (l.liner === 6) { c.fillStyle = line; poly(c, [...up.map(([x, y], i): P => { const [a, b] = down[down.length - 1 - i]!; return [a + (x - a) * 0.36, b + (y - b) * 0.36]; }), ...down]); c.fill(); }
    // cat eyes have a little point by the nose too, and graphic liner floats a coloured line over the lid
    if (l.liner === 4) { const q = top(Math.PI * 0.90); const b = bot(Math.PI * 0.97); c.fillStyle = line; poly(c, [q, top(Math.PI * 0.96), [-w - 0.0052, b[1] - 0.0034], b, [-w + 0.002, b[1] + 0.001]]); c.fill(); }
    if (l.liner === 5) { const cc = palettes.shadow[l.shadowCol]!; const f = Array.from({ length: 25 }, (_, i): P => { const u = 0.2 + 0.8 * i / 24; const a = Math.PI * (1 - u); const [x, y] = top(a); return [x * 1.06 + 0.017 * pow(u, 5), y + 0.0145 * pow(Math.sin(a), 0.5) + 0.016 * pow(u, 5)]; }); const t0: P = [end[0] + wing * 0.80, end[1] + wing * (0.5 + tilt)]; const all = [...f, t0]; const wide = (i: number): number => 0.0021 * Math.sin(Math.min(1, (i + 1) / 7) * Math.PI / 2); c.fillStyle = cc; poly(c, [...all.map(([x, y], i): P => [x, y + wide(i)]), ...all.slice().reverse().map(([x, y], i): P => [x, y - wide(all.length - 1 - i)])]); c.fill(); }
    if (l.liner === 7) wash(under(0.7, 0.0035), rgba(line, 0.4), 0.002);
    const sets: [number, number][][] = [[], [[0.05, 0.0125], [0.125, 0.0125], [0.205, 0.0105]], [[0.02, 0.013], [0.1, 0.0155], [0.18, 0.0155], [0.27, 0.0135], [0.37, 0.0115], [0.48, 0.0095]], [[0.02, 0.0135], [0.1, 0.016], [0.19, 0.016], [0.29, 0.0145], [0.4, 0.013], [0.52, 0.0115], [0.65, 0.01]], [[0.0, 0.017], [0.07, 0.02], [0.14, 0.021], [0.22, 0.0195], [0.31, 0.017], [0.42, 0.0145], [0.54, 0.012]], [[0.03, 0.017], [0.055, 0.013], [0.15, 0.018], [0.175, 0.013], [0.28, 0.0155], [0.3, 0.011], [0.43, 0.0125]],
      [[0.0, 0.0225], [0.055, 0.0235], [0.115, 0.021], [0.185, 0.0175], [0.27, 0.0135], [0.37, 0.0105]],
      [[0.0, 0.0155], [0.045, 0.018], [0.09, 0.0195], [0.14, 0.0200], [0.19, 0.0200], [0.245, 0.0190], [0.305, 0.018], [0.37, 0.0165], [0.44, 0.015], [0.515, 0.0135], [0.595, 0.012], [0.68, 0.0105]],
      [[0.02, 0.0195], [0.045, 0.0155], [0.14, 0.0205], [0.165, 0.0160], [0.27, 0.0200], [0.295, 0.0150], [0.41, 0.0180], [0.435, 0.0135], [0.56, 0.0155], [0.70, 0.0125]],
      [[0.02, 0.0165], [0.09, 0.0185], [0.165, 0.0185], [0.25, 0.017], [0.35, 0.0155], [0.46, 0.0135], [0.58, 0.0115]]];
    for (const [t, len] of sets[l.lash]!) { const a = Math.PI * t; const p = top(a, 0.001); lash(p, [Math.cos(a) * 1.05 + 0.12, Math.sin(a) + 0.22], len * (0.6 + 0.4 * z), l.lash === 8 ? 0.0026 : l.lash >= 3 ? 0.0021 : 0.0018, 0.5, l.lash === 9 ? mix(palettes.shadow[l.shadowCol]!, '#3a1a3c', 0.15) : line); }
    if ([3, 4, 7, 8].includes(l.lash)) for (const t of l.lash === 8 ? [0.12, 0.26, 0.4] : [0.08, 0.17, 0.27, 0.38]) { const a = Math.PI * t; lash(bot(a), [Math.cos(a) + 0.1, -Math.sin(a) - 0.2], 0.0068, 0.0012, -0.2); }
    c.restore(); m.restore();
  }

  private brow(c: C, l: Look, s: number): void {
    const b = BROWS[l.brow]!;
    const hair = palettes.hair[l.browCol < 0 ? l.hairCol : l.browCol]!;
    const col = l.browCol < 0 ? mix(mix(hair, '#2a1614', 0.3), '#7a4a34', 0.16) : mix(hair, '#2a1614', 0.12);
    const th = b.th * (1 + l.browSize * 0.1) * (l.guy ? 1.3 : 1); const tilt = l.browTilt * 0.0017;
    const x0 = 0.040 + l.eyeGap * 0.0012; const y0 = (l.guy ? 0.036 : 0.046) + l.browY * 0.0028 + l.eyeY * 0.0014; const peak = b.peak ?? 0.55;
    const mid = (u: number): P => { const k = u < peak ? Math.sin(u / peak * Math.PI / 2) : Math.cos((u - peak) / (1 - peak) * Math.PI / 2 * 0.95); return [x0 + b.len * u, y0 + b.arch * (l.guy ? 0.72 : 1) * k + b.tilt * u - tilt * (0.5 - u) * 3 - (0.5 - u) * 0.002]; };
    const wide = (u: number): number => th * 0.86 * Math.min(1, Math.sqrt(u * 13 + 0.004)) * (1 - 0.85 * pow(u, 2.8));
    c.save(); c.scale(s, 1);
    if (b.hairs) {
      const fine = l.brow > 7; c.strokeStyle = fine ? rgba(col, 0.8) : col; c.lineWidth = fine ? 0.0012 : 0.0019; c.lineCap = 'round';
      // Fine hairs follow the brow: upright near the nose, sweeping out towards the temple, every one a little different.
      if (fine) for (let i = 0; i < 120; i++) { const u = i / 119; const k = (i * 0.618) % 1; const [x, y] = mid(u); const h = wide(u); const lean = 0.55 + u * 1.0 + (((i * 0.377) % 1) - 0.5) * 0.35; const o = (k * 1.7 - 1.05) * h; const n = h * (0.75 + ((i * 0.733) % 1) * 0.45); c.beginPath(); c.moveTo(x, y + o); c.quadraticCurveTo(x + Math.sin(lean) * n * 0.5, y + o + Math.cos(lean) * n * 0.62, x + Math.sin(lean) * n * 1.25, y + o + Math.cos(lean) * n * 0.85); c.stroke(); }
      else for (let i = 0; i < 46; i++) { const u = i / 45; const [x, y] = mid(u); const h = wide(u) * 1.15; const lean = 0.15 + u * 1.3; const o = ((i * 0.618) % 1 - 0.5) * h; c.beginPath(); c.moveTo(x - 0.002, y - h + o * 0.4); c.quadraticCurveTo(x, y, x + Math.sin(lean) * h * 1.7, y + Math.cos(lean) * h * 1.35 + o * 0.5); c.stroke(); }
    }
    const pts = Array.from({ length: 41 }, (_, i) => pow(i / 40, 1.8)); const w = l.brow > 7 && b.hairs ? 0.82 : b.hairs ? 0.6 : 1;
    const shape: P[] = [...pts.map((u): P => { const [x, y] = mid(u); return [x, y + wide(u) * w]; }), ...pts.slice().reverse().map((u): P => { const [x, y] = mid(u); return [x, y - wide(u) * w]; })];
    this.soft(c, (d) => poly(c, shape.map(([x, y]) => [x + d * s, y])), rgba(col, 0.75), 0.0022);
    c.fillStyle = rgba(col, b.slit ? 1 : 0.85); poly(c, shape);
    if (b.slit) { c.save(); c.beginPath(); c.rect(-0.3, -0.3, x0 + b.len * 0.66 + 0.3, 0.6); c.rect(x0 + b.len * 0.71, -0.3, 0.3, 0.6); c.clip(); poly(c, shape); c.fill(); c.restore(); } else c.fill();
    c.restore();
  }

  private mouth(c: C, m: C, l: Look, skin: string): void {
    const d = MOUTHS[l.mouth]!;
    const w = d.w * (1 + l.mouthSize * 0.045); const full = Math.max(0.25, (d.full ?? 1) * (1 + l.lips * 0.15) * (l.guy ? 0.72 : 1));
    const xs = Array.from({ length: 61 }, (_, i) => -w + 2 * w * i / 60);
    const kk = (x: number): number => Math.max(0, 1 - pow(Math.abs(x) / w, 2));
    const top = (x: number): number => (d.kitty ? -0.0085 * Math.abs(Math.sin(x / w * Math.PI)) : -d.sag * (1 - pow(Math.abs(x) / w, d.flat ?? 2))) + (d.skew ?? 0) * (x / w) * 0.5 + (d.skew ? 0.003 * pow(Math.max(0, x / w), 2) : 0);
    const bot = (x: number): number => top(x) - d.open * pow(kk(x), d.open > 0.025 ? 0.6 : 0.85);
    const upT = (x: number): number => (0.0046 * pow(kk(x), 0.6) + 0.0009 * Math.exp(-pow((Math.abs(x) - 0.0085) / 0.0065, 2)) - 0.0007 * Math.exp(-pow(x / 0.004, 2))) * full;
    const loT = (x: number): number => 0.0082 * (d.low ?? 1) * pow(Math.max(0, 1 - pow(Math.abs(x) / (w * (d.low ? 0.86 : 1)), 2)), d.low ? 0.75 : 0.6) * full;
    const pick = palettes.lip[l.lipCol]!;
    const nat = l.guy ? mix(skin, '#a8402f', 0.36) : mix(skin, '#d23f36', d.full && d.full > 1 ? 0.55 : 0.5); const fin = l.lipFin;
    const col = fin === 0 ? nat : fin === 1 ? mix(nat, pick, 0.6) : fin === 4 ? mix(nat, pick, 0.35) : pick; const al = [0.9, 0.88, 0.96, 0.92, 0.94, 0.95, 0.95, 0.8][fin]!;
    c.save(); m.save();
    for (const q of [c, m]) q.translate(0, -0.095 + l.mouthY * 0.0024);
    const upper: P[] = [...xs.map((x): P => [x, top(x) + upT(x)]), ...xs.slice().reverse().map((x): P => [x, top(x) - 0.0004])];
    const lower: P[] = [...xs.map((x): P => [x, bot(x) + 0.0004]), ...xs.slice().reverse().map((x): P => [x, bot(x) - loT(x)])];
    const soft = fin < 2 || fin === 4 || fin === 7; const edge = soft ? (fin === 7 ? 0.0026 : 0.0013) : 0.0004;
    if (soft) this.soft(c, (o) => disc(c, o, bot(0) - loT(0) - 0.006, w * 0.42, 0.003), rgba(mix(skin, '#8a3a28', 0.5), 0.3), 0.004);
    if (!d.kitty || fin > 0) {
      this.soft(c, (o) => poly(c, upper.map(([x, y]) => [x + o, y])), rgba(mix(col, '#7a1a2a', 0.1), al), edge);
      this.soft(c, (o) => poly(c, lower.map(([x, y]) => [x + o, y])), rgba(fin === 0 ? mix(col, '#ff9a86', 0.55) : col, fin === 0 ? 1 : al), edge);
      if (!soft) { c.globalAlpha = al; c.fillStyle = mix(col, '#7a1a2a', 0.1); poly(c, upper); c.fill(); c.fillStyle = col; poly(c, lower); c.fill(); c.globalAlpha = 1; }
      // ombre: the color is strongest where the lips meet; lined: a deeper edge
      if (fin === 4) { this.soft(c, (o) => poly(c, [...xs.map((x): P => [x * 0.72 + o, top(x * 0.72) + upT(x) * 0.62]), ...xs.slice().reverse().map((x): P => [x * 0.72 + o, top(x * 0.72) - 0.0004])]), rgba(pick, 0.95), 0.0016); this.soft(c, (o) => poly(c, [...xs.map((x): P => [x * 0.72 + o, bot(x * 0.72) + 0.0006]), ...xs.slice().reverse().map((x): P => [x * 0.72 + o, bot(x * 0.72) - loT(x) * 0.55])]), rgba(pick, 0.95), 0.0018); }
      if (fin === 5) { c.strokeStyle = rgba(mix(pick, '#5a1420', 0.4), 0.5); c.lineWidth = 0.0012; c.beginPath(); xs.forEach((x) => c.lineTo(x, top(x) + upT(x))); c.stroke(); c.beginPath(); xs.forEach((x) => c.lineTo(x, bot(x) - loT(x))); c.stroke(); }
      m.fillStyle = `rgb(0,${[40, 60, 12, 230, 120, 40, 150, 10][fin]},0)`; poly(m, upper); m.fill(); poly(m, lower); m.fill();
      const sh = [0.26, 0.26, 0.12, 0.85, 0.4, 0.2, 0.55, 0.1][fin]!; const by = bot(0) - loT(0) * 0.42;
      this.soft(c, (o) => disc(c, o, by, w * 0.26, loT(0) * 0.1), rgba('#ffe9dc', sh), 0.0016);
      if (fin === 6) for (let i = 0; i < 44; i++) { const x = ((i * 0.618) % 1 * 2 - 1) * w * 0.86; const lo = i % 3 > 0; const y = lo ? bot(x) - loT(x) * (0.15 + 0.7 * ((i * 0.377) % 1)) : top(x) + upT(x) * (0.2 + 0.6 * ((i * 0.377) % 1)); c.fillStyle = i % 2 ? '#fff6e4' : mix(pick, '#ffffff', 0.55); star(c, x, y, 0.0008 + (i % 3) * 0.0003, 4, 0.4); c.fill(); }
      if (fin === 3) this.soft(c, (o) => { disc(c, o - 0.008, top(0.008) + upT(0.008) * 0.55, 0.0035, 0.0008); }, 'rgba(255,255,255,.8)', 0.0005);
    }
    if (d.open > 0) {
      const hole: P[] = [...xs.map((x): P => [x, top(x)]), ...xs.slice().reverse().map((x): P => [x, bot(x)])];
      m.fillStyle = '#900000'; poly(m, hole); m.fill();
      c.save(); poly(c, hole); c.clip();
      const dark = c.createLinearGradient(0, top(0), 0, bot(0)); dark.addColorStop(0, '#24100e'); dark.addColorStop(0.6, '#3a1310'); dark.addColorStop(1, '#742a1e'); c.fillStyle = dark; c.fillRect(-0.1, -0.1, 0.2, 0.2);
      if (d.tongue) this.soft(c, (o) => disc(c, o, bot(0) - 0.001, w * 0.52, 0.0075 * d.tongue!), d.reach ? rgba('#b04a3a', 0.8) : '#d0645f', d.reach ? 0.002 : 0.0007);
      const tb = (x: number): number => (d.clench ? bot(x) + 0.0008 : top(x) - (d.teeth ?? 0) * (d.reach ? pow(Math.max(0, 1 - pow(Math.abs(x) / (w * d.reach), 3.4)), 0.6) : pow(kk(x), 0.55)));
      const teeth: P[] = [...xs.map((x): P => [x, top(x) + 0.001]), ...xs.slice().reverse().map((x): P => [x, tb(x)])];
      c.fillStyle = '#f3ebe2'; poly(c, teeth); c.fill();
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
    c.strokeStyle = rgba(ink, d.open > 0 ? 0.5 : 0.85); c.lineWidth = d.open > 0 ? 0.0011 : (d.full ?? 1) > 1 ? 0.0015 : 0.0024; c.beginPath(); xs.forEach((x) => c.lineTo(x, top(x))); c.stroke();
    if (d.out) { const y = bot(0) + 0.004; c.fillStyle = '#ee7f8c'; c.beginPath(); c.moveTo(-0.0115, y); c.bezierCurveTo(-0.014, y - 0.027, 0.014, y - 0.027, 0.0115, y); c.closePath(); c.fill(); c.strokeStyle = 'rgba(150,40,60,.55)'; c.lineWidth = 0.0012; c.stroke(); c.beginPath(); c.moveTo(0, y - 0.002); c.lineTo(0, y - 0.0125); c.stroke(); m.fillStyle = '#400000'; disc(m, 0, y - 0.01, 0.0105); m.fill(); }
    for (const s of [-1, 1]) this.soft(c, (o) => disc(c, s * (w + 0.0012) + o, top(s * w) + 0.0006, 0.0034, 0.003), rgba(mix(skin, '#7a2a1c', 0.62), 0.6), 0.0026);
    // the smile pushes a soft dimple into each cheek
    if (!d.kitty && (d.full ?? 1) < 2) for (const s of [-1, 1]) this.soft(c, (o) => { const x = s * (w + 0.0052) + o; const y = top(s * w) + 0.0015; c.beginPath(); c.moveTo(x - s * 0.0012, y + 0.0085); c.quadraticCurveTo(x + s * 0.0042, y, x - s * 0.0016, y - 0.0078); c.quadraticCurveTo(x + s * 0.0012, y, x - s * 0.0012, y + 0.0085); c.closePath(); }, rgba(mix(skin, '#8a3420', 0.6), 0.75), 0.0019);
    c.restore(); m.restore();
  }

  private sticker(c: C, m: C, l: Look): void {
    const gem = (x: number, y: number, r: number, col: string): void => { c.fillStyle = col; disc(c, x, y, r); c.fill(); c.fillStyle = '#ffffffcc'; disc(c, x - r * 0.3, y + r * 0.3, r * 0.36); c.fill(); m.fillStyle = '#60ff80'; disc(m, x, y, r); m.fill(); };
    const y0 = -0.083 + l.eyeY * 0.0026;
    for (const s of [-1, 1]) {
      if (l.sticker === 1) { c.fillStyle = '#ff5f93'; heart(c, s * 0.098, y0 - 0.006, 0.0075); c.fill(); c.fillStyle = '#ff9dc0'; heart(c, s * 0.121, y0 + 0.002, 0.005); c.fill(); }
      if (l.sticker === 2) { c.fillStyle = '#ffc93c'; star(c, s * 0.098, y0 - 0.005, 0.0105); c.fill(); c.fillStyle = '#ffe08a'; star(c, s * 0.12, y0 + 0.004, 0.0065); c.fill(); }
      if (l.sticker === 3) for (let i = 0; i < 4; i++) gem(s * (0.066 + i * 0.0165), y0 + 0.001 + i * i * 0.0011, 0.0034 - i * 0.0003, ['#ff9dcb', '#a7dcff', '#d6b8ff', '#fff0a8'][i]!);
      if (l.sticker === 5 && s > 0) ['#ff7a8a', '#ffb45e', '#ffe36e', '#8fdc8f', '#7fc4ff', '#b79cf5'].forEach((q, i) => { c.strokeStyle = q; c.lineWidth = 0.0031; c.beginPath(); c.arc(0.108, y0 - 0.02, 0.024 - i * 0.003, 0.15, Math.PI - 0.15); c.stroke(); });
      if (l.sticker === 6) for (const [x, y, r, q] of [[0.1, -0.007, 0.0052, '#ffffff'], [0.124, 0.003, 0.0038, '#ffb3d1']] as const) { c.fillStyle = q; for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + 0.3; disc(c, s * x + Math.cos(a) * r, y0 + y + Math.sin(a) * r, r * 0.68); c.fill(); } c.fillStyle = '#ffc93c'; disc(c, s * x, y0 + y, r * 0.55); c.fill(); }
    }
    if (l.sticker === 7) for (const s of [-1, 1]) for (const [x, y, q] of [[0.132, 0.034, 0.0024], [0.119, 0.0235, 0.0030], [0.102, 0.0175, 0.0036], [0.084, 0.0165, 0.0030], [0.068, 0.0195, 0.0024]] as const) { c.fillStyle = '#f7ece4'; disc(c, s * x, y0 + y, q); c.fill(); this.soft(c, (d) => disc(c, s * x + q * 0.25 + d, y0 + y - q * 0.4, q * 0.45), 'rgba(190,150,160,.6)', q * 0.25); c.fillStyle = '#ffffff'; disc(c, s * x - q * 0.3, y0 + y + q * 0.35, q * 0.34); c.fill(); m.fillStyle = '#50ff00'; disc(m, s * x, y0 + y, q); m.fill(); }
    if (l.sticker === 8 || l.sticker === 10) { let q = 9301; const r = (): number => { q = (q * 16807) % 2147483647; return q / 2147483647; }; for (const s of [-1, 1]) for (let i = 0; i < (l.sticker === 8 ? 17 : 6); i++) { const x = s * (0.022 + r() * 0.092); const y = y0 + 0.006 - Math.abs(x) * 0.08 + (r() - 0.5) * 0.028; if (l.sticker === 8) { c.fillStyle = i % 3 ? '#e8b04a' : '#ffe2a0'; disc(c, x, y, 0.0013 + r() * 0.0011); c.fill(); m.fillStyle = '#003048'; disc(m, x, y, 0.0018); m.fill(); } else { c.fillStyle = ['#ff8fb8', '#ffc93c', '#8fd3ff'][i % 3]!; star(c, x, y, 0.0036 + r() * 0.0014); c.fill(); } } }
    if (l.sticker === 9) for (const [x, y, z, a, q] of [[0.107, 0.004, 1, 0.35, '#b79cf5'], [-0.118, 0.012, 0.8, -0.4, '#8fd3ff']] as const) { c.save(); c.translate(x, y0 + y - 0.006); c.rotate(a); c.scale(z, z); for (const s of [-1, 1]) { c.fillStyle = q; c.beginPath(); c.moveTo(0, 0.001); c.bezierCurveTo(s * 0.004, 0.013, s * 0.017, 0.013, s * 0.014, 0.003); c.bezierCurveTo(s * 0.013, 0, s * 0.006, -0.001, 0, 0.001); c.fill(); c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(s * 0.006, -0.001, s * 0.012, -0.004, s * 0.009, -0.009); c.bezierCurveTo(s * 0.006, -0.012, s * 0.002, -0.006, 0, 0); c.fill(); c.fillStyle = '#ffffffaa'; disc(c, s * 0.0092, 0.0058, 0.0022); c.fill(); disc(c, s * 0.0062, -0.0062, 0.0014); c.fill(); } c.fillStyle = '#5b3a78'; disc(c, 0, 0, 0.0011, 0.0062); c.fill(); c.restore(); }
    if (l.sticker === 4) {
      c.save(); c.translate(0, -0.068 + l.noseY * 0.0022); c.rotate(0.12);
      c.fillStyle = '#ffd0b0'; c.strokeStyle = '#d99a78'; c.lineWidth = 0.001; c.beginPath(); c.roundRect(-0.026, -0.0075, 0.052, 0.015, 0.0072); c.fill(); c.stroke(); c.fillStyle = '#ffb48f'; c.fillRect(-0.008, -0.0072, 0.016, 0.0144); c.fillStyle = '#ff6f9f'; heart(c, 0, -0.0002, 0.0044); c.fill();
      c.restore();
    }
  }
}
