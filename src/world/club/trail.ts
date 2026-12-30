import * as THREE from 'three';
import type { Person } from '../person';
import { lit } from './glsl';

const N = 26;
/** Two bands of light that follow her hands. They grow with her dance and fade by themselves. */
export class Trails {
  readonly mesh: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>; private pts = [0, 1].map(() => Array.from({ length: N }, () => new THREE.Vector3())); private pos = new Float32Array(N * 2 * 2 * 3); private first = true; private t = new THREE.Vector3(); private v = new THREE.Vector3(); private wait = 0; private now = 0;
  constructor() {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage)); const st: number[] = []; const ix: number[] = [];
    for (let h = 0; h < 2; h++) for (let i = 0; i < N; i++) { st.push(i / (N - 1), 0, h, i / (N - 1), 1, h); if (i < N - 1) { const k = (h * N + i) * 2; ix.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } } g.setAttribute('st', new THREE.Float32BufferAttribute(st, 3)); g.setIndex(ix);
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { uC0: lit.uC0, uC2: lit.uC2, k: { value: 0 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, premultipliedAlpha: true, side: THREE.DoubleSide, vertexShader: 'attribute vec3 st; varying vec3 s; void main(){ s=st; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec3 s; uniform vec3 uC0,uC2; uniform float k; void main(){ float e=1.-abs(s.y*2.-1.); float a=pow(1.-s.x,1.5)*k; vec3 c=mix(mix(uC0,uC2,s.z),mix(uC2,uC0,s.z),s.x); gl_FragColor=vec4(c*a*(.35*e+.65*pow(e,4.))+vec3(1.)*a*.55*pow(e,9.),0.); }' }));
    this.mesh.frustumCulled = false; this.mesh.renderOrder = 7; this.mesh.visible = false;
  }
  /** want: 0 none to 1 the full light. */
  step(dt: number, who: Person, cam: THREE.Camera, want: number): void {
    this.now += (want - this.now) * Math.min(1, dt * 2.5); this.mesh.visible = this.now > 0.02; if (!this.mesh.visible) { this.first = true; return; } this.mesh.material.uniforms.k!.value = this.now; const [a, b] = [this.pts[0]!, this.pts[1]!];
    this.wait += dt; if (this.first) { who.doll.wrists(this.t, this.v); for (const p of a) p.copy(this.t); for (const p of b) p.copy(this.v); this.first = false; } else if (this.wait > 1 / 45) { this.wait = 0; for (const l of [a, b]) { const last = l.pop()!; l.unshift(last); } } who.doll.wrists(a[0]!, b[0]!);
    const { t, v } = this; for (let h = 0; h < 2; h++) { const l = this.pts[h]!; for (let i = 0; i < N; i++) { const p = l[i]!; t.copy(l[Math.max(0, i - 1)]!).sub(l[Math.min(N - 1, i + 1)]!); v.copy(cam.position).sub(p); t.cross(v); const len = t.length(); const w = 0.085 * (1 - i / N * 0.65) * (0.5 + 0.5 * this.now); if (len > 1e-6) t.multiplyScalar(w / len); else t.set(0, w, 0); const o = (h * N + i) * 6; this.pos[o] = p.x + t.x; this.pos[o + 1] = p.y + t.y; this.pos[o + 2] = p.z + t.z; this.pos[o + 3] = p.x - t.x; this.pos[o + 4] = p.y - t.y; this.pos[o + 5] = p.z - t.z; } } this.mesh.geometry.getAttribute('position').needsUpdate = true;
  }
  dispose(): void { this.mesh.geometry.dispose(); this.mesh.material.dispose(); this.mesh.removeFromParent(); }
}
/** A ring of light on the floor around whoever dances. */
export class Ring {
  readonly mesh: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>; private now = 0;
  constructor() { this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ uniforms: { uC0: lit.uC0, uC2: lit.uC2, uTurn: lit.uTurn, k: { value: 0 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, premultipliedAlpha: true, vertexShader: 'varying vec2 v; void main(){ v=position.xz; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 v; uniform vec3 uC0,uC2; uniform float k,uTurn; void main(){ float r=length(v),a=atan(v.y,v.x); vec3 c=mix(uC0,uC2,.5+.5*sin(a*2.+uTurn*6.28)); float e=smoothstep(.055,.0,abs(r-.90))+.30*smoothstep(1.,.0,r)*(.7+.3*sin(a*12.+uTurn*6.28))*smoothstep(.1,.6,r); gl_FragColor=vec4(c*e*k,0.); }' })); this.mesh.renderOrder = 2; this.mesh.visible = false; }
  step(dt: number, x: number, y: number, z: number, r: number, want: number): void { this.now += (want - this.now) * Math.min(1, dt * 3); const m = this.mesh; m.visible = this.now > 0.02; m.material.uniforms.k!.value = this.now; const k = Math.min(1, dt * 4); if (Math.hypot(m.position.x - x, m.position.z - z) > 5) m.position.set(x, y + 0.02, z); m.position.set(m.position.x + (x - m.position.x) * k, y + 0.02, m.position.z + (z - m.position.z) * k); const s = m.scale.x + (r - m.scale.x) * k; m.scale.set(s, 1, s); }
  dispose(): void { this.mesh.geometry.dispose(); this.mesh.material.dispose(); this.mesh.removeFromParent(); }
}
/** Films her and shows it on the big screen: a small picture, drawn about fifteen times a second. */
export class Live {
  readonly to = new THREE.WebGLRenderTarget(224, 256, { samples: 0 }); private cam = new THREE.PerspectiveCamera(26, 0.875, 0.5, 20); private wait = 0; private a = new THREE.Vector3(); private old = new THREE.Color();
  /** From the front, a little from below, like the cameras at a big show. */
  step(dt: number, r: THREE.WebGLRenderer, who: Person, ry: number, close: number): void {
    if ((this.wait -= dt) > 0) return; this.wait = 1 / 15; const g = who.doll.group; const p = g.position; const tall = close ? 1.15 : 1.75; const d = tall / 2 / Math.tan(13 * Math.PI / 180); const y = p.y + (close ? 1.12 : 0.80); this.cam.position.set(p.x + Math.sin(ry + 0.25) * d, y - 0.25, p.z + Math.cos(ry + 0.25) * d); this.cam.lookAt(this.a.set(p.x, y, p.z)); this.cam.updateMatrixWorld();
    const auto = r.autoClear; const alpha = r.getClearAlpha(); r.getClearColor(this.old); r.setRenderTarget(this.to); r.setClearColor(0, 0); r.clear(); r.autoClear = false; r.render(g as unknown as THREE.Scene, this.cam); r.setRenderTarget(null); r.autoClear = auto; r.setClearColor(this.old, alpha);
  }
  dispose(): void { this.to.dispose(); }
}
