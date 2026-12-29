import * as THREE from 'three';
import type { TimeOfDay } from '../game/types';
import { world } from './material';
import { mixHex } from './patterns';

/**
 * The view from the top of her tower. It is not a picture stuck to the glass: every dot of a window looks out from where the player is, so the towers slide behind each other,
 * both glass walls show one and the same city, clouds pass below, lights twinkle, and now and then an airship with her emblem goes by.
 * Two long pictures go round the horizon: the far city with the sea (ABOVE degrees over it, BELOW under it), and the roofs close by.
 */
const W = 3072; const H = 1024; const ROUND = 160; const ABOVE = 9; const BELOW = 47; const PX = W / ROUND; const PY = H / (ABOVE + BELOW);
const rnd = (i: number, k = 1): number => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
const AIR = {
  day: { haze: '#cfe3ee', tint: '#ffffff', dim: 0, lit: '#f7fbfb', on: 0.76, sea: ['#dcecf0', '#8fc0d4'], land: '#a9c3b4', park: '#8dbb86', street: '#cdd2cf' },
  sunset: { haze: '#f4b394', tint: '#6d4569', dim: 0.4, lit: '#ffdf9a', on: 0.42, sea: ['#ffdba4', '#c98a9a'], land: '#a9738a', park: '#7f6a6a', street: '#c08a7a' },
  night: { haze: '#34407e', tint: '#121a45', dim: 0.74, lit: '#ffd483', on: 0.46, sea: ['#5a6296', '#232c5e'], land: '#29325f', park: '#1f3550', street: '#e0a55e' },
} as const;
const STONE = ['#d9c6ae', '#c3b5a6', '#e4d6c1', '#a9bac4', '#cba993', '#93a9b6', '#e0c3a4', '#b7c7c9', '#c98f7a', '#8ea4b8', '#e9ddcf'];

/** One tower from above: a front with rows of windows, a side in the shade, and its roof. `y` is the edge of the roof. */
function tower(x: CanvasRenderingContext2D, u: number, y: number, w: number, foot: number, c: string, t: TimeOfDay, k: number, seed: number, down: number): void {
  const A = AIR[t]; const base = mixHex(mixHex(c, A.tint, A.dim), A.haze, k); const side = mixHex(base, t === 'day' ? '#5b6f8c' : '#10163a', 0.2); const roof = mixHex(base, t === 'night' ? '#4a5590' : '#ffffff', 0.34); const kind = Math.floor(rnd(seed, 4) * 7);
  const body: [number, number, number][] = kind < 3 ? [[u + w * 0.24, y, w * 0.52], [u + w * 0.1, y + (foot - y) * 0.16, w * 0.8], [u, y + (foot - y) * 0.36, w]] : [[u, y, w]];
  const lid = Math.max(1.5, w * down); if (kind === 0) { x.fillStyle = base; x.beginPath(); x.moveTo(u + w * 0.36, y); x.lineTo(u + w / 2, y - w * 0.7); x.lineTo(u + w * 0.64, y); x.fill(); x.fillRect(u + w * 0.485, y - w * 1.15, w * 0.03, w * 0.6); }
  if (kind === 1) { x.fillStyle = roof; x.beginPath(); x.ellipse(u + w / 2, y - lid * 0.4, w * 0.22, w * 0.24, 0, Math.PI, 0); x.fill(); }
  const s = Math.max(3.4, w / (6 + Math.floor(rnd(seed, 5) * 5))); const glass = t === 'day' ? mixHex(base, kind === 5 ? '#3f7f9a' : '#5f7f98', 0.4) : mixHex(base, '#0b1026', 0.5);
  for (const [i, [a, b, q]] of body.entries()) {
    const to = body[i + 1]?.[1] ?? foot; x.fillStyle = base; x.fillRect(a, b, q, to - b + 1); x.fillStyle = side; x.fillRect(a + q * 0.74, b, q * 0.26, to - b + 1);
    x.fillStyle = roof; x.beginPath(); x.moveTo(a, b); x.lineTo(a + q * 0.1, b - lid); x.lineTo(a + q * 1.0, b - lid); x.lineTo(a + q, b); x.fill();
    if (i === body.length - 1 || kind > 2) { if (kind === 4) { x.fillStyle = mixHex(A.park, A.haze, k * 0.6); x.fillRect(a + q * 0.2, b - lid * 0.8, q * 0.6, lid * 0.6); } if (kind === 3) { x.fillStyle = mixHex(roof, '#8a6a5a', 0.4); x.fillRect(a + q * 0.3, b - lid * 0.7 - w * 0.12, w * 0.2, w * 0.16); } if (kind === 6) { x.fillStyle = t === 'day' ? '#7fd3e0' : '#6fe0ea'; x.globalAlpha = 1 - k; x.fillRect(a + q * 0.25, b - lid * 0.75, q * 0.4, lid * 0.5); x.globalAlpha = 1; } }
    const n = Math.floor(q / s); const m = (q - n * s) / 2; for (let v = b + s * 0.6; v < to - s * 0.4; v += s * 1.4) for (let j = 0; j < n; j++) { const on = rnd(j * 7 + Math.round(v) * 13, seed) > A.on; x.fillStyle = on ? (t === 'day' ? mixHex(base, '#ffffff', 0.55) : rnd(j + v, seed + 3) > 0.8 ? '#fff4d6' : rnd(j + v, seed + 5) > 0.93 ? '#ff9fc4' : A.lit) : glass; x.globalAlpha = on && t !== 'day' ? 1 - k * 0.35 : 0.85 - k * 0.6; x.fillRect(a + m + j * s + s * 0.18, v, s * 0.64, s * 0.9); }
    x.globalAlpha = 1;
  }
}
const canvas = (): [HTMLCanvasElement, CanvasRenderingContext2D] => { const c = document.createElement('canvas'); c.width = W; c.height = H; return [c, c.getContext('2d')!]; };
/** Where something stands on the picture that is this many degrees under the horizon. */
const at = (deg: number): number => (ABOVE + deg) * PY;
/** Rows of towers. `far` in metres, from a window 260 metres up. */
function row(x: CanvasRenderingContext2D, far: number, t: TimeOfDay, k: number, seed: number, wide: number, low: number, high: number, gap: number, free?: (deg: number) => boolean): void {
  const D = 180 / Math.PI; const foot = at(Math.atan(260 / far) * D); const list: [number, number][] = []; let u = 0; for (let i = 0; u < W - PX; i++) { const w = wide / far * D * PX * (0.7 + rnd(i, seed) * 0.7); list.push([u, Math.min(w, W - u - 1)]); u += w * (1 + rnd(i, seed + 6) * gap); }
  list.forEach(([a, w], i) => { if (free?.((a + w / 2) / PX)) return; const h = low + rnd(i, seed + 1) ** 1.8 * (high - low); tower(x, a, at(Math.atan((260 - h) / far) * D), w, foot + 40, STONE[Math.floor(rnd(i, seed + 2) * STONE.length)]!, t, k, seed * 100 + i, Math.min(0.5, 200 / far)); });
}
function fog(x: CanvasRenderingContext2D, a: number, b: number, c: string, most: number): void { const g = x.createLinearGradient(0, at(a), 0, at(b)); g.addColorStop(0, `${c}00`); g.addColorStop(1, c); x.globalAlpha = most; x.fillStyle = g; x.fillRect(0, at(a), W, H - at(a)); x.globalAlpha = 1; }
/** The sea, islands, a bridge, and the city all the way out. */
function farCity(x: CanvasRenderingContext2D, t: TimeOfDay): void {
  const A = AIR[t]; x.clearRect(0, 0, W, H); const y = at(0.2); const g = x.createLinearGradient(0, y, 0, at(5)); g.addColorStop(0, A.sea[0]); g.addColorStop(1, A.sea[1]); x.fillStyle = g; x.fillRect(0, y, W, H - y);
  for (let i = 0; i < 9; i++) { const u = rnd(i, 51) * W; const l = PX * (5 + rnd(i, 52) * 9); x.fillStyle = mixHex(A.land, A.haze, 0.5); x.beginPath(); x.moveTo(u - l, y + 3); x.quadraticCurveTo(u - l * 0.3, y - PY * (0.6 + rnd(i, 53)), u + l * 0.1, y - PY * 0.3); x.quadraticCurveTo(u + l * 0.6, y - PY * 0.8, u + l, y + 3); x.fill(); }
  for (let i = 0; i < 900; i++) { const v = rnd(i, 22); x.globalAlpha = 0.15 + rnd(i, 24) * 0.5; x.fillStyle = t === 'day' ? '#ffffff' : A.lit; x.fillRect(rnd(i, 21) * W, y + 2 + v * v * PY * 4, 3 + v * 16, 1.2); } x.globalAlpha = 1;
  for (let i = 0; i < 22; i++) { const v = 0.8 + rnd(i, 61) * 2.4; const u = rnd(i, 62) * W; const q = 3 + v * 2.4; x.fillStyle = t === 'night' ? '#fff0c4' : '#ffffff'; x.beginPath(); x.moveTo(u, at(v)); x.lineTo(u, at(v) - q * 1.5); x.lineTo(u + q, at(v)); x.fill(); x.fillRect(u - q * 0.5, at(v) + 1, q * 1.7, 1.6); }
  row(x, 5200, t, 0.72, 11, 90, 60, 330, 0.5, (d) => (d % 40) > 27); fog(x, 1.5, 4, A.haze, 0.35);
  // A long hanging bridge over the open water.
  const steel = mixHex(mixHex('#e2705f', A.tint, A.dim * 0.8), A.haze, 0.35); x.strokeStyle = x.fillStyle = steel; for (let k = 0; k < 4; k++) { const m = (33.5 + k * 40) * PX; const v = at(3.4); const a = PX * 3; x.fillRect(m - PX * 7.5, v, PX * 15, 4); for (const s of [-1, 1]) { x.fillRect(m + s * a - 5, v - 58, 4, 76); x.fillRect(m + s * a + 3, v - 58, 4, 76); x.fillRect(m + s * a - 5, v - 50, 12, 4); x.fillRect(m + s * a - 5, v - 28, 12, 4); } x.lineWidth = 2.4; x.beginPath(); x.moveTo(m - a, v - 56); x.quadraticCurveTo(m, v + 48, m + a, v - 56); x.moveTo(m - a, v - 56); x.quadraticCurveTo(m - a * 1.7, v - 6, m - PX * 7.5, v); x.moveTo(m + a, v - 56); x.quadraticCurveTo(m + a * 1.7, v - 6, m + PX * 7.5, v); x.stroke(); x.lineWidth = 1; for (let i = -9; i <= 9; i++) { const q = i / 9.5; x.beginPath(); x.moveTo(m + q * a, v); x.lineTo(m + q * a, v - 3 - 52 * q * q); x.stroke(); } if (t !== 'day') { x.fillStyle = A.lit; for (let i = -14; i <= 14; i++) x.fillRect(m + i * PX * 0.53, v - 3, 3, 3); x.fillStyle = steel; } }
  row(x, 3100, t, 0.5, 23, 80, 50, 300, 0.22, (d) => (d % 40) > 28.5 && (d % 40) < 38.5); fog(x, 3, 7, A.haze, 0.35);
  // The ground under the nearer rows: streets, and a park with a pond.
  x.fillStyle = mixHex(A.street, A.haze, 0.3); x.fillRect(0, at(7.4), W, H); row(x, 2000, t, 0.32, 37, 72, 40, 270, 0.1); fog(x, 5, 11, A.haze, 0.3);
  for (const m of [58, 138]) { x.fillStyle = mixHex(A.park, A.haze, 0.12); x.beginPath(); x.ellipse(m * PX, at(12.6), PX * 8, PY * 2.8, 0, 0, 7); x.fill(); x.fillStyle = mixHex(A.sea[1], '#ffffff', 0.15); x.beginPath(); x.ellipse((m + 1.5) * PX, at(12.4), PX * 2.4, PY * 0.7, 0, 0, 7); x.fill(); for (let i = 0; i < 130; i++) { const a = rnd(i, 91) * 6.28; const r = Math.sqrt(rnd(i, 92)); const q = 5 + rnd(i, 93) * 5; x.fillStyle = mixHex(mixHex(['#5f9a5c', '#7fb56a', '#9cc47a', '#e6a3b0'][i % 4]!, A.tint, A.dim), A.haze, 0.1); x.beginPath(); x.arc(m * PX + Math.cos(a) * r * PX * 8, at(12.6) + Math.sin(a) * r * PY * 2.8, q, 0, 7); x.fill(); } }
  row(x, 1300, t, 0.18, 47, 60, 30, 215, 0.12, (d) => [58, 138].some((m) => Math.abs(d - m) < 7.5));
}
/** Roofs and tall neighbours close by, with nothing behind them. */
function nearCity(x: CanvasRenderingContext2D, t: TimeOfDay): void {
  x.clearRect(0, 0, W, H); const A = AIR[t]; row(x, 820, t, 0.08, 59, 58, 20, 236, 0.55, (d) => rnd(Math.floor(d / 7), 77) < 0.3);
  // The streets at the foot of her tower, and the roofs along them.
  x.fillStyle = mixHex(A.street, A.haze, 0.12); x.fillRect(0, at(25), W, H); row(x, 470, t, 0.06, 71, 54, 24, 120, 0.16); x.fillStyle = mixHex(A.street, A.tint, A.dim * 0.4); x.fillRect(0, at(37), W, H);
  for (let i = 0; i < 260; i++) { x.fillStyle = t === 'day' ? ['#ffffff', '#f2c14e', '#d95f5f', '#5f8fc0'][i % 4]! : i % 3 ? '#fff0b8' : '#ff8f7a'; x.fillRect(rnd(i, 81) * W, at(37.6 + (i % 4) * 0.8), 9, 5); } row(x, 290, t, 0.05, 83, 46, 10, 62, 0.1); fog(x, 30, 47, A.haze, 0.5);
}
/** Long soft clouds, painted once: they are tinted by the time of day. */
function clouds(): HTMLCanvasElement {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 256; const x = c.getContext('2d')!; for (let i = 0; i < 7; i++) { const u = i * 146 + rnd(i, 1) * 60; const v = 90 + rnd(i, 2) * 90; const l = 60 + rnd(i, 3) * 90;
    for (let j = 0; j < 26; j++) { const a = rnd(i * 30 + j, 4) * 2 - 1; const r = (1 - Math.abs(a) ** 1.6) * (16 + rnd(i * 30 + j, 5) * 26) + 6; const px = u + a * l; const py = v - r * 0.4 + rnd(i * 30 + j, 6) * 8; for (const o of [-1024, 0, 1024]) { const g = x.createRadialGradient(px + o, py, 0, px + o, py, r); g.addColorStop(0, 'rgba(255,255,255,.75)'); g.addColorStop(0.6, 'rgba(255,255,255,.4)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(px + o - r, py - r, r * 2, r * 2); } } } return c;
}
const vert = 'varying vec3 vW; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }';
const frag = /* glsl */ `
uniform sampler2D uFar, uNear, uCloud, uShip; uniform vec3 uTop, uMid, uLow, uPuff, uSunCol; uniform vec3 uSunAt; uniform float uTime, uNight, uEye, uFront; uniform vec4 uShipAt; varying vec3 vW;
float h1(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
void main() {
  // The eye goes left and right with the camera, but stays at the height of someone who stands in the room.
  vec3 e = vec3(cameraPosition.x, uEye, uFront); vec3 d = vW - e; float flat_ = length(d.xz); float az = degrees(atan(d.x, -d.z)); float el = degrees(atan(d.y, flat_)); float move = e.x;
  float k = clamp(el / 30.0, 0.0, 1.0); vec3 c = mix(uLow, uMid, smoothstep(0.0, 0.42, k)); c = mix(c, uTop, smoothstep(0.35, 1.0, k));
  vec2 s = vec2(az - uSunAt.x, el - uSunAt.y); float r = length(s); c += uSunCol * (exp(-r * 0.16) * 0.5 + exp(-r * 0.75) * 0.5) * uSunAt.z; if (uNight > 0.8) { float m = (1.0 - smoothstep(1.9, 2.1, r)); vec2 q = s - vec2(-0.9, 0.5); c = mix(c, vec3(1.0, 0.97, 0.87), m * mix(0.35, 1.0, smoothstep(1.7, 2.0, length(q)))); vec2 g = vec2(az, el) * 1.6; vec2 i = floor(g); float st = h1(i); vec2 f = fract(g) - 0.5 - (vec2(h1(i + 3.1), h1(i + 7.7)) - 0.5) * 0.7; c += vec3(1.0, 0.95, 0.85) * step(0.72, st) * (1.0 - smoothstep(0.02, 0.09, length(f))) * (0.55 + 0.45 * sin(uTime * (1.0 + st * 2.0) + st * 40.0)) * smoothstep(2.0, 9.0, el); }
  else c = mix(min(c, 1.0), vec3(1.0, 0.97, 0.84), 1.0 - smoothstep(2.2, 2.6, r));
  // High clouds.
  float a = texture2D(uCloud, vec2((az + move * 0.15) / 74.0 + uTime * 0.0011, 1.0 - (el - 7.0) / 15.0)).a * step(7.0, el) * step(el, 22.0); c = mix(c, uPuff, a * 0.8);
  // The far city, then the near one: the closer, the more it slides by as she walks.
  vec2 u = vec2((az + move * 0.35) / ${ROUND}.0 + 0.5, (el + ${BELOW}.0) / ${ABOVE + BELOW}.0); vec4 f = texture2D(uFar, u); float edge = step(el, ${ABOVE}.0); float lamp = smoothstep(0.24, 0.4, f.r - f.b) * smoothstep(0.7, 0.9, f.r) * uNight; f.rgb *= 1.0 + lamp * 0.22 * sin(uTime * 1.7 + h1(floor(u * vec2(900.0, 200.0))) * 40.0); c = mix(c, f.rgb / max(f.a, 0.01), f.a * edge);
  // Clouds far below the window, over the streets.
  float b = texture2D(uCloud, vec2((az + move * 0.6) / 58.0 - uTime * 0.0032, (el + 16.5) / 9.0)).a * step(-16.5, el) * step(el, -7.5); c = mix(c, uPuff, b * 0.62);
  vec4 n = texture2D(uNear, vec2((az + move * 1.0) / ${ROUND}.0 + 0.31, u.y)); lamp = smoothstep(0.24, 0.4, n.r - n.b) * smoothstep(0.7, 0.9, n.r) * uNight; n.rgb *= 1.0 + lamp * 0.2 * sin(uTime * 1.3 + h1(floor(u * vec2(700.0, 160.0))) * 40.0); c = mix(c, n.rgb / max(n.a, 0.01), n.a * edge);
  b = texture2D(uCloud, vec2((az + move * 1.5) / 80.0 - uTime * 0.0062 + 0.4, (el + 24.0) / 10.0)).a * step(-24.0, el) * step(el, -14.0); c = mix(c, uPuff, b * 0.75);
  if (uShipAt.z > 0.0) { vec2 q = (vec2(az + move * 0.8, el) - uShipAt.xy) / vec2(uShipAt.z * 2.0, uShipAt.z); if (abs(q.x) < 0.5 && abs(q.y) < 0.5) { vec4 v = texture2D(uShip, vec2(q.x * uShipAt.w, q.y) + 0.5); c = mix(c, v.rgb / max(v.a, 0.01) * mix(vec3(1.0), vec3(0.72, 0.7, 0.9), uNight), v.a); } }
  // A soft shine across the glass.
  float g = vW.x * 0.6 + vW.y * 0.9 + vW.z * 0.6; c += 0.035 * smoothstep(0.35, 0.5, fract(g * 0.23)) * (1.0 - smoothstep(0.6, 0.75, fract(g * 0.23))) * (1.0 - uNight * 0.6);
  gl_FragColor = vec4(c, 1.0);
}`;
const LOOK = {
  day: { top: '#4f9fe0', mid: '#9fd2f2', low: '#eaf4f2', puff: '#ffffff', sun: '#fff3cf', at: [24, 17, 0.8], night: 0 },
  sunset: { top: '#6a68b8', mid: '#ef8fa0', low: '#ffd9a0', puff: '#ffc9b4', sun: '#ffc27a', at: [-15, 5.5, 1.15], night: 0.35 },
  night: { top: '#0b1140', mid: '#232a6c', low: '#5b5599', puff: '#4c5598', sun: '#aab6f0', at: [17, 16, 0.45], night: 1 },
} as const;

/** One material for every window and for the open air behind the balcony. Its pictures are painted when the place opens, and again when the time of day changes. */
export class HighSky {
  readonly mat: THREE.ShaderMaterial; private far = canvas(); private near = canvas(); private maps: THREE.CanvasTexture[]; private time: TimeOfDay | null = null; private ship: { t: number; dir: number } | null = null; private wait = 14;
  /** `eye`: how high she stands. `front`: how far before the room the eye is. `badge` draws what is on the airship, on 256 × 128. */
  constructor(o: { eye?: number; front?: number; badge?: (x: CanvasRenderingContext2D) => void } = {}) {
    const ship = document.createElement('canvas'); ship.width = 256; ship.height = 128; const x = ship.getContext('2d')!; o.badge?.(x); const map = (c: HTMLCanvasElement, wrap = true): THREE.CanvasTexture => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.premultiplyAlpha = true; if (wrap) t.wrapS = THREE.RepeatWrapping; t.anisotropy = 4; return t; };
    this.maps = [map(this.far[0]), map(this.near[0]), map(clouds()), map(ship, false)]; const [a, b, c, d] = this.maps; const col = (): THREE.IUniform => ({ value: new THREE.Color() });
    this.mat = new THREE.ShaderMaterial({ vertexShader: vert, fragmentShader: frag, uniforms: { uFar: { value: a }, uNear: { value: b }, uCloud: { value: c }, uShip: { value: d }, uTop: col(), uMid: col(), uLow: col(), uPuff: col(), uSunCol: col(), uSunAt: { value: new THREE.Vector3() }, uTime: world.uTime, uNight: { value: 0 }, uEye: { value: o.eye ?? 2.3 }, uFront: { value: o.front ?? 6 }, uShipAt: { value: new THREE.Vector4(0, 0, 0, 1) } } });
  }
  look(t: TimeOfDay): void {
    if (t === this.time) return; this.time = t; farCity(this.far[1], t); nearCity(this.near[1], t); this.maps[0]!.needsUpdate = this.maps[1]!.needsUpdate = true; const l = LOOK[t]; const u = this.mat.uniforms; for (const [k, v] of [['uTop', l.top], ['uMid', l.mid], ['uLow', l.low], ['uPuff', l.puff], ['uSunCol', l.sun]] as const) { const q = new THREE.Color().setStyle(v, THREE.LinearSRGBColorSpace); u[k]!.value.copy(q); } u.uSunAt!.value.set(...l.at); u.uNight!.value = l.night;
  }
  /** Send the airship past, or bring it now. */
  fly(): void { this.ship ??= { t: 0, dir: Math.random() < 0.5 ? -1 : 1 }; }
  get flying(): boolean { return !!this.ship; }
  update(dt: number): void {
    const v = this.mat.uniforms.uShipAt!.value as THREE.Vector4; if (!this.ship) { v.z = 0; if ((this.wait -= dt) < 0) { this.wait = 60 + Math.random() * 50; this.fly(); } return; } const s = this.ship; s.t += dt / 34; const k = s.dir * (s.t * 2 - 1); v.set(k * 62, 5.2 + Math.sin(s.t * 9) * 0.5, 7, -s.dir); if (s.t > 1) this.ship = null;
  }
  dispose(): void { for (const m of this.maps) m.dispose(); for (const [c] of [this.far, this.near]) c.width = c.height = 1; this.mat.dispose(); }
}
/** The airship: a round balloon with a small cabin, and what `mark` draws in the middle of it. */
export function airship(x: CanvasRenderingContext2D, col: string, deep: string, mark: (x: CanvasRenderingContext2D, left: number, top: number, size: number) => void): void {
  const g = x.createLinearGradient(0, 14, 0, 98); g.addColorStop(0, mixHex(col, '#ffffff', 0.45)); g.addColorStop(0.45, col); g.addColorStop(1, deep); x.fillStyle = deep; x.beginPath(); x.moveTo(38, 56); x.lineTo(8, 24); x.lineTo(34, 30); x.lineTo(56, 48); x.moveTo(38, 60); x.lineTo(8, 92); x.lineTo(34, 86); x.lineTo(56, 68); x.fill();
  x.fillStyle = g; x.beginPath(); x.ellipse(138, 58, 108, 42, 0, 0, 7); x.fill(); x.strokeStyle = mixHex(col, '#ffffff', 0.6); x.lineWidth = 2; x.globalAlpha = 0.6; for (const r of [16, 30]) { x.beginPath(); x.ellipse(138, 58, 107, r, 0, 0, 7); x.stroke(); } x.globalAlpha = 1; x.fillStyle = '#fffaf2'; x.beginPath(); x.roundRect(112, 98, 56, 18, 8); x.fill(); x.fillStyle = '#ffd98a'; for (let i = 0; i < 4; i++) x.fillRect(119 + i * 11, 102, 7, 7); mark(x, 108, 26, 62);
}
