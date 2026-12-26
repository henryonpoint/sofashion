import * as THREE from 'three';

const MAX = 70;
const vert = 'attribute vec2 a; varying float va; uniform float h; void main(){ va=a.x; vec4 v=viewMatrix*vec4(position,1.); gl_Position=projectionMatrix*v; gl_PointSize=a.y*h*2.2/-v.z; }';
const frag = 'varying float va; uniform vec3 col; void main(){ float d=length(gl_PointCoord-.5)*2.; float s=1.-smoothstep(.0,1.,d); gl_FragColor=vec4(col,s*s*va); }';
/** Soft steam rising from pans and pots. Never thick enough to hide the food. */
export class Steam {
  readonly mesh: THREE.Points; private p = new Float32Array(MAX * 3); private a = new Float32Array(MAX * 2); private l: { x: number; y: number; z: number; vx: number; vy: number; t: number; T: number; s: number; k: number }[] = []; private g = new THREE.BufferGeometry(); private m: THREE.ShaderMaterial;
  constructor() { this.m = new THREE.ShaderMaterial({ vertexShader: vert, fragmentShader: frag, transparent: true, depthWrite: false, uniforms: { h: { value: 800 }, col: { value: new THREE.Color('#ffffff') } } }); this.g.setAttribute('position', new THREE.BufferAttribute(this.p, 3)); this.g.setAttribute('a', new THREE.BufferAttribute(this.a, 2)); this.mesh = new THREE.Points(this.g, this.m); this.mesh.frustumCulled = false; this.mesh.renderOrder = 8; this.mesh.onBeforeRender = (r) => { this.m.uniforms.h!.value = r.domElement.height; }; }
  /** A puff at a point of the world. `k` is how thick. */
  puff(x: number, y: number, z: number, out = 0.05, k = 0.3, s = 0.13): void { if (this.l.length < MAX) this.l.push({ x: x + (Math.random() - 0.5) * out * 2, y, z: z + (Math.random() - 0.5) * out * 2, vx: (Math.random() - 0.5) * 0.06, vy: 0.14 + Math.random() * 0.12, t: 0, T: 1.2 + Math.random() * 1.1, s: s * (0.7 + Math.random() * 0.6), k }); }
  step(dt: number): void { let n = 0; for (let i = this.l.length - 1; i >= 0; i--) if ((this.l[i]!.t += dt) > this.l[i]!.T) this.l.splice(i, 1); for (const q of this.l) { const u = q.t / q.T; q.x += (q.vx + Math.sin(q.t * 3 + q.s * 90) * 0.03) * dt; q.y += q.vy * dt; this.p.set([q.x, q.y, q.z], n * 3); this.a.set([Math.sin(Math.min(1, u * 3) * Math.PI / 2) * (1 - u) * q.k, q.s * (0.6 + u * 1.3)], n * 2); n++; } this.g.setDrawRange(0, n); this.mesh.visible = n > 0; if (n) this.g.attributes.position!.needsUpdate = this.g.attributes.a!.needsUpdate = true; }
  dispose(): void { this.mesh.removeFromParent(); this.g.dispose(); this.m.dispose(); }
}
