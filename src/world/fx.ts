import * as THREE from 'three';
import { sfx } from '../audio/sfx';
import type { Own, Part, PropDef, TapDef } from '../game/types';
import { store } from '../store';
import { buildProp } from '../view/build';
import type { Place, World } from './world';

const MAX = 240;
// cap: a dot this high, as a part of the picture, is too near to the camera and fades away.
const vert = 'attribute vec4 c; attribute float s; varying vec4 vc; uniform float h,cap; void main(){ vc=c; vec4 v=viewMatrix*vec4(position,1.); gl_Position=projectionMatrix*v; gl_PointSize=s*h*2.2/-v.z; vc.a*=1.-smoothstep(cap*.6*h,cap*h,gl_PointSize); }';
const frag = 'varying vec4 vc; void main(){ vec2 p=gl_PointCoord-.5; float d=length(p); float ring=step(vc.a,-.01); float a=mix(1.-smoothstep(.42,.5,d),smoothstep(.36,.42,d)*(1.-smoothstep(.46,.5,d))*.8+smoothstep(.1,.02,length(p-vec2(-.16,-.16)))+.12*step(d,.45),ring); if(a<.02) discard; gl_FragColor=vec4(vc.rgb,a*min(1.,abs(vc.a)*3.)); }';
export interface BurstOptions { n?: number; cols?: string[]; up?: number; out?: number; fall?: number; size?: number; secs?: number; /** Draw rings, like soap bubbles. */ ring?: boolean; /** Comes up slowly instead of at once. */ soft?: boolean }

/** Small delights for a place: puffs of dots, things that jump, something nice to hold, hidden surprises. Cleans up after itself. */
export class Fx {
  private pos = new Float32Array(MAX * 3); private col = new Float32Array(MAX * 4); private size = new Float32Array(MAX);
  private bits: { x: number; y: number; z: number; vx: number; vy: number; vz: number; g: number; s: number; t: number; T: number; c: THREE.Color; ring: boolean; soft: boolean }[] = [];
  private geo = new THREE.BufferGeometry(); private mat = new THREE.ShaderMaterial({ vertexShader: vert, fragmentShader: frag, transparent: true, depthWrite: false, uniforms: { h: { value: 800 }, cap: { value: 1 } } });
  private jumps = new Map<THREE.Object3D, { t: number; k: number }>(); private held: { o: THREE.Group; t: number; bites: number; of?: readonly Part[] } | null = null;
  constructor(private w: World, p: Place) {
    this.geo.setAttribute('position', new THREE.BufferAttribute(this.pos, 3)); this.geo.setAttribute('c', new THREE.BufferAttribute(this.col, 4)); this.geo.setAttribute('s', new THREE.BufferAttribute(this.size, 1));
    const m = new THREE.Points(this.geo, this.mat); m.frustumCulled = false; m.renderOrder = 7; m.visible = false; m.onBeforeRender = (r) => { this.mat.uniforms.h!.value = r.domElement.height; }; p.built.root.add(m);
    p.each((dt) => { this.step(dt); m.visible = this.bits.length > 0; }); p.leave(() => { this.geo.dispose(); this.mat.dispose(); this.drop(); });
  }
  /** Throw a handful of dots into the air. */
  burst(at: THREE.Vector3 | [number, number, number], o: BurstOptions = {}): void {
    const [x, y, z] = Array.isArray(at) ? at : [at.x, at.y, at.z]; const cols = (o.cols ?? ['#ff8fb8', '#ffd95e', '#8fe0ff', '#cdb1ff', '#9be8cc']).map((c) => new THREE.Color(c));
    for (let i = 0; i < (o.n ?? 22) && this.bits.length < MAX; i++) { const a = Math.random() * 6.283; const r = Math.random() * (o.out ?? 1.3); const T = (o.secs ?? 1.1) * (0.6 + Math.random() * 0.6); this.bits.push({ x: x + Math.cos(a) * 0.1, y, z: z + Math.sin(a) * 0.1, vx: Math.cos(a) * r, vy: (o.up ?? 2.6) * (0.5 + Math.random() * 0.6), vz: Math.sin(a) * r, g: o.fall ?? 5.5, s: (o.size ?? 0.09) * (0.6 + Math.random() * 0.8), t: 0, T, c: cols[i % cols.length]!, ring: !!o.ring, soft: !!o.soft }); }
  }
  /** Never let a dot get higher than this part of the picture. */
  small(k: number): void { this.mat.uniforms.cap!.value = k; }
  /** Squash and spring back. */
  jump(o: THREE.Object3D | undefined, k = 0.18): void { if (o) this.jumps.set(o, { t: 0, k }); }
  /** Put a treat or flower in her hand. She enjoys it for a while, then it is gone. */
  hold(p: Pick<PropDef, 'use' | 'parts' | 'col'> & { sc?: number; own?: Own }, secs = 7, eat = true): void {
    this.drop(); const o = buildProp(p); if (p.sc) o.children.forEach((c) => c.scale.setScalar(p.sc!)); this.held = { o, t: secs, bites: eat ? 3 : 0, of: p.parts }; this.w.me.doll.give(o); this.w.me.act('hold', 2.4);
  }
  /** For how long she still holds this, in seconds. 0 when it is gone or she took something else. */
  holds(parts: readonly Part[]): number { return this.held?.of === parts ? this.held.t : 0; }
  drop(): void { const h = this.held; if (!h) return; this.held = null; this.w.me.doll.give(null); h.o.traverse((m) => { if (m instanceof THREE.Mesh) m.geometry.dispose(); }); }
  /** Something hidden. It always reacts; the first time it also gives a star. */
  secret(id: string, at: THREE.Vector3 | [number, number, number]): void {
    if (!store.once(`secret:${id}`)) return; const v = Array.isArray(at) ? new THREE.Vector3(...at) : at.clone(); store.earn(5, 1); sfx.star(); this.burst(v, { n: 34, up: 3.2, cols: ['#ffd95e', '#fff3c4', '#ff8fb8'] }); this.w.say(this.w.me, ['star', 'coin'], 2.6); this.w.me.act('cheer', 1.6);
  }
  /** A tap in the middle of its box. */
  mid(t: TapDef): [number, number, number] { return [t.at[0], t.at[1] + t.box[1] * 0.6, t.at[2]]; }
  private step(dt: number): void {
    let n = 0; const b = this.bits;
    for (let i = b.length - 1; i >= 0; i--) if ((b[i]!.t += dt) > b[i]!.T) b.splice(i, 1);
    for (const q of b) {
      q.vy -= q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; if (q.y < 0.03 && q.g > 0) { q.y = 0.03; q.vx *= 0.8; q.vz *= 0.8; q.vy = 0; }
      const k = Math.min(1, (1 - q.t / q.T) * 2.5, q.soft ? q.t / 1.2 : 1); this.pos.set([q.x, q.y, q.z], n * 3); this.col.set([q.c.r, q.c.g, q.c.b, q.ring ? -k : k], n * 4); this.size[n] = q.s; n++;
    }
    this.geo.setDrawRange(0, n); if (n) for (const k of ['position', 'c', 's']) this.geo.attributes[k]!.needsUpdate = true;
    for (const [o, j] of this.jumps) { j.t += dt; const q = Math.exp(-j.t * 5) * Math.sin(j.t * 22) * j.k; o.scale.set(1 + q, 1 - q, 1 + q); if (j.t > 1) { o.scale.setScalar(1); this.jumps.delete(o); } }
    const h = this.held; if (h) { h.t -= dt; const left = h.bites && h.t < h.bites * 1.6 + 0.6; if (left) { h.bites--; h.o.scale.multiplyScalar(0.82); sfx.pop(); if (!h.bites) this.w.say(this.w.me, ['heart'], 1.8); } if (h.t <= 0) this.drop(); }
  }
}
