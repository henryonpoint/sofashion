import * as THREE from 'three';
import { palettes, type Look } from '../game/look';
import { LIGHT, VERT_END } from './girl';
import { mix } from './paint';

/** Nail shapes: how long they are, and how wide at each point from the cuticle (0) to the tip (1). */
const round = (t: number, k: number): number => Math.sqrt(Math.max(0, 1 - Math.pow(Math.max(0, (t - k) / (1 - k)), 2.4)));
const SHAPES: { len: number; tip: (t: number) => number }[] = [
  { len: 2.3, tip: (t) => round(t, 0.55) },
  { len: 3.0, tip: (t) => round(t, 0.68) },
  { len: 3.6, tip: (t) => (1 - 0.34 * Math.pow(t, 2.2)) * round(t, 0.6) },
  { len: 3.0, tip: (t) => 1.02 * round(t, 0.93) },
  { len: 3.9, tip: (t) => (1 - 0.42 * Math.pow(Math.max(0, (t - 0.35) / 0.65), 1.3)) * round(t, 0.95) },
];
const CW = 128; const CH = 256;
type C = CanvasRenderingContext2D;
const blob = (c: C, x: number, y: number, r: number): void => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
const heart = (c: C, x: number, y: number, r: number): void => { c.beginPath(); c.moveTo(x, y + r); c.bezierCurveTo(x - r * 1.9, y - r * 0.2, x - r * 0.9, y - r * 1.4, x, y - r * 0.45); c.bezierCurveTo(x + r * 0.9, y - r * 1.4, x + r * 1.9, y - r * 0.2, x, y + r); c.fill(); };
const star = (c: C, x: number, y: number, r: number, n = 5, k = 0.45): void => { c.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i / n * Math.PI - Math.PI / 2; const q = i % 2 ? r * k : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.fill(); };
const flower = (c: C, x: number, y: number, r: number, col: string): void => { c.fillStyle = col; for (let i = 0; i < 5; i++) blob(c, x + Math.cos(i * 1.257 - 0.4) * r * 0.62, y + Math.sin(i * 1.257 - 0.4) * r * 0.62, r * 0.45); c.fillStyle = '#ffc93c'; blob(c, x, y, r * 0.3); };
const RAINBOW = ['#ff8fb0', '#ffb36b', '#ffe07a', '#8fdcb0', '#8fc8ff'];
const fade = (c: C, a: string, b: string, y0: number, y1: number): void => { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, b); g.addColorStop(1, a); c.fillStyle = g; c.fillRect(0, 0, CW, CH); };

/** One painted nail: the tip is at the top, the cuticle at the bottom. `f` is the finger, 0 is the thumb. */
export function paintNail(c: C, l: Look, f: number): void {
  const a = palettes.nail[l.nails]!; const b = palettes.nail[l.nailCol2]!; const art = l.nailArt; const long = SHAPES[l.nailShape]!.len; const px = CH / long / 2 * 0.98; const mid = CW / 2;
  let q = 77 + f * 131; const r = (): number => { q = (q * 16807) % 2147483647; return q / 2147483647; };
  const smile = (h: number, col: string): void => { c.fillStyle = col; c.beginPath(); c.moveTo(-4, -4); c.lineTo(CW + 4, -4); c.lineTo(CW + 4, h * 1.35); c.quadraticCurveTo(mid, h * 0.55, -4, h * 1.35); c.fill(); };
  c.fillStyle = art === 6 ? RAINBOW[f]! : a; c.fillRect(0, 0, CW, CH);
  if (art === 1) smile(px * 1.15, b);
  if (art === 2) fade(c, a, b, 0, CH * 0.72);
  if (art === 3) { for (let i = 0; i < 260; i++) { const y = CH * Math.pow(r(), 1.35); c.fillStyle = [mix(b, '#ffffff', 0.55), '#fff4d6', mix(a, '#ffffff', 0.6), b][i % 4]!; star(c, r() * CW, y, 1.6 + r() * 3.4, 4, 0.5); } }
  if (art === 4) { c.fillStyle = b; if (f === 3 || f === 0) heart(c, mid, CH * 0.42, px * 0.8); else for (const [x, y] of [[0.30, 0.22], [0.68, 0.42], [0.34, 0.66]] as const) heart(c, x * CW, y * CH, px * 0.34); }
  if (art === 5) { if (f === 3 || f === 1) { flower(c, mid * 0.72, CH * 0.36, px * 0.62, b); flower(c, mid * 1.42, CH * 0.62, px * 0.42, b); } else { flower(c, mid * 1.2, CH * 0.28, px * 0.46, b); } }
  if (art === 7) { fade(c, mix(a, '#ffffff', 0.12), mix(a, '#141030', 0.45), 0, CH); c.fillStyle = b; for (let i = 0; i < 9; i++) star(c, 14 + r() * (CW - 28), CH * (0.06 + 0.8 * r()), 3 + r() * 5, 4, 0.32); if (f === 3) { c.beginPath(); c.arc(mid, CH * 0.4, px * 0.46, 0.6, 5.0); c.arc(mid + px * 0.24, CH * 0.4 - px * 0.12, px * 0.36, 4.6, 0.95, true); c.fill(); } }
  if (art === 8) { c.strokeStyle = b; c.lineCap = 'round'; for (const [o, w] of [[0, 13], [0.2, 7], [-0.24, 9]] as const) { c.lineWidth = w; c.beginPath(); for (let i = 0; i <= 40; i++) { const t = i / 40; c.lineTo(mid + CW * (o + (f % 2 ? -1 : 1) * 0.30 * Math.sin(t * 5.4 + o * 3)), t * CH); } c.stroke(); } }
  if (art === 9) { const k = CW / 4; c.fillStyle = b; for (let y = 0; y * k < CH; y++) for (let x = y % 2; x < 4; x += 2) c.fillRect(x * k, y * k, k, k); }
  if (art === 10) { c.lineCap = 'round'; for (let i = 0; i < 5; i++) { const x0 = r() * CW; const s = r() * 3; for (const [w, al] of [[13, 0.16], [6, 0.25], [1.8, 0.8]] as const) { c.globalAlpha = al; c.strokeStyle = b; c.lineWidth = w; c.beginPath(); for (let k = 0; k <= 24; k++) { const t = k / 24; c.lineTo(x0 + (t - 0.5) * CW * 0.9 + Math.sin(t * 9 + s) * 11 + Math.sin(t * 23 + i) * 4, t * CH); } c.stroke(); } } c.globalAlpha = 1; }
  if (art === 11) { const g = c.createLinearGradient(0, 0, CW, CH * 0.5); [[0, mix(a, '#ffd9ec', 0.5)], [0.25, mix(a, '#ffffff', 0.75)], [0.45, mix(a, '#bfe3ff', 0.55)], [0.62, mix(a, '#fff6d6', 0.6)], [0.8, mix(a, '#e3c9ff', 0.55)], [1, mix(a, '#ffffff', 0.5)]].forEach(([t, k]) => g.addColorStop(t as number, k as string)); c.fillStyle = g; c.fillRect(0, 0, CW, CH); }
  if (art === 12) { smile(px * 1.05, b); for (let i = 0; i < 7; i++) { const x = CW * (i + 0.5) / 7; const y = px * (1.42 - 0.56 * (1 - Math.pow((i - 3) / 3.5, 2))) + 6; c.fillStyle = mix(b, '#a06a80', 0.45); blob(c, x + 1, y + 2, 8.5); c.fillStyle = mix(b, '#ffffff', 0.6); blob(c, x, y, 7.5); } }
}
/** The same design in broad strokes, for the small nails on her body: `t` runs from the cuticle to the tip. */
export function nailColor(l: Look, f: number, t: number): string {
  const a = palettes.nail[l.nails]!; const b = palettes.nail[l.nailCol2]!;
  if (l.nailArt === 1 || l.nailArt === 12) return t > 0.62 ? b : a;
  if (l.nailArt === 2 || l.nailArt === 7) return mix(a, b, t * t);
  if (l.nailArt === 6) return RAINBOW[f % 5]!;
  if (l.nailArt === 11) return mix(a, '#ffffff', 0.45);
  return l.nailArt === 0 ? a : mix(a, b, 0.2);
}
/** Finds the ten nails among the body's points: which finger each point is on, and how near the tip it is. */
export function findNails(pos: ArrayLike<number>, slots: Uint8Array, slot: number, skin: number): Map<number, [finger: number, t: number]> {
  const sets: { c: THREE.Vector3; i: number[] }[] = []; const v = new THREE.Vector3(); const out = new Map<number, [number, number]>(); let last = -9;
  // each nail was sculpted on its own, so its points sit next to each other in the list
  for (let i = 0; i < slots.length; i++) if (slots[i] === slot) { v.set(pos[i * 3]!, pos[i * 3 + 1]!, pos[i * 3 + 2]!); let s = sets.at(-1); if (!s || i !== last + 1 || s.c.clone().divideScalar(s.i.length).distanceTo(v) > 0.014) { s = { c: new THREE.Vector3(), i: [] }; sets.push(s); } s.c.add(v); s.i.push(i); last = i; }
  const hands = [-1, 1].map((sd) => { const c = new THREE.Vector3(); let n = 0; const m = new THREE.Vector3(); let k = 0; for (const s of sets) { const q = s.c.clone().divideScalar(s.i.length); if (q.x * sd > 0) { m.add(q); k++; } } m.divideScalar(Math.max(1, k)); for (let i = 0; i < slots.length; i++) if (slots[i] === skin) { v.set(pos[i * 3]!, pos[i * 3 + 1]!, pos[i * 3 + 2]!); if (v.distanceTo(m) < 0.09) { c.add(v); n++; } } return c.divideScalar(Math.max(1, n)); });
  sets.forEach((s, f) => { const c = s.c.divideScalar(s.i.length); const d = c.clone().sub(hands[c.x < 0 ? 0 : 1]!).normalize(); const q = s.i.map((i) => v.set(pos[i * 3]!, pos[i * 3 + 1]!, pos[i * 3 + 2]!).sub(c).dot(d)); const lo = Math.min(...q); const hi = Math.max(...q); s.i.forEach((i, k) => out.set(i, [(f + 1) % 5, (q[k]! - lo) / (hi - lo)])); });
  return out;
}

interface Head { n: number; t: number; lo: number[]; hi: number[]; nails: { p: number[]; d: number[]; u: number[]; w: number }[] }
/** Two hands resting on a cushion, for choosing nails close up. */
export class Hands {
  readonly group = new THREE.Group();
  private canvas = document.createElement('canvas'); private tex: THREE.CanvasTexture; private nails = new THREE.BufferGeometry(); private skin: { value: THREE.Color } = { value: new THREE.Color() }; private last = '';
  static async load(get: (f: string) => Promise<Response>): Promise<Hands> { return new Hands(await (await get('hand.bin')).arrayBuffer()); }
  private constructor(b: ArrayBuffer) {
    const hl = new Uint32Array(b, 0, 1)[0]!; const h = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, hl))) as Head; this.head = h; let at = 4 + hl;
    const q = new Uint16Array(b, at, h.n * 3); at += h.n * 6 + ((4 - (h.n * 6) % 4) % 4); const pos = new Float32Array(h.n * 3); for (let i = 0; i < pos.length; i++) pos[i] = h.lo[i % 3]! + (h.hi[i % 3]! - h.lo[i % 3]!) * q[i]! / 65535;
    const idx = new Uint16Array(b, at, h.t); at += h.t * 2; const nr = new Int8Array(b, at, h.n * 3); at += h.n * 3; const tint = new Uint8Array(b, at, h.n * 3); at += h.n * 3; const ao = new Uint8Array(b, at, h.n);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(Float32Array.from(nr, (v) => v / 127), 3)); g.setAttribute('tint', new THREE.BufferAttribute(Float32Array.from(tint, (v) => v / 255), 3)); g.setAttribute('ao', new THREE.BufferAttribute(Float32Array.from(ao, (v) => v / 255), 1)); g.setIndex(new THREE.BufferAttribute(idx, 1));
    const flat = (col: { value: THREE.Color }, sk: number): THREE.ShaderMaterial => new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { col }, vertexShader: `attribute vec3 tint; attribute float ao; varying vec3 vC,vN,vW; varying float vA; void main(){ vC=tint; vA=ao; vec3 p=position; ${VERT_END} }`, fragmentShader: `precision highp float; uniform vec3 col; varying vec3 vC,vN,vW; varying float vA; ${LIGHT} void main(){ vec3 N=normalize(vN),V=normalize(cameraPosition-vW),H=normalize(L+V); vec3 base=lin(col*vC); float ao=vA; vec3 c=lit(base,N,ao,mix(.55,1.,ao),${sk.toFixed(1)}); c+=pow(max(0.,dot(N,H)),30.)*.07; c+=rimOf(N,V)*base*vec3(1.1,.8,.75)*ao*.5; gl_FragColor=vec4(film(c),1.); }` });
    const hand = new THREE.Mesh(g, flat(this.skin, 1));
    this.canvas.width = CW * 5; this.canvas.height = CH; this.tex = new THREE.CanvasTexture(this.canvas); this.tex.colorSpace = THREE.NoColorSpace; this.tex.anisotropy = 4;
    const shiny = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { map: { value: this.tex } }, vertexShader: `varying vec2 vU; varying vec3 vN,vW; void main(){ vU=uv; vec3 p=position; ${VERT_END} }`, fragmentShader: `precision highp float; uniform sampler2D map; varying vec2 vU; varying vec3 vN,vW; ${LIGHT} void main(){ vec3 N=normalize(vN),V=normalize(cameraPosition-vW),H=normalize(L+V); if(dot(N,V)<0.)N=-N; vec2 e=vec2(fract(vU.x*5.),vU.y); float rim=smoothstep(.0,.10,e.x)*smoothstep(1.,.90,e.x)*smoothstep(0.,.05,e.y); vec3 base=lin(texture2D(map,vU).rgb); vec3 c=lit(base,N,mix(.62,1.,rim),1.,0.); vec3 R=reflect(-V,N); float win=smoothstep(.50,.62,R.y)*smoothstep(.98,.86,R.y)*smoothstep(-.62,-.40,R.x)*smoothstep(.16,-.02,R.x); c+=win*.42+pow(max(0.,dot(N,H)),120.)*.5; gl_FragColor=vec4(film(c),1.); }` });
    const plates = new THREE.Mesh(this.nails, shiny); plates.frustumCulled = false;
    const one = new THREE.Group(); one.add(hand, plates); const two = one.clone(); two.scale.x = -1;
    one.position.set(-0.105, 0, 0.01); one.rotation.z = 0.10; two.position.set(0.105, 0, 0.01); two.rotation.z = -0.10; one.scale.set(0.132, 0.132, 0.132); two.scale.set(-0.132, 0.132, 0.132);
    // the cushion and a folded towel
    const soft = (geo: THREE.BufferGeometry, c: string, x: number, y: number, z: number): void => { const n = geo.getAttribute('position').count; const P = geo.getAttribute('position'); const a = new Float32Array(n); for (let i = 0; i < n; i++) { let k = 1; for (const s of [-1, 1]) { const dx = (P.getX(i) + x - s * 0.108) / 0.10; const dy = (P.getY(i) + y + 0.02) / 0.15; k -= 0.34 * Math.exp(-dx * dx - dy * dy); } a[i] = k; } geo.setAttribute('ao', new THREE.BufferAttribute(a, 1)); geo.setAttribute('tint', new THREE.BufferAttribute(new Float32Array(n * 3).fill(1), 3)); const m = new THREE.Mesh(geo, flat({ value: new THREE.Color(c) }, 0)); m.position.set(x, y, z); this.group.add(m); };
    const pillow = (w: number, hh: number, d: number, k = 4): THREE.BufferGeometry => { const p = new THREE.SphereGeometry(1, 64, 48); const a = p.getAttribute('position'); const sq = (v: number): number => Math.sign(v) * Math.pow(Math.abs(v), 2 / k); for (let i = 0; i < a.count; i++) a.setXYZ(i, sq(a.getX(i)) * w, sq(a.getY(i)) * hh, a.getZ(i) * d); p.computeVertexNormals(); return p; };
    soft(pillow(0.250, 0.150, 0.045), '#ffb9d2', 0, 0.045, -0.062); soft(pillow(0.262, 0.052, 0.040, 6), '#fff8f4', 0, -0.135, -0.030);
    this.group.add(one, two); this.group.position.set(0, 1.2, 0);
  }
  private head: Head;
  set(l: Look): void {
    this.skin.value.set(palettes.skin[l.skin]!); const k = [l.nails, l.nailArt, l.nailCol2, l.nailShape].join(); if (k === this.last) return; this.last = k;
    const c = this.canvas.getContext('2d')!; for (let f = 0; f < 5; f++) { c.save(); c.translate(f * CW, 0); c.beginPath(); c.rect(0, 0, CW, CH); c.clip(); paintNail(c, l, f); c.restore(); } this.tex.needsUpdate = true;
    const S = SHAPES[l.nailShape]!; const X = 12; const Y = 22; const pos: number[] = []; const uv: number[] = []; const idx: number[] = [];
    this.head.nails.forEach((n, f) => {
      const d = new THREE.Vector3().fromArray(n.d); const u = new THREE.Vector3().fromArray(n.u); const s = new THREE.Vector3().crossVectors(d, u); const o = new THREE.Vector3().fromArray(n.p); const w = n.w; const v0 = pos.length / 3; const len = S.len * w; const v = new THREE.Vector3();
      for (let j = 0; j <= Y; j++) for (let i = 0; i <= X; i++) {
        const t = 1 - Math.pow(1 - j / Y, 1.5); const e = i / X * 2 - 1; const cut = t < 0.24 ? Math.sqrt(1 - Math.pow(1 - t / 0.24, 2.6)) : 1; const x = e * w * cut * S.tip(t);
        const back = t * len; const low = 0.028 * w * Math.pow(back / w, 2); v.copy(o).addScaledVector(s, x).addScaledVector(d, back - w * 1.25).addScaledVector(u, 0.20 * w - (x * x) / w * 0.46 - low - (t < 0.08 ? (1 - t / 0.08) * 0.10 * w : 0));
        pos.push(v.x, v.y, v.z); uv.push((f + 0.5 + x / w * 0.48) / 5, t);
        if (i < X && j < Y) { const a = v0 + j * (X + 1) + i; idx.push(a, a + 1, a + X + 1, a + 1, a + X + 2, a + X + 1); }
      }
    });
    const g = this.nails; g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  }
}
