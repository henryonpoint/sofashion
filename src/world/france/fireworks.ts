import * as THREE from 'three';
import { sfx, tone } from '../../audio/sfx';
import type { Place } from '../world';

const MAX = 1500;
const vert = 'attribute vec4 c; attribute float s; varying vec4 vc; uniform float h; void main(){ vc=c; vec4 v=viewMatrix*vec4(position,1.); gl_Position=projectionMatrix*v; gl_PointSize=s*h*3.4/-v.z; }';
const frag = 'varying vec4 vc; void main(){ float d=length(gl_PointCoord-.5)*2.; float a=vc.a*(smoothstep(.42,.2,d)+.8*pow(max(0.,1.-d),2.)); gl_FragColor=vec4(mix(vc.rgb,vec3(1.),smoothstep(.2,.0,d)*.3)*min(a,1.),1.); }';
export type Shape = 'bloom' | 'heart' | 'star' | 'willow' | 'flag';
interface Dot { x: number; y: number; z: number; vx: number; vy: number; g: number; drag: number; t: number; T: number; s: number; c: THREE.Color; tail: number }
interface Rocket { x: number; y: number; z: number; vy: number; top: number; shape: Shape; k: number; hue: number }
const SETS = [['#ff3f7a', '#ff9cc0'], ['#ffc02e', '#ffe58a'], ['#4f8dff', '#a9ccff'], ['#a65cff', '#dbb0ff'], ['#3fd9a0', '#a8ffe0'], ['#ff7a3a', '#ffc98a']];
const at = (shape: Shape, a: number): [number, number] => {
  if (shape === 'heart') return [Math.sin(a) ** 3 * 1.02, (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16];
  if (shape === 'star') { const p = Math.PI / 5; const k = Math.floor(a / p); const f = a / p - k; const v = (i: number): [number, number] => { const r = i % 2 ? 0.42 : 1.05; return [Math.sin(i * p) * r, Math.cos(i * p) * r]; }; const [x0, y0] = v(k); const [x1, y1] = v(k + 1); return [x0 + (x1 - x0) * f, y0 + (y1 - y0) * f]; }
  return [Math.sin(a), Math.cos(a)];
};

/** Fireworks in the night sky: a rocket goes up with a tail of sparks and opens into a shape that faces her. All of them together are one draw. */
export class Fireworks {
  private dots: Dot[] = []; private rockets: Rocket[] = []; private pos = new Float32Array(MAX * 3); private col = new Float32Array(MAX * 4); private size = new Float32Array(MAX); private geo = new THREE.BufferGeometry(); private n = 0;
  constructor(p: Place) {
    const mat = new THREE.ShaderMaterial({ vertexShader: vert, fragmentShader: frag, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { h: { value: 800 } } });
    this.geo.setAttribute('position', new THREE.BufferAttribute(this.pos, 3)); this.geo.setAttribute('c', new THREE.BufferAttribute(this.col, 4)); this.geo.setAttribute('s', new THREE.BufferAttribute(this.size, 1));
    const m = new THREE.Points(this.geo, mat); m.frustumCulled = false; m.renderOrder = 2; m.visible = false; m.onBeforeRender = (r) => { mat.uniforms.h!.value = r.domElement.height; }; p.built.root.add(m);
    p.each((dt) => { this.step(Math.min(dt, 0.05)); m.visible = this.dots.length > 0; }); p.leave(() => { this.geo.dispose(); mat.dispose(); });
  }
  get busy(): boolean { return this.rockets.length + this.dots.length > 0; }
  launch(shape: Shape, x: number, y0: number, z: number, top: number, k = 1): void { this.rockets.push({ x, y: y0, z, vy: 7.5 + top * 0.35, top, shape, k, hue: this.n++ % SETS.length }); tone(300, 1100, 0.7, 0.03, 'sine'); }
  private dot(x: number, y: number, z: number, vx: number, vy: number, c: string, s: number, T: number, g: number, drag: number, tail = 0): void { if (this.dots.length < MAX) this.dots.push({ x, y, z, vx, vy, g, drag, t: 0, T: T * (0.8 + Math.random() * 0.4), s, c: new THREE.Color(c), tail }); }
  private open(r: Rocket): void {
    sfx.pop(); tone(110, 42, 0.55, 0.13, 'triangle'); tone(1800, 900, 0.5, 0.012, 'triangle', 0.12); const [a, b] = SETS[r.hue]! as [string, string]; const { x, y, z, k } = r;
    this.dot(x, y, z, 0, 0, '#ffffff', 1.9 * k, 0.28, 0, 1);
    if (r.shape === 'willow') { for (let i = 0; i < 54; i++) { const q = Math.random() * 6.283; const v = (1 + Math.random() * 2.2) * k; this.dot(x, y, z, Math.sin(q) * v, Math.cos(q) * v + 1.3, i % 3 ? '#ffcf6a' : '#fff0c0', 0.12 * k, 2.6, 1.5, 0.9, 1); } return; }
    if (r.shape === 'flag') { for (const [j, c] of ['#5f8cff', '#ffffff', '#ff5a6a'].entries()) for (let i = 0; i < 34; i++) { const q = (i / 34) * 6.283; const v = 4.4 * k * (0.5 + j * 0.28); this.dot(x, y, z, Math.sin(q) * v, Math.cos(q) * v, c, 0.15 * k, 1.9, 0.5, 1.75); } return; }
    if (r.shape === 'bloom') { for (let j = 0; j < 3; j++) for (let i = 0; i < 30 - j * 8; i++) { const q = (i / (30 - j * 8)) * 6.283 + j * 0.2; const v = (4.5 - j * 1.4) * k; this.dot(x, y, z, Math.sin(q) * v, Math.cos(q) * v, j === 1 ? b : a, 0.15 * k, 1.9, 0.7, 1.7, j ? 0 : 0.4); } return; }
    for (let i = 0; i < 64; i++) { const [u, v] = at(r.shape, (i / 64) * 6.283); this.dot(x, y, z, u * 4 * k, v * 4 * k, i % 2 ? a : b, 0.15 * k, 2.1, 0.45, 1.8); }
  }
  private step(dt: number): void {
    for (const r of [...this.rockets]) { r.y += r.vy * dt; r.vy = Math.max(2.5, r.vy - 6 * dt); for (let i = 0; i < 2; i++) this.dot(r.x + (Math.random() - 0.5) * 0.06, r.y - Math.random() * 0.2, r.z, (Math.random() - 0.5) * 0.3, -0.6, '#ffdf9a', 0.09, 0.4, 0.5, 0); if (r.y >= r.top) { this.rockets.splice(this.rockets.indexOf(r), 1); this.open(r); } }
    const l = this.dots; for (let i = l.length - 1; i >= 0; i--) if ((l[i]!.t += dt) > l[i]!.T) { l[i] = l[l.length - 1]!; l.pop(); } const tails = l.length < 700; let n = 0; const had = l.length;
    for (let i = 0; i < had; i++) { const q = l[i]!; const f = Math.exp(-q.drag * dt); q.vx *= f; q.vy = q.vy * f - q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; if (q.tail && tails && Math.random() < q.tail * dt * 14) this.dot(q.x, q.y, q.z, 0, -0.1, '#ffb84a', 0.07, 0.6, 0.3, 0); const u = q.t / q.T; const k = Math.min(1, (1 - u) * 2.2) * (u > 0.6 ? 0.65 + 0.35 * Math.sin(q.t * 40 + i) : 1); this.pos.set([q.x, q.y, q.z], n * 3); this.col.set([q.c.r, q.c.g, q.c.b, k], n * 4); this.size[n] = q.s; n++; }
    this.geo.setDrawRange(0, n); if (n) for (const k of ['position', 'c', 's']) this.geo.attributes[k]!.needsUpdate = true;
  }
}
