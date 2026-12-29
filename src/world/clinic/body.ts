import * as THREE from 'three';
import type { Vec3 } from '../../game/types';
import type { Person } from '../person';

const V = new THREE.Vector3(); const U = new THREE.Vector3(); const W = new THREE.Vector3(); const M = new THREE.Matrix4(); const UP = new THREE.Vector3(0, 1, 0);
const probe = new THREE.Raycaster();

/** Where a finger touches somebody. `rest`: the same point on the resting head, for painting on a face. */
export interface Hit { at: THREE.Vector3; n: THREE.Vector3; head: boolean; rest: THREE.Vector3 | null }
/** A place on somebody that things can be stuck to. +z points out of it, +y up. */
export interface Anchor { o: THREE.Object3D; bone: number; local: THREE.Matrix4 }
/** Somebody or something she looks after: a person, a plush or a dog. */
export interface Body {
  touch(r: THREE.Raycaster): Hit | null;
  /** Follows a named place from now on. */
  anchor(name: string): Anchor;
  /** Once a frame. */
  step(): void;
  /** Where a bone is now; for something simple there is only one. */
  frame(bone: number, o: THREE.Matrix4): THREE.Matrix4;
  /** Its shape has moved: touch it where it is now. */
  fresh(): void;
  free(): void;
  /** Above the head, for bubbles. */
  top(): THREE.Vector3;
}
/** Bones of a doll by name (their place in its skeleton). The left side is on the right of the picture. */
export const BONE = { hips: 0, spine: 1, chest: 2, neck: 3, head: 4, upperL: 6, foreL: 7, handL: 8, shinL: 10, footL: 11, foreR: 14, handR: 15, thighL: 9 } as const;

/** Places on a person, on the resting body: bone, point, and the way out. `h` is measured on the head. */
const SPOTS: Record<string, { b: number; p: Vec3; n: Vec3; h?: boolean }> = {
  heart: { b: 2, p: [0.035, 0.925, 0], n: [0, 0, 1] }, belly: { b: 1, p: [0, 0.745, 0], n: [0, 0, 1] }, pocket: { b: 0, p: [0.075, 0.60, 0], n: [0.35, 0, 1] },
  forehead: { b: 4, p: [0.055, 0.052, 0.02], n: [0.2, 0.1, 1], h: true }, nose: { b: 4, p: [0, -0.055, 0], n: [0, 0, 1], h: true }, mouth: { b: 4, p: [0, -0.095, 0], n: [0, 0, 1], h: true }, ear: { b: 4, p: [0.10, -0.045, -0.005], n: [1, 0, 0.1], h: true }, crown: { b: 4, p: [0.05, 0.14, 0.06], n: [0.3, 1, 0.8], h: true },
  arm: { b: 7, p: [0.302, 0.815, 0], n: [0.1, 0.1, 1] }, hand: { b: 8, p: [0.392, 0.700, 0], n: [0.77, 0.64, 0.2] }, palm: { b: 8, p: [0.392, 0.700, 0], n: [-0.77, -0.64, 0] }, finger: { b: 8, p: [0.405, 0.690, 0], n: [0.77, 0.64, 0] },
  knee: { b: 10, p: [0.09, 0.325, 0], n: [0, 0.15, 1] }, ankle: { b: 10, p: [0.096, 0.145, 0], n: [0, 0, 1] }, neck: { b: 3, p: [0.03, 1.075, 0], n: [0.7, 0, 0.7] }, shoulder: { b: 6, p: [0.135, 1.0, 0], n: [0.7, 0.7, 0.5] },
};
const inner = (q: Person): { body: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>; head: THREE.Group; face: THREE.Mesh } => { const s = q.doll.shell; return { body: s.body as THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>, head: s.head, face: s.head.children[0] as THREE.Mesh }; };

export class PersonBody implements Body {
  private skin = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })); private from: THREE.BufferGeometry | null = null; private marks: Anchor[] = []; private old = true; private fm: THREE.Mesh;
  constructor(readonly q: Person, private root: THREE.Object3D) { const f = inner(q).face; this.fm = new THREE.Mesh(f.geometry, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })); this.fm.matrixAutoUpdate = false; this.skin.frustumCulled = false; }
  fresh(): void { this.old = true; }
  /** The body as it stands or sits right now. The shader moves it on the screen; this does the same sum once, for the finger. */
  private pose(): void {
    if (!this.old) return; this.old = false; const { body, head, face } = inner(this.q); const g = body.geometry; const P = g.getAttribute('position'); if (!P) return; const si = g.getAttribute('si'); const sw = g.getAttribute('sw'); const B = body.material.uniforms.bones!.value as Float32Array;
    if (this.from !== g) { this.from = g; this.skin.geometry.dispose(); this.skin.geometry = new THREE.BufferGeometry(); this.skin.geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P.count * 3), 3)); this.skin.geometry.setIndex(g.index!.clone()); }
    const o = this.skin.geometry.getAttribute('position').array as Float32Array; body.updateWorldMatrix(true, false); const E = body.matrixWorld.elements;
    for (let i = 0; i < P.count; i++) {
      const x = P.getX(i); const y = P.getY(i); const z = P.getZ(i); let a = 0; let b = 0; let c = 0;
      for (let k = 0; k < 4; k++) { const w = sw.getComponent(i, k); if (!w) continue; const j = Math.round(si.getComponent(i, k)) * 12; a += w * (B[j]! * x + B[j + 1]! * y + B[j + 2]! * z + B[j + 3]!); b += w * (B[j + 4]! * x + B[j + 5]! * y + B[j + 6]! * z + B[j + 7]!); c += w * (B[j + 8]! * x + B[j + 9]! * y + B[j + 10]! * z + B[j + 11]!); }
      o[i * 3] = E[0]! * a + E[4]! * b + E[8]! * c + E[12]!; o[i * 3 + 1] = E[1]! * a + E[5]! * b + E[9]! * c + E[13]!; o[i * 3 + 2] = E[2]! * a + E[6]! * b + E[10]! * c + E[14]!;
    }
    this.skin.geometry.computeBoundingSphere(); head.updateWorldMatrix(true, false); this.fm.geometry = face.geometry; this.fm.matrixWorld.copy(head.matrixWorld); face.geometry.computeBoundingSphere();
  }
  frame(bone: number, o: THREE.Matrix4): THREE.Matrix4 { return this.base(Math.max(0, bone), bone < 0, o); }
  touch(r: THREE.Raycaster): Hit | null {
    this.pose(); const h = r.intersectObject(this.fm, false)[0]; const b = r.intersectObject(this.skin, false)[0]; const q = h && (!b || h.distance < b.distance + 0.02) ? h : b; if (!q?.face) return null; const n = q.face.normal.clone(); if (q === h) n.transformDirection(this.fm.matrixWorld); if (n.dot(r.ray.direction) > 0) n.negate();
    let rest: THREE.Vector3 | null = null; if (q === h) { const R = this.fm.geometry.getAttribute('rest'); const P = this.fm.geometry.getAttribute('position'); const i = q.face.a; rest = new THREE.Vector3().fromBufferAttribute(R as THREE.BufferAttribute, i); const l = q.point.clone().applyMatrix4(M.copy(this.fm.matrixWorld).invert()); rest.add(l.sub(U.fromBufferAttribute(P as THREE.BufferAttribute, i))); }
    return { at: q.point.clone(), n, head: q === h, rest };
  }
  private base(bone: number, head: boolean, o: THREE.Matrix4): THREE.Matrix4 { if (!head) return this.q.doll.limb(bone, o); const h = inner(this.q).head; h.updateWorldMatrix(true, false); return o.copy(h.matrixWorld); }
  anchor(name: string): Anchor {
    const s = SPOTS[name]!; this.pose(); const B = this.base(s.b, !!s.h, new THREE.Matrix4()); const p = new THREE.Vector3(...s.p).applyMatrix4(B); const n = new THREE.Vector3(...s.n).normalize().transformDirection(B); probe.set(p.clone().addScaledVector(n, 0.32), n.clone().negate()); probe.far = 0.5;
    const hit = probe.intersectObject(s.h ? this.fm : this.skin, false)[0]; if (hit) p.copy(hit.point); return this.pin(s.h ? -1 : s.b, p, n);
  }
  /** Something stuck where a finger touched. */
  pinHit(h: Hit, bone: number): Anchor { return this.pin(h.head ? -1 : bone, h.at, h.n); }
  /** Follows one bone from a place in the world. -1 is the head. */
  pin(bone: number, p: THREE.Vector3, n: THREE.Vector3): Anchor {
    const B = this.base(Math.max(0, bone), bone < 0, new THREE.Matrix4()); const z = n.clone().normalize(); const x = V.copy(Math.abs(z.y) > 0.95 ? W.set(0, 0, -1) : UP).cross(z).normalize().clone(); const y = z.clone().cross(x); const o = new THREE.Object3D(); o.matrixAutoUpdate = false;
    const k = this.q.doll.group.scale.x; const w = new THREE.Matrix4().makeBasis(x.multiplyScalar(k), y.multiplyScalar(k), z.multiplyScalar(k)).setPosition(p); const a: Anchor = { o, bone, local: B.invert().multiply(w) }; o.matrix.copy(w); o.matrixWorldNeedsUpdate = true; this.root.add(o); this.marks.push(a); return a;
  }
  /** Follows a bone as it is, in the measures of the resting body. */
  bone(i: number): THREE.Object3D { const o = new THREE.Object3D(); o.matrixAutoUpdate = false; this.root.add(o); this.marks.push({ o, bone: i, local: new THREE.Matrix4() }); this.step(); return o; }
  step(): void { for (const a of this.marks) { this.base(Math.max(0, a.bone), a.bone < 0, a.o.matrix).multiply(a.local); a.o.matrixWorldNeedsUpdate = true; } }
  top(): THREE.Vector3 { const h = inner(this.q).head; h.updateWorldMatrix(true, false); return new THREE.Vector3(0, 0.24, 0).applyMatrix4(h.matrixWorld); }
  free(): void { for (const a of this.marks) a.o.removeFromParent(); this.marks = []; this.skin.geometry.dispose(); (this.skin.material as THREE.Material).dispose(); (this.fm.material as THREE.Material).dispose(); }
}

/** Something round and simple: touched as a few balls. Measured on `on`, which may hop about. */
export class BallBody implements Body {
  private marks: Anchor[] = [];
  constructor(readonly on: THREE.Object3D, private balls: { p: Vec3; r: Vec3 }[], private spots: Record<string, { p: Vec3; n: Vec3 }>, private high: number, private root: THREE.Object3D) {}
  touch(r: THREE.Raycaster): Hit | null {
    this.on.updateWorldMatrix(true, false); const I = M.copy(this.on.matrixWorld).invert(); const o = r.ray.origin.clone().applyMatrix4(I); const d = r.ray.direction.clone().transformDirection(I); let best = Infinity; const at = new THREE.Vector3(); const n = new THREE.Vector3();
    for (const { p, r: [a, b, c] } of this.balls) { const x = V.set((o.x - p[0]) / a, (o.y - p[1]) / b, (o.z - p[2]) / c); const y = U.set(d.x / a, d.y / b, d.z / c); const A = y.dot(y); const B = x.dot(y); const D = B * B - A * (x.dot(x) - 1); if (D < 0) continue; const t = (-B - Math.sqrt(D)) / A; if (t < 0 || t > best) continue; best = t; at.copy(o).addScaledVector(d, t); n.set((at.x - p[0]) / (a * a), (at.y - p[1]) / (b * b), (at.z - p[2]) / (c * c)).normalize(); }
    if (best === Infinity) return null; return { at: at.applyMatrix4(this.on.matrixWorld), n: n.transformDirection(this.on.matrixWorld), head: false, rest: null };
  }
  pin(p: THREE.Vector3, n: THREE.Vector3): Anchor { this.on.updateWorldMatrix(true, false); const z = n.clone().normalize(); const x = UP.clone().cross(z); if (x.lengthSq() < 0.01) x.set(1, 0, 0); x.normalize(); const y = z.clone().cross(x); const o = new THREE.Object3D(); o.matrixAutoUpdate = false; const w = new THREE.Matrix4().makeBasis(x, y, z).setPosition(p); const a: Anchor = { o, bone: 0, local: this.on.matrixWorld.clone().invert().multiply(w) }; o.matrix.copy(w); this.root.add(o); this.marks.push(a); return a; }
  anchor(name: string): Anchor { const s = this.spots[name] ?? Object.values(this.spots)[0]!; this.on.updateWorldMatrix(true, false); return this.pin(new THREE.Vector3(...s.p).applyMatrix4(this.on.matrixWorld), new THREE.Vector3(...s.n).transformDirection(this.on.matrixWorld)); }
  step(): void { this.on.updateWorldMatrix(true, false); for (const a of this.marks) { a.o.matrix.copy(this.on.matrixWorld).multiply(a.local); a.o.matrixWorldNeedsUpdate = true; } }
  frame(_bone: number, o: THREE.Matrix4): THREE.Matrix4 { this.on.updateWorldMatrix(true, false); return o.copy(this.on.matrixWorld); }
  fresh(): void { /* balls are always right */ }
  top(): THREE.Vector3 { return this.on.localToWorld(new THREE.Vector3(0, this.high, 0)); }
  free(): void { for (const a of this.marks) a.o.removeFromParent(); this.marks = []; }
}

/** A child and the plush beside it: a step works on one of the two. */
export class DuoBody extends PersonBody {
  /** The next step is for the plush. */ soft = false; readonly toy: BallBody;
  constructor(q: Person, root: THREE.Object3D, plush: THREE.Object3D) { super(q, root); this.toy = new BallBody(plush, [{ p: [0, 0.17, 0], r: [0.135, 0.17, 0.12] }, { p: [0, 0.415, 0.01], r: [0.145, 0.13, 0.125] }], { plush: { p: [0.058, 0.235, 0.112], n: [0.4, 0.2, 1] }, seam: { p: [-0.02, 0.13, 0.128], n: [0, -0.05, 1] } }, 0.6, root); }
  override touch(r: THREE.Raycaster): Hit | null { return this.soft ? this.toy.touch(r) : super.touch(r); }
  override anchor(name: string): Anchor { return name === 'plush' || name === 'seam' ? this.toy.anchor(name) : super.anchor(name); }
  override step(): void { super.step(); this.toy?.step(); }
  override top(): THREE.Vector3 { return this.soft ? this.toy.top() : super.top(); }
  override free(): void { this.toy.free(); super.free(); }
}

/** A thin film over somebody's face to paint on: a pink nose, cream, spots of paint. */
export class FaceFilm {
  static readonly SIZE = 256; readonly cv = document.createElement('canvas'); readonly cx: CanvasRenderingContext2D; private tex: THREE.CanvasTexture; private mesh: THREE.Mesh;
  constructor(q: Person) {
    const { head, face } = inner(q); this.cv.width = this.cv.height = FaceFilm.SIZE; this.cx = this.cv.getContext('2d')!; this.tex = new THREE.CanvasTexture(this.cv); this.tex.colorSpace = THREE.NoColorSpace; this.tex.premultiplyAlpha = true;
    const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, premultipliedAlpha: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { map: { value: this.tex } },
      vertexShader: 'attribute vec3 rest; varying vec2 u; varying float l; void main(){ u=vec2(rest.x/.4+.5,(rest.y+.2)/.4); l=(.84+.16*max(0.,normal.x*-.3+normal.y*.55+normal.z*.75))*smoothstep(-.02,.03,rest.z); gl_Position=projectionMatrix*modelViewMatrix*vec4(position+normal*.0016,1.); }', fragmentShader: 'uniform sampler2D map; varying vec2 u; varying float l; void main(){ vec4 c=texture2D(map,u); if(c.a<.01||l<.02) discard; float e=smoothstep(0.,.5,l); gl_FragColor=vec4(c.rgb*l*e,c.a*e); }' });
    this.mesh = new THREE.Mesh(face.geometry, mat); this.mesh.frustumCulled = false; this.mesh.renderOrder = 1; head.add(this.mesh);
  }
  /** From the resting head to the canvas. */
  static x(v: number): number { return (v / 0.4 + 0.5) * FaceFilm.SIZE; } static y(v: number): number { return (1 - (v + 0.2) / 0.4) * FaceFilm.SIZE; }
  done(): void { this.tex.needsUpdate = true; }
  free(): void { this.mesh.removeFromParent(); (this.mesh.material as THREE.Material).dispose(); this.tex.dispose(); }
}
