import * as THREE from 'three';
import { sfx, tone } from '../../../audio/sfx';
import { rgb, type Mold } from '../../drive/mesh';
import type { Play } from '../../play';
import { D, many } from '../../rides/kit';
import { HOT, LOW, mix, skin, type P3 } from './land';

/** The mud pots: eight bowls of thick warm mud. Every bubble that bursts has its note. */
export interface Pot { x: number; z: number; r: number; note: number; col: string }
/** A scale in which everything sounds well together. */
const N = [262, 294, 330, 392, 440, 523, 587, 659]; const COL = ['#cbb3ae', '#d9bfa8', '#b9aab2', '#e0c2b4', '#c4b09a', '#d3b3b6', '#b7a7a0', '#dcc7b0'];
export const POTS: Pot[] = ([[-20.2, -7.4, 1.05], [-18.1, -5.9, 0.82], [-17.6, -9, 1.15], [-15.8, -7, 0.95], [-14.9, -9.9, 0.95], [-14, -5.8, 0.72], [-13.1, -7.9, 0.85], [-12.2, -6, 0.62]] as const).map(([x, z, r], i) => ({ x, z, r, note: N[i]!, col: COL[i]! }));
export const MID: P3 = [-16.2, LOW, -7.3];
/** The bowls with their cracked rims. */
export function mudland(m: Mold): void {
  for (const [i, q] of POTS.entries()) { const [a, b] = [rgb(q.col), rgb('#efe2d4')]; const R = [q.r * 1.75, q.r * 1.42, q.r * 1.16, q.r * 1.02, q.r * 0.93]; const H = [-0.03, 0.1, 0.26, 0.24, 0.06]; const n = 22; skin(m, n, 4, (e, j) => { const k = 4 - j; const t = e / n * 2 * Math.PI; const r = R[k]! * (1 + 0.05 * Math.sin(t * 5 + i) + 0.03 * Math.sin(t * 9 + i * 2)); return [q.x + Math.sin(t) * r, LOW + H[k]! + (k && k < 4 ? 0.035 * Math.sin(t * 6 + i * 3) : 0), q.z + Math.cos(t) * r]; }, (e, j) => mix(b, a, j === 0 ? 1 : 0.35 + 0.25 * Math.sin(e * 1.9 + j)), true, HOT);
    // Small splats around, dried in the sun.
    for (let k = 0; k < 7; k++) { const t = k * 2.4 + i; const r = q.r * (1.6 + (k % 3) * 0.22); m.ball(0.1 + (k % 3) * 0.04, 0.035, 0.09, q.x + Math.sin(t) * r, LOW + 0.03, q.z + Math.cos(t) * r, q.col, 6, { half: true }); } }
}
const M = new THREE.Matrix4(); const V = new THREE.Vector3(); const Q = new THREE.Quaternion(); const K = new THREE.Vector3(); const HIDE = new THREE.Matrix4().makeScale(0, 0, 0);
export class Mud {
  private lid; private mat: THREE.ShaderMaterial; private ring = POTS.map(() => new THREE.Vector4(9, 0, 0, 0)); private s = POTS.map((_, i) => ({ t: -1 - (i * 1.37) % 4, big: 0, loud: false, dx: 0, dz: 0 })); private blobs: { p: THREE.Vector3; v: THREE.Vector3; t: number; c: number }[] = []; private drop; /** Only sings when she is near enough. */ near = false; onPlop: ((i: number) => void) | null = null; lit = -1;
  constructor(readonly g: Play) {
    const P: number[] = []; const L: number[] = []; const C: number[] = []; const id: number[] = []; for (const [i, q] of POTS.entries()) { const c = new THREE.Color(q.col); for (const [u, v] of [[-1, 1], [1, 1], [1, -1], [-1, 1], [1, -1], [-1, -1]] as const) { P.push(q.x + u * q.r, LOW + 0.13, q.z + v * q.r); L.push(u, v); C.push(c.r, c.g, c.b); id.push(i); } } const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); b.setAttribute('l', new THREE.Float32BufferAttribute(L, 2)); b.setAttribute('c', new THREE.Float32BufferAttribute(C, 3)); b.setAttribute('i', new THREE.Float32BufferAttribute(id, 1)); 
    this.mat = g.keep(new THREE.ShaderMaterial({ uniforms: { uTime: { value: 0 }, amb: { value: new THREE.Color(1, 1, 1) }, r: { value: this.ring }, lit: { value: -1 } }, vertexShader: 'attribute vec2 l; attribute vec3 c; attribute float i; varying vec2 v; varying vec3 k; varying float n; void main(){ v=l; k=c; n=i; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }', fragmentShader: `uniform float uTime,lit; uniform vec3 amb; uniform vec4 r[8]; varying vec2 v; varying vec3 k; varying float n; void main(){ float d=length(v); if(d>1.) discard; int j=int(n+.5); vec4 q=vec4(9.,0.,0.,0.); for(int e=0;e<8;e++) if(e==j) q=r[e]; vec2 o=v-q.yz; float f=length(o); float w=sin(f*17.-q.x*9.)*exp(-abs(f-q.x*.62)*7.)*exp(-q.x*1.1)*1.6; float sw=sin(v.x*5.+sin(v.y*4.+uTime*.5+n)*1.3+uTime*.3)*sin(v.y*5.5-uTime*.27+n); vec3 c=k*(.93+.07*sw+w*.2-.24*smoothstep(.72,1.,d)); c+=vec3(.16)*smoothstep(.75,.95,sw)*smoothstep(.95,.6,d); if(abs(n-lit)<.5) c=mix(c,vec3(1.,.86,.55),.42+.16*sin(uTime*7.)); gl_FragColor=vec4(c*amb,1.); }` }));
    const o = g.add(new THREE.Mesh(b, this.mat)); o.frustumCulled = false;
    this.lid = POTS.map((q) => many(g, [D(0.5, 0.52, 0.5, 0, 0, 0, q.col, 16), { s: 'ball', d: [0.09, 0.13, 0.03], p: [-0.17, 0.3, 0.33], e: [-38, -26, 24], c: '#fff8f0', n: 7, g: 'glow' }], 1, [q.x, LOW, q.z], 1.5)); this.drop = many(g, [{ s: 'ball', d: [0.075, 0.075, 0.075], p: [0, -0.07, 0], c: '#cdb4ac', n: 7 }], 40, MID, 9); g.p.leave(() => { this.onPlop = null; });
  }
  /** A bubble comes up here and bursts, sooner when she asks for it. */
  poke(i: number): void { const s = this.s[i]!; if (s.t >= 0 && s.loud) return; s.loud = true; s.big = 1; if (s.t < 0) { s.t = 0.28; const a = Math.random() * 6.28; s.dx = Math.sin(a) * 0.22; s.dz = Math.cos(a) * 0.22; } else s.t = Math.max(s.t, 0.5); }
  hit(r: THREE.Ray): number { let b = -1; let d = 1e9; for (const [i, q] of POTS.entries()) { const e = r.distanceToPoint(V.set(q.x, LOW + 0.2, q.z)) / (q.r + 0.25); if (e < 1.15 && e < d) { d = e; b = i; } } return b; }
  private plop(i: number): void {
    const s = this.s[i]!; const q = POTS[i]!; this.ring[i]!.set(0, s.dx, s.dz, 1); const p = V.set(q.x + s.dx * q.r, LOW + 0.3, q.z + s.dz * q.r); const n = s.loud ? 7 : 3; for (let k = 0; k < n; k++) { const a = Math.random() * 6.28; this.blobs.push({ p: p.clone(), v: new THREE.Vector3(Math.sin(a) * (0.35 + Math.random() * 0.5), (s.loud ? 2.4 : 1.5) + Math.random() * 1, Math.cos(a) * (0.35 + Math.random() * 0.4)), t: 0, c: 0.6 + Math.random() * 0.7 }); } if (this.blobs.length > 40) this.blobs.splice(0, this.blobs.length - 40);
    if (s.loud) { const f = q.note; tone(f * 0.62, f, 0.13, 0.13, 'sine'); tone(f, f * 1.005, 0.6, 0.085, 'triangle', 0.09); tone(f * 0.4, f * 0.2, 0.12, 0.16, 'sine'); this.onPlop?.(i); } else if (this.near && Math.random() < 0.7) { tone(q.note * 0.5, q.note * 0.24, 0.12, 0.05, 'sine'); if (Math.random() < 0.2) sfx.bubbles(); }
    s.loud = false; s.big = 0; s.t = -0.7 - Math.random() * 3.4;
  }
  step(dt: number, t: number, amb: THREE.Color): void {
    this.mat.uniforms.uTime!.value = t; (this.mat.uniforms.amb!.value as THREE.Color).copy(amb).lerp(WHITE, 0.12); this.mat.uniforms.lit!.value = this.lit; for (const q of this.ring) q.x += dt;
    for (const [i, s] of this.s.entries()) { const q = POTS[i]!; const was = s.t; s.t += dt * (s.loud ? 2 : 0.62); if (was < 0 && s.t >= 0) { const a = Math.random() * 6.28; s.dx = Math.sin(a) * 0.3; s.dz = Math.cos(a) * 0.3; s.t = 0; } if (s.t < 0) { this.lid[i]!.set(0, HIDE); this.lid[i]!.done(); continue; } if (s.t >= 1) { this.plop(i); this.lid[i]!.set(0, HIDE); this.lid[i]!.done(); continue; } const u = s.t; const size = q.r * (s.big ? 1.25 : 0.8) * Math.sin(u * 1.45) ** 0.8; const wob = Math.sin(t * 13 + i) * 0.05 * u; this.lid[i]!.set(0, M.compose(V.set(q.x + s.dx * q.r, LOW + 0.1 - (1 - u) * 0.05, q.z + s.dz * q.r), Q, K.set(size * (1 + wob), size * (0.72 + 0.35 * u - wob), size * (1 + wob)))); this.lid[i]!.done(); }
    for (let i = this.blobs.length - 1; i >= 0; i--) { const b = this.blobs[i]!; b.v.y -= 6.5 * dt; b.p.addScaledVector(b.v, dt); b.t += dt; if (b.p.y < LOW + 0.06) { b.v.set(0, 0, 0); b.p.y = LOW + 0.06; if (b.t > 1.5) this.blobs.splice(i, 1); } } for (let i = 0; i < 40; i++) { const b = this.blobs[i]; if (!b) this.drop.set(i, HIDE); else this.drop.set(i, M.compose(b.p, Q, K.setScalar(b.c * Math.min(1, (1.6 - b.t) * 3)))); } this.drop.done();
  }
}
const WHITE = new THREE.Color(1, 1, 1);
