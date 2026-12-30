import * as THREE from 'three';
import { world as light } from '../../../view/material';
import type { Play } from '../../play';
import { pond, POND_Y } from './valley';

const N = 11; interface Fish { x: number; z: number; a: number; v: number; t: number; tx: number; tz: number; full: number }
/** Koi seen from above: white with orange, golden, red and black ones. They swim about and come when there is food. One draw. */
export class Koi {
  private o: THREE.InstancedMesh; private l: Fish[] = []; private food: { x: number; z: number; n: number; o: THREE.Object3D }[] = []; private M = new THREE.Matrix4(); private Q = new THREE.Quaternion(); private U = new THREE.Vector3(0, 1, 0); private S = new THREE.Vector3(); private V = new THREE.Vector3(); private beat: THREE.InstancedBufferAttribute;
  onEat: ((x: number, z: number) => void) | null = null;
  constructor(readonly g: Play) {
    const P: number[] = []; const I: number[] = []; const wide = (u: number): number => (u < 0.8 ? 0.115 * Math.sqrt(Math.max(0, Math.sin(Math.min(1, u / 0.86 + 0.045) * Math.PI))) * (1 - u * 0.25) : 0.012 + (u - 0.8) * 0.55); const n = 13;
    for (let i = 0; i <= n; i++) { const u = i / n; const w = wide(u); for (const s of [-1, -0.5, 0, 0.5, 1]) P.push(s * w, 0.05 * (1 - s * s) * (1 - u), u === 1 && s === 0 ? 0.92 : u); } for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) { const a = i * 5 + j; I.push(a, a + 5, a + 1, a + 1, a + 5, a + 6); }
    for (const s of [-1, 1]) { const k = P.length / 3; P.push(s * 0.09, 0, 0.27, s * 0.23, -0.01, 0.4, s * 0.17, -0.01, 0.48, s * 0.09, 0, 0.36); I.push(...(s > 0 ? [k, k + 3, k + 1, k + 1, k + 3, k + 2] : [k, k + 1, k + 3, k + 1, k + 2, k + 3])); }
    const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setIndex(I); const beat = this.beat = new THREE.InstancedBufferAttribute(new Float32Array(N * 2), 2); q.setAttribute('beat', beat);
    const m = g.keep(new THREE.ShaderMaterial({ transparent: true, side: THREE.DoubleSide, depthWrite: false, uniforms: { uAmbient: light.uAmbient, uNight: light.uNight }, vertexShader: 'attribute vec2 beat; varying vec3 p; varying float k; void main(){ p=position; k=beat.y; vec3 q=position; float u=q.z; q.x+=sin(beat.x-u*4.6)*(.015+.10*u*u); vec4 v=instanceMatrix*vec4(q,1.); gl_Position=projectionMatrix*viewMatrix*modelMatrix*v; }',
      fragmentShader: `uniform vec3 uAmbient; uniform float uNight; varying vec3 p; varying float k; float h(vec2 q){ return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453); } float n(vec2 q){ vec2 i=floor(q),f=fract(q); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
        void main(){ float t=mod(k,5.); vec3 a=vec3(1.,.98,.94), b=vec3(1.,.42,.16); if(t>.5&&t<1.5){ b=vec3(.93,.2,.17); } else if(t>1.5&&t<2.5){ a=vec3(1.,.76,.25); b=vec3(1.,.88,.5); } else if(t>2.5&&t<3.5){ a=vec3(1.,.55,.22); b=vec3(1.,.97,.92); } else if(t>3.5){ b=vec3(.22,.2,.3); }
        float w=smoothstep(.47,.53,n(vec2(p.x*9.+k*7.,p.z*5.2+k*3.))); vec3 c=mix(a,b,w*step(p.z,.8)); if(t>3.5) c=mix(c,vec3(1.,.42,.16),smoothstep(.62,.66,n(vec2(p.x*8.+9.,p.z*4.+k)))); c*=.80+.24*clamp(p.y*22.,0.,1.); c=mix(c,vec3(.12,.08,.16),smoothstep(.016,.010,length(vec2(abs(p.x)-.052,p.z-.10)))); c*=mix(vec3(1.),uAmbient,.75)*(1.+uNight*.25); float al=p.z>.8?.72:(abs(p.x)>.118?.6:.97); gl_FragColor=vec4(c,al); }` }));
    this.o = g.add(new THREE.InstancedMesh(q, m, N)); this.o.frustumCulled = false; this.o.renderOrder = 2; for (let i = 0; i < N; i++) { const [x, z] = this.spot(); this.l.push({ x, z, a: Math.random() * 6.28, v: 0.3, t: 0, tx: x, tz: z, full: 0 }); beat.setXY(i, 0, i * 1.0 + 0.01); }
  }
  private spot(): [number, number] { for (let i = 0; i < 40; i++) { const x = 0.8 + Math.random() * 9; const z = -9.6 + Math.random() * 7.2; if (pond(x, z) < -0.7) return [x, z]; } return [5, -4]; }
  /** Crumbs on the water; all who are hungry come. */
  feed(x: number, z: number): void { const o = this.g.make(Array.from({ length: 6 }, (_, i) => ({ s: 'ball' as const, d: [0.028, 0.018, 0.028], p: [Math.cos(i * 1.9) * 0.12 * (0.4 + i / 6), 0, Math.sin(i * 1.9) * 0.12 * (0.4 + i / 6)] as [number, number, number], c: '#e8b56a', n: 5 }))); o.position.set(x, POND_Y + 0.03, z); this.food.push({ x, z, n: 6, o }); if (this.food.length > 5) this.g.drop(this.food.shift()!.o); for (const f of this.l) f.t = 0; }
  static inside = (x: number, z: number): boolean => pond(x, z) < -0.25;
  step(dt: number): void {
    this.l.forEach((f, i) => {
      f.t -= dt; const meal = this.food[i % Math.max(1, this.food.length)]; if (meal) { const a = i * 2.4; f.tx = meal.x + Math.cos(a) * 0.16; f.tz = meal.z + Math.sin(a) * 0.16; } else if (f.t < 0) { [f.tx, f.tz] = this.spot(); f.t = 4 + Math.random() * 6; }
      const [dx, dz] = [f.tx - f.x, f.tz - f.z]; const d = Math.hypot(dx, dz); const want = Math.atan2(-dx, -dz); let turn = want - f.a; turn = Math.atan2(Math.sin(turn), Math.cos(turn)); f.a += turn * Math.min(1, dt * (meal ? 3.2 : 1.3)); const top = meal ? (d < 0.4 ? 0.22 : 1.5) : 0.38; f.v += (top - f.v) * Math.min(1, dt * 2.2);
      let nx = f.x - Math.sin(f.a) * f.v * dt; let nz = f.z - Math.cos(f.a) * f.v * dt; if (pond(nx, nz) > -0.32) { nx += (5 - nx) * dt * 0.6; nz += (-5.8 - nz) * dt * 0.6; f.t = 0; } for (const o of this.l) if (o !== f) { const e = Math.hypot(nx - o.x, nz - o.z); if (e < 0.34 && e > 0.001) { nx += (nx - o.x) / e * dt * 0.35; nz += (nz - o.z) / e * dt * 0.35; } } f.x = nx; f.z = nz;
      if (meal && d < 0.38) { f.full += dt; if (f.full > 0.5) { f.full = -Math.random() * 0.8; meal.n--; this.onEat?.(meal.x, meal.z); meal.o.scale.setScalar(0.4 + Math.max(0, meal.n) * 0.1); if (meal.n <= 0) { const at = this.food.indexOf(meal); if (at >= 0) { this.food.splice(at, 1); this.g.drop(meal.o); } } } }
      const b = this.beat; b.setX(i, b.getX(i) + dt * (3 + f.v * 9)); const k = 0.62 + (i % 4) * 0.07; this.o.setMatrixAt(i, this.M.compose(this.V.set(f.x - Math.sin(f.a) * k * -0.4, POND_Y + 0.012, f.z - Math.cos(f.a) * k * -0.4 - k * 0), this.Q.setFromAxisAngle(this.U, f.a), this.S.set(k, k, k))); this.beat.needsUpdate = true;
    }); this.o.instanceMatrix.needsUpdate = true;
  }
}
