import * as THREE from 'three';
import { coatOf, PRINTS, type HorseLook } from '../../game/horses';
import { world } from '../material';
import { readPet } from '../petdoll';
import { ss, Steps } from './gait';
import { frag, NB, vert } from './shader';

export type HorsePose = 'over' | 'idle' | 'graze' | 'nuzzle' | 'eat' | 'shake' | 'happy' | 'doze' | 'bow' | 'drink' | 'look';
type Model = ReturnType<typeof readPet>; type Piece = Model['parts'][string];
const [ROOT, LOIN, CHEST, NECK1, NECK2, NECK3, HEAD, JAW, EARL, EARR, TAIL1] = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]; const LEGS = [15, 20, 25, 30] as const;
const models = new Map<string, Promise<Model>>();
/** One breed, fetched once and kept. */
export function loadHorse(breed: string): Promise<Model> {
  let m = models.get(breed);
  if (!m) { m = (async () => { for (let i = 0; ; i++) try { const r = await fetch(`./horse/${breed}.bin`); if (!r.ok) throw new Error(`${r.status}`); return readPet(new Uint8Array(await r.arrayBuffer())); } catch (e) { if (i > 3) { models.delete(breed); throw e; } await new Promise((f) => setTimeout(f, 400 * (i + 1))); } })(); models.set(breed, m); }
  return m;
}
/** Turns of neck and head in radians (nose down), and how the body stands. */
interface Shape { n: [number, number, number, number]; lid?: number; smile?: number; half?: number; chew?: number; down?: number; pitch?: number; ear?: number }
const POSES: Record<HorsePose, Shape> = {
  idle: { n: [0, 0, 0, 0] }, look: { n: [-0.16, -0.06, 0, 0.10], ear: 0.3 }, graze: { n: [0.88, 0.52, 0.30, -0.08], chew: 1, half: 0.25 }, drink: { n: [0.86, 0.50, 0.30, -0.02], half: 0.4 }, eat: { n: [0.34, 0.12, 0.02, -0.22], chew: 1, smile: 0.5 },
  over: { n: [0.36, 0.08, -0.14, -0.16], ear: 0.45, smile: 0.35 }, nuzzle: { n: [0.42, 0.16, -0.02, -0.12], lid: 1, smile: 1 }, happy: { n: [-0.02, 0.04, 0.06, 0.02], lid: 1, smile: 1 }, doze: { n: [0.30, 0.10, 0.04, 0.16], lid: 0.0, half: 1.1, ear: -0.5 }, shake: { n: [0.20, 0.08, 0, 0.04], lid: 1, smile: 1 },
  bow: { n: [0.62, 0.36, 0.20, 0.10], smile: 1, half: 0.3, pitch: 0.20, down: 0.06 },
};
const near = (a: number, b: number, k: number): number => a + (b - a) * k; const clamp = (v: number, a: number, b: number): number => Math.min(b, Math.max(a, v));
const { sin, cos, atan2, hypot, PI, abs, max, min } = Math;
const m1 = new THREE.Matrix4(); const m2 = new THREE.Matrix4(); const inv = new THREE.Matrix4(); const v1 = new THREE.Vector3(); const v2 = new THREE.Vector3(); const eu = new THREE.Euler(); const q1 = new THREE.Quaternion();
/** Turned by an angle about x: [z, y]. */
const rot = (z: number, y: number, a: number): [number, number] => [z * cos(a) + y * sin(a), y * cos(a) - z * sin(a)];

const shadowGeo = new THREE.PlaneGeometry(2.4, 3.2).rotateX(-PI / 2).translate(0, 0.016, 0);
const shadowMat = (): THREE.ShaderMaterial => new THREE.ShaderMaterial({ /* drawn after the ground and before the horse, so it never dyes the hooves */ blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, uniforms: { uFeet: { value: Array.from({ length: 4 }, () => new THREE.Vector3()) }, uK: { value: 1 } }, vertexShader: 'varying vec2 u; void main(){ u=position.xz; vec4 p=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*p; p.xyz*=1.-.3/max(1.,length(p.xyz)); p=projectionMatrix*p; gl_Position.z=p.z/p.w*gl_Position.w; }',
  fragmentShader: 'uniform vec3 uFeet[4]; uniform float uK; varying vec2 u; void main(){ vec2 b=vec2(u.x/.46,(u.y+.02)/.98); float a=exp(-pow(dot(b,b),1.25)*1.5)*.34*uK; for(int i=0;i<4;i++){ vec2 d=(u-uFeet[i].xy)/.115; a+=exp(-dot(d,d))*.30*uFeet[i].z; } if(a<.006) discard; gl_FragColor=vec4(.227,.114,.30,min(a,.52)); }' });

const SOCK: Record<HorseLook['socks'], [number, number, number, number]> = { none: [0, 0, 0, 0], one: [0, 0, 0.21, 0], hind: [0, 0, 0.27, 0.23], two: [0.22, 0, 0, 0.30], low: [0.14, 0.14, 0.15, 0.15], four: [0.25, 0.22, 0.29, 0.27], high: [0.40, 0.36, 0.46, 0.43] };
const FACE: Record<HorseLook['mark'], [number, number, number, number]> = { none: [0, 0, 0, 0], star: [0.026, 0, 0, 0], stripe: [0.017, 0.010, 0.24, 0], blaze: [0.034, 0.025, 0.36, 0], snip: [0.020, 0, 0, 1], wide: [0.050, 0.046, 0.40, 0] };

/** One horse. Its origin is on the ground under the middle of its body, and it looks along +z. Whoever owns it sets `speed`, `turn`, and moves `group`; the legs follow by themselves. */
export class HorseView {
  readonly group = new THREE.Group(); pose: HorsePose = 'idle';
  /** Metres a second (below 0 going back), and radians a second to its left. */ speed = 0; turn = 0;
  /** The height of the ground, in the world. */ ground: (x: number, z: number) => number = () => 0;
  /** Somebody rides: the neck is carried nicely, and it does not nibble by itself. */ ridden = false;
  /** Where the rider sits; moves with the back. */ readonly seat = new THREE.Group(); /** The bit, left and right: where reins begin. */ readonly bit: [THREE.Vector3, THREE.Vector3] = [new THREE.Vector3(), new THREE.Vector3()];
  readonly steps: Steps; /** The highest point of the back, and how wide it is there. */ back = 1.1; girth = 0.2;
  /** 1 fresh from the brush; how dusty (0 to 1), and wet. */ shine = 0.6;
  private mesh: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>; private shadow: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>; private bone = Array.from({ length: NB }, () => new THREE.Matrix4()); private out = Array.from({ length: NB * 3 }, () => new THREE.Vector4()); private piv: THREE.Vector3[] = []; private par: number[] = []; private key = ''; private far = false; private lookNow: HorseLook;
  private n = [0, 0, 0, 0]; private s = { lid: 0, smile: 0, half: 0, chew: 0, down: 0, pitch: 0, ear: 0, yaw: 0, tilt: 0, gy: 0, px: 0, joy: 0, air: 0 }; private look: THREE.Vector3 | null = null; private first = true; private blink = 3.1; private seed = Math.random() * 90; private flick = [0, 0]; private flickAt = 1; private swish = 0; private swishAt = 3; private tl = Array.from({ length: 5 }, () => ({ a: 0, av: 0, b: 0, bv: 0 })); private wind = new THREE.Vector3(); private windV = new THREE.Vector3(); private lastHead = new THREE.Vector3(); private lastV = new THREE.Vector3(); private shakeT = 0; private hopT = -1; private hopLen = 0.8; private hopUp = 0.4; private ghost = [0, 0, 0, 0].map(() => new THREE.Vector3());
  readonly dirt: THREE.DataTexture; private headM = { o: new THREE.Vector3(), u: new THREE.Vector3(), f: new THREE.Vector3(), s: 1 };
  static async make(look: HorseLook, far = false): Promise<HorseView> { return new HorseView(await loadHorse(look.breed), look, far); }
  private constructor(private m: Model, look: HorseLook, far: boolean) {
    this.far = far; this.lookNow = look; const U: Record<string, THREE.IUniform> = { ...world, uBones: { value: this.out }, uWind: { value: this.wind }, uBreath: { value: 0 }, uShine: { value: 0.6 }, uDirty: { value: 0 }, uWet: { value: 0 }, uLid: { value: new THREE.Vector4() }, uGaze: { value: new THREE.Vector2() }, uHS: { value: 1 }, uCut: { value: new THREE.Vector2(0, 0) } };
    for (const k of ['uA', 'uB', 'uMane', 'uMane2', 'uNose', 'uHoofC', 'uEye', 'uRib', 'uPadA', 'uPadB', 'uLea', 'uLea2', 'uMet', 'uRugA', 'uRugB', 'uBootA', 'uBonA', 'uBonB']) U[k] = { value: new THREE.Color() }; for (const k of ['uO', 'uU', 'uF', 'uEC', 'uER']) U[k] = { value: new THREE.Vector3() }; for (const k of ['uC1', 'uC2', 'uSock', 'uFace', 'uJoint', 'uPat']) U[k] = { value: new THREE.Vector4() };
    this.dirt = new THREE.DataTexture(new Uint8Array(64 * 32).fill(255), 64, 32, THREE.RedFormat); this.dirt.magFilter = this.dirt.minFilter = THREE.LinearFilter; this.dirt.needsUpdate = true; U.uDirt = { value: this.dirt };
    m.bones.forEach(([p = -1, x = 0, y = 0, z = 0]) => { this.par.push(p); this.piv.push(new THREE.Vector3(x, y, z)); }); const h = m.head as unknown as number[]; this.headM.o.set(h[0]!, h[1]!, h[2]!); this.headM.u.set(h[3]!, h[4]!, h[5]!); this.headM.f.set(h[6]!, h[7]!, h[8]!); this.headM.s = h[9]!;
    U.uO!.value.copy(this.headM.o); U.uU!.value.copy(this.headM.u); U.uF!.value.copy(this.headM.f); U.uHS!.value = this.headM.s; U.uEC!.value.set(0.0735, 0.0205, 0.0560); U.uER!.value.set(0.0530, 0.0465, 0.0275);
    const P = this.piv; const knee = P[17]!; const hock = P[27]!; U.uJoint!.value.set((P[16]!.y + P[2]!.y) / 2 - 0.02, (knee.y + hock.y) / 2, -0.10, 0); const f = m.paw as unknown as number[]; this.back = f[0] ?? 1.1; this.girth = f[1] ?? 0.2; this.seatAt.set(0, this.back, f[2] ?? 0);
    this.toe = LEGS.map((i) => { const c = P[i + 4]!; return new THREE.Vector3(c.x, 0, c.z + 0.050); }); this.steps = new Steps(this.toe.map((t) => [t.x, t.z] as const), P[0]!.y / 0.98);
    this.mesh = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.ShaderMaterial({ vertexShader: vert, fragmentShader: frag, uniforms: U, side: THREE.DoubleSide, alphaToCoverage: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.ZeroFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneFactor, glslVersion: null })); this.mesh.frustumCulled = false; this.shadow = new THREE.Mesh(shadowGeo, shadowMat()); this.shadow.renderOrder = 2; this.mesh.renderOrder = 3; this.group.add(this.mesh, this.shadow, this.seat); this.seat.matrixAutoUpdate = false;
    this.dress(look); this.update(0, 0);
  }
  private toe: THREE.Vector3[]; private seatAt = new THREE.Vector3();
  get size(): number { return this.steps ? this.piv[0]!.y / 0.98 : 1; }
  /** Coat, hair and tack. Cheap when nothing changed. A new breed needs a new view. */
  dress(l: HorseLook): void {
    this.lookNow = l; const key = [this.far, l.mane, l.tail, l.touch, l.saddle, l.bridle, !!l.boots, !!l.bonnet, l.over, l.plate].join(); const U = this.mesh.material.uniforms; const c = coatOf(l.coat);
    if (key !== this.key) { this.key = key; const P = this.m.parts; const F = this.far; const mane = { short: 'mane0', long: 'mane1', plaits: 'mane2', buttons: 'mane3', braid: 'mane4' }[l.mane]; const tail = { short: 'tail0', long: 'tail1', braid: 'tail2' }[l.tail];
      const want = [F ? 'far' : 'body', F ? 'farhooves' : 'hooves', 'eyes', ...(F ? [] : ['lashes']), F && mane === 'mane2' ? 'mane0' : mane, tail, 'feather', ...(l.touch !== 'none' ? [`touch-${l.touch}`] : []), ...(l.saddle !== 'none' ? [`saddle-${l.saddle}`, `pad-${l.saddle}`] : []), ...(l.bridle !== 'none' ? [`bridle-${l.bridle}`] : []), ...(l.boots ? ['boots'] : []), ...(l.bonnet ? ['bonnet'] : []), ...(l.over !== 'none' ? [`over-${l.over}`] : []), ...(l.plate && l.over === 'rug' ? ['plate'] : [])];
      this.build(want.map((k) => P[k]).filter((p): p is Piece => !!p)); }
    const set = (k: string, v: string): void => { (U[k]!.value as THREE.Color).set(v); }; set('uA', c.a); set('uB', c.b); set('uNose', c.nose); set('uHoofC', c.hoof); set('uEye', c.eye); set('uMane', l.hair || c.mane); (U.uMane2!.value as THREE.Color).set(l.hair || c.mane).lerp(new THREE.Color(c.a), l.hair ? 0.05 : 0.10).multiplyScalar(1.12); set('uRib', l.ribbon);
    U.uC1!.value.set(c.points, c.belly, c.dapple ?? 0, c.roan ?? 0); U.uC2!.value.set(c.patch ?? 0, c.seed ?? 0, c.spots ?? 0, 0); const k = this.size; U.uSock!.value.fromArray(SOCK[l.socks]).multiplyScalar(k); U.uFace!.value.fromArray(FACE[l.mark]);
    set('uPadA', l.padA); set('uPadB', l.padB); set('uLea', l.leather); (U.uLea2!.value as THREE.Color).set(l.leather).lerp(new THREE.Color('#fff0dc'), 0.32); set('uMet', '#e9c98a'); set('uRugA', l.overA); set('uRugB', l.overB); set('uBootA', l.boots || '#ffffff'); set('uBonA', l.bonnet || '#ffffff'); (U.uBonB!.value as THREE.Color).set(l.padB); const id = (p: string): number => PRINTS.indexOf(p as (typeof PRINTS)[number]); U.uPat!.value.set(id(l.pad), id(l.overPrint), 0, 0);
  }
  private build(list: Piece[]): void { this.bodyTris = list[0]!.index.length; const g = this.sew(list); this.mesh.geometry.dispose(); this.mesh.geometry = g; }
  private bodyTris = 0;
  private sew(list: Piece[]): THREE.BufferGeometry {
    const n = list.reduce((a, p) => a + p.n, 0); const t = list.reduce((a, p) => a + p.index.length, 0); const pos = new Float32Array(n * 3); const nrm = new Int8Array(n * 4); const bone = new Uint8Array(n * 4); const wt = new Uint8Array(n * 4); const paint = new Uint8Array(n * 4); const info = new Float32Array(n * 4); const index = n > 65535 ? new Uint32Array(t) : new Uint16Array(t); let o = 0; let q = 0;
    for (const p of list) { pos.set(p.pos, o * 3); nrm.set(p.nrm, o * 4); bone.set(p.bone, o * 4); wt.set(p.wt, o * 4); paint.set(p.paint, o * 4); for (let i = 0; i < p.n; i++) { const j = (o + i) * 4; info[j] = p.info[i * 4]!; for (let a = 1; a < 4; a++) info[j + a] = p.info[i * 4 + a]! / 255; } for (let i = 0; i < p.index.length; i++) index[q++] = p.index[i]! + o; o += p.n; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nrm, 4, true)); g.setAttribute('aBone', new THREE.BufferAttribute(bone, 4)); g.setAttribute('aWt', new THREE.BufferAttribute(wt, 4, true)); g.setAttribute('aPaint', new THREE.BufferAttribute(paint, 4, true)); g.setAttribute('aInfo', new THREE.BufferAttribute(info, 4)); g.setIndex(new THREE.BufferAttribute(index, 1)); return g;
  }
  /** Where a ray meets its body, in the space of a standing horse, or null. Good enough while it stands still. */
  touch(ray: THREE.Raycaster): { at: THREE.Vector3; p: THREE.Vector3; n: THREE.Vector3 } | null { const g = this.mesh.geometry; this.group.updateMatrixWorld(); g.setDrawRange(0, this.bodyTris); const hit = ray.intersectObject(this.mesh, false)[0]; g.setDrawRange(0, Infinity); return hit?.face ? { at: hit.point, p: this.group.worldToLocal(hit.point.clone()), n: hit.face.normal.clone().transformDirection(this.group.matrixWorld) } : null; }
  // ---- another mane, made bit by bit from the ears down
  private fresh: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial> | null = null; private maneZ = [0.2, 1];
  /** Begin to turn the mane into another one. `weaveTo` shows how far it is, `weaveEnd` puts the new one away again; then `dress` it for good. */
  weave(l: HorseLook): void {
    this.weaveEnd(); const P = this.m.parts; const mane = { short: 'mane0', long: 'mane1', plaits: 'mane2', buttons: 'mane3', braid: 'mane4' }[l.mane]; const list = [P[mane], l.touch !== 'none' ? P[`touch-${l.touch}`] : undefined].filter((p): p is Piece => !!p); const old = this.mesh.material; const mat = old.clone(); mat.uniforms = { ...old.uniforms, uCut: { value: new THREE.Vector2(9, 1) }, uRib: { value: new THREE.Color(l.ribbon) } }; this.fresh = new THREE.Mesh(this.sew(list), mat); this.fresh.frustumCulled = false; this.group.add(this.fresh);
    const q = P[mane]!.pos; let lo = 9; let hi = -9; for (let i = 0; i < q.length; i += 3) { lo = min(lo, q[i + 2]!); hi = max(hi, q[i + 2]!); } this.maneZ = [lo - 0.02, hi + 0.02]; this.weaveTo(0);
  }
  /** 0 at the ears, 1 at the end of the neck. */
  weaveTo(k: number): void { if (!this.fresh) return; const z = this.maneZ[1]! + (this.maneZ[0]! - this.maneZ[1]!) * k; (this.fresh.material.uniforms.uCut!.value as THREE.Vector2).set(z, 1); (this.mesh.material.uniforms.uCut!.value as THREE.Vector2).set(z, -1); }
  /** How far along the mane a place of the body is. */
  maneAt(z: number): number { return (this.maneZ[1]! - z) / (this.maneZ[1]! - this.maneZ[0]!); }
  weaveEnd(): void { (this.mesh.material.uniforms.uCut!.value as THREE.Vector2).set(0, 0); if (!this.fresh) return; this.fresh.geometry.dispose(); this.fresh.material.dispose(); this.fresh.removeFromParent(); this.fresh = null; }
  /** Which squares of the dust map lie on the body: 64 by 32, the left half for its right side. */
  cells(): Uint8Array { const out = new Uint8Array(64 * 32); const g = this.mesh.geometry; const P = g.getAttribute('position'); const ix = g.index!; for (let i = 0; i < this.bodyTris; i++) { const v = ix.getX(i); const [x, y, z] = [P.getX(v), P.getY(v), P.getZ(v)]; if (y < 0.5) continue; const c = this.cell(x, y, z); if (c >= 0) out[c] = 1; } return out; }
  cell(x: number, y: number, z: number): number { const u = Math.floor(((z * 0.42 + 0.42) * 0.5 + (x > 0 ? 0.5 : 0)) * 64); const v = Math.floor((y - 0.1) * 0.6 * 32); return u < 0 || u > 63 || v < 0 || v > 31 ? -1 : v * 64 + u; }
  /** A cheaper horse for further away. */ detail(fine: boolean): void { if (this.far === !fine) return; this.far = !fine; this.dress(this.lookNow); }
  set dirty(v: number) { this.mesh.material.uniforms.uDirty!.value = v; } get dirty(): number { return this.mesh.material.uniforms.uDirty!.value as number; }
  set wet(v: number) { this.mesh.material.uniforms.uWet!.value = v; } get wet(): number { return this.mesh.material.uniforms.uWet!.value as number; }
  /** Look at a point in the world, or null to look ahead. */ lookAt(p: THREE.Vector3 | null): void { this.look = p ? (this.look ?? new THREE.Vector3()).copy(p) : null; }
  /** Closed smiling eyes for a while. */ joy(secs = 1.6): void { this.s.joy = secs; }
  /** A jump that lasts `secs` and comes `up` high. */ hop(secs = 0.8, up = 0.42): void { if (this.hopT < 0) { this.hopT = 0; this.hopLen = secs; this.hopUp = up; } } get hopping(): boolean { return this.hopT >= 0; }
  /** Stand at once, with all four legs in place. */ snap(): void { this.first = true; this.steps.place(); }
  shakeHead(): void { this.shakeT = 1.1; } swishTail(): void { this.swish = 1; }

  /** A bone hangs on its parent and turns about its own joint. */
  private joint(i: number, x: number, y: number, z: number): void { const p = this.piv[i]!; eu.set(x, y, z, 'YXZ'); m1.compose(p, q1.setFromEuler(eu), ONE).multiply(m2.makeTranslation(-p.x, -p.y, -p.z)); this.bone[i]!.multiplyMatrices(this.bone[this.par[i]!]!, m1); eu.order = 'XYZ'; }
  update(dt: number, t: number): void {
    const s = this.s; const S = this.steps; const g = this.group; const T = t + this.seed; const P = POSES[this.pose]; const k = this.first ? 1 : 1 - Math.exp(-dt * 5); const B = this.bone; const m = S.mix;
    const x = g.position.x; const z = g.position.z; const a = g.rotation.y; const fz = 0.30 * this.size; const g1 = this.ground(x + sin(a) * fz, z + cos(a) * fz); const g2 = this.ground(x - sin(a) * 0.40, z - cos(a) * 0.40); const kg = this.first ? 1 : 1 - Math.exp(-dt * 12); s.gy = near(s.gy, (g1 + g2) / 2, kg); s.tilt = near(s.tilt, -atan2(g1 - g2, fz + 0.40), kg); g.position.y = s.gy;
    if (this.hopT >= 0) { this.hopT += dt / this.hopLen; if (this.hopT >= 1) this.hopT = -1; } const hop = this.hopT; const up = hop < 0 ? 0 : sin(PI * ss(0.10, 0.95, hop)); s.air = up;
    S.update(dt, x, z, a, this.speed, this.turn, this.ground, up); const R = S.rock; const moving = abs(this.speed) > 0.12;
    if (this.first) this.first = false;
    // ---- the back
    s.down = near(s.down, P.down ?? 0, k); s.pitch = near(s.pitch, P.pitch ?? 0, k); const shift = moving ? 0 : sin(T * 0.45) * 0.010; const lift = up * this.hopUp; const jp = hop < 0 ? 0 : -0.30 * sin(PI * 2 * ss(0.02, 0.98, hop)) * (hop < 0.5 ? 1 : 0.85); this.rise = R.y + lift - s.down;
    const pitch = R.pitch + s.tilt + s.pitch + jp; v1.set(0, 0.95 * this.size, -0.04); eu.set(pitch, R.yaw, R.roll + shift * 0.8, 'YXZ'); m1.compose(v2.set(v1.x + shift, v1.y + this.rise, v1.z), q1.setFromEuler(eu), ONE).multiply(m2.makeTranslation(-v1.x, -v1.y, -v1.z)); eu.order = 'XYZ'; B[ROOT]!.copy(m1);
    this.joint(LOIN, 0.012 * m.canter * sin(S.phase * PI * 2), R.bend * 0.5, 0); this.joint(CHEST, 0, R.bend * 0.5, 0);
    // ---- neck and head
    const N = this.n; for (let i = 0; i < 4; i++) N[i] = near(N[i]!, P.n[i]!, this.pose === 'graze' || this.n[0]! > 0.7 ? k * 0.55 : k); let yaw = 0; let pit = 0;
    if (this.look && !moving) { v1.copy(this.look).sub(g.position); const l = hypot(v1.x, v1.z); let d = atan2(v1.x, v1.z) - a; d = atan2(sin(d), cos(d)); if (abs(d) < 2.4) yaw = clamp(d, -1.25, 1.25); pit = clamp(-atan2(v1.y - 1.35 * this.size, l) * 0.6, -0.4, 0.35); } else if (moving) yaw = clamp(this.turn * 0.30, -0.42, 0.42); else yaw = sin(T * 0.23) * 0.12 * (this.pose === 'idle' ? 1 : 0.3);
    s.yaw = near(s.yaw, yaw, this.first ? 1 : 1 - Math.exp(-dt * 3.4)); s.px = near(s.px, pit, 1 - Math.exp(-dt * 3.4)); this.shakeT = max(0, this.shakeT - dt); const sh = this.shakeT > 0 || this.pose === 'shake' ? sin(T * 22) * min(1, (this.pose === 'shake' ? 1 : this.shakeT) * 2.2) : 0;
    const carry = this.ridden || moving ? 0.05 * m.walk - 0.03 * m.trot + 0.10 * m.canter : 0; const nose = (this.ridden ? 0.10 : 0) + 0.05 * m.trot; const br = sin(T * 1.5) * 0.008; const nd = R.nod - pitch * 0.55 + jp * 0.35 + s.tilt * 0.2; const gr = this.pose === 'graze' ? sin(T * 0.7) * 0.05 : 0; const cy = this.pose === 'graze' ? sin(T * 0.31) * 0.22 : 0;
    this.joint(NECK1, N[0]! + carry + nd * 0.55 + br + s.px * 0.35, s.yaw * 0.30 + cy, sh * 0.05); this.joint(NECK2, N[1]! + nd * 0.30 + s.px * 0.2, s.yaw * 0.28 + cy * 0.4, sh * 0.08); this.joint(NECK3, N[2]! + nd * 0.10 + s.px * 0.15 + gr, s.yaw * 0.22, sh * 0.14); this.joint(HEAD, N[3]! + nose - carry * 0.6 - R.nod * 0.45 + s.px * 0.35 - gr, s.yaw * 0.20, sh * 0.34 + s.yaw * 0.06);
    s.chew = near(s.chew, P.chew ?? 0, k); const ch = max(0, sin(T * 6.4)) * s.chew * (sin(T * 0.8) > -0.5 ? 1 : 0); this.joint(JAW, ch * 0.09, ch * 0.05, 0);
    if (T > this.flickAt + this.seed) { this.flick[Math.random() < 0.5 ? 0 : 1] = 1; this.flickAt = t + 1.2 + Math.random() * 3.4; } s.ear = near(s.ear, P.ear ?? (moving ? 0.22 : 0), k); for (const [i, sg] of [[EARL, 1], [EARR, -1]] as const) { const j = sg === 1 ? 0 : 1; this.flick[j] = max(0, this.flick[j]! - dt * 3.2); const f = sin(this.flick[j]! * PI * 3) * this.flick[j]!; const w = sin(T * 0.37 + j * 2.1); this.joint(i, 0.14 * s.ear - 0.05 + sh * 0.1, sg * (0.18 - 0.55 * max(0, w * 0.8 - 0.25) * (1 - max(0, s.ear))) + f * 0.55, -sg * (0.06 + f * 0.25) - sh * 0.4); }
    // ---- tail: each piece follows the one above it
    if (t > this.swishAt) { this.swish = moving ? 0.5 : 1; this.swishAt = t + 2.5 + Math.random() * 6; } this.swish = max(0, this.swish - dt * 0.75); const side = sin(T * 0.6) * 0.05 + sin((1 - this.swish) * PI * 3) * this.swish * 0.62 - this.turn * 0.10 + (moving ? sin(S.phase * PI * 2) * 0.07 : 0); const out = 0.05 + 0.16 * m.trot + 0.34 * m.canter + 0.05 * m.walk + 0.10 * up - pitch * 0.4 + R.y * 1.2; const stiff = 95; let ta = side; let tb = out;
    this.tl.forEach((q, i) => { const n = max(1, Math.ceil(dt / 0.02)); for (let j = 0; j < n; j++) { const h = dt / n; q.av += ((ta - q.a) * stiff - q.av * 11) * h; q.a += q.av * h; q.bv += ((tb - q.b) * stiff - q.bv * 12) * h; q.b += q.bv * h; } this.joint(TAIL1 + i, i ? clamp(q.b * 0.42 - (i === 4 ? 0.02 : 0), -0.4, 0.5) : q.b, q.a * 0.15, q.a * (i ? 0.62 : 0.5)); ta = q.a; tb = q.b * 0.9; });
    // ---- legs reach for their hooves
    inv.copy(m2.makeRotationY(a).setPosition(g.position)).invert(); const F = S.foot; const feet = this.shadow.material.uniforms.uFeet!.value as THREE.Vector3[];
    for (let i = 0; i < 4; i++) {
      const h = F[i]!; const to = v1.set(h.x, h.y, h.z).applyMatrix4(inv); let tip = h.tip; let fold = h.fold; feet[i]!.set(to.x, to.z - 0.02, clamp(1 - (h.y - this.ground(h.x, h.z)) * 7, 0, 1) * (up > 0.05 ? 1 - up : 1));
      if (up > 0) { // Over a jump: folded in front, then trailing behind.
        const hind = i > 1; const w = hind ? ss(0.22, 0.42, hop) * (1 - ss(0.80, 0.97, hop)) : ss(0.06, 0.24, hop) * (1 - ss(0.58, 0.84, hop)); const r = this.toe[i]!; const G = this.ghost[i]!; G.set(r.x, lift + (hind ? 0.22 : 0.34) * this.size - (hind ? 0 : 0.04), r.z + (hind ? -0.26 * (1 - ss(0.5, 0.9, hop)) : 0.12)); to.lerp(G, w); to.y = max(to.y, lift * 0.9 * (1 - 0.35 * w)); tip = near(tip, hind ? 1.5 : 1.35, w); fold = near(fold, 1.75, hind ? 0 : w);
      }
      this.leg(i, to, tip + s.tilt - pitch, fold, h.load);
    }
    // ---- hand everything to the shader
    for (let i = 0; i < NB; i++) { const e = B[i]!.elements; const o = i * 3; this.out[o]!.set(e[0]!, e[4]!, e[8]!, e[12]!); this.out[o + 1]!.set(e[1]!, e[5]!, e[9]!, e[13]!); this.out[o + 2]!.set(e[2]!, e[6]!, e[10]!, e[14]!); }
    const U = this.mesh.material.uniforms; U.uBreath!.value = 0.010 + 0.012 * sin(T * (1.5 + 2 * m.canter)); U.uShine!.value = this.shine; this.shadow.material.uniforms.uK!.value = 1 - 0.35 * up; this.shadow.position.y = 0; this.shadow.rotation.x = s.tilt;
    s.joy = max(0, s.joy - dt); this.blink -= dt; if (this.blink < 0) this.blink = 2 + Math.random() * 4; const lid = s.joy > 0 || P.lid ? 1 : this.blink < 0.13 ? 1 : 0; s.lid = near(s.lid, lid, 1 - Math.exp(-dt * 22)); s.smile = near(s.smile, s.joy > 0 ? 1 : P.smile ?? 0, 1 - Math.exp(-dt * 10)); s.half = near(s.half, P.half ?? 0, k); (U.uLid!.value as THREE.Vector4).set(s.lid, s.smile, s.half, 0); (U.uGaze!.value as THREE.Vector2).set(clamp(0.05 + sin(T * 0.5) * 0.03, -0.2, 0.2), -0.02 + (this.pose === 'graze' ? -0.1 : 0));
    // Mane and tail feel how the neck moves.
    v1.copy(this.piv[NECK2]!).applyMatrix4(B[NECK2]!); m1.makeRotationY(a).setPosition(g.position); v1.applyMatrix4(m1); if (dt > 0) { v2.copy(v1).sub(this.lastHead).divideScalar(max(dt, 0.004)); if (v2.length() > 14) v2.copy(this.lastV); const acc = dv.copy(v2).sub(this.lastV).clampLength(0, 1.6); this.lastV.lerp(v2, 0.6); const c = cos(a); const n = sin(a); const lx = acc.x * c - acc.z * n; const lz = acc.x * n + acc.z * c; this.windV.x += -lx * 0.55 + (-this.wind.x * 70 - this.windV.x * 6) * dt; this.windV.y += -acc.y * 0.55 + (-this.wind.y * 80 - this.windV.y * 6) * dt; this.windV.z += -lz * 0.4 + ((-this.wind.z - this.speed * 0.020) * 60 - this.windV.z * 6) * dt; this.wind.addScaledVector(this.windV, min(dt, 0.05)).clampLength(0, 0.22); if (sh) this.wind.x += sh * dt * 2.4; } this.lastHead.copy(v1);
    // Saddle and bit.
    m1.copy(B[CHEST]!); for (let i = 0; i < 16; i++) m1.elements[i] = (m1.elements[i]! + B[LOIN]!.elements[i]!) / 2; this.seat.matrix.multiplyMatrices(m1, m2.makeTranslation(this.seatAt.x, this.seatAt.y, this.seatAt.z)); this.seat.matrixWorldNeedsUpdate = true; const H = this.headM; for (const [i, sg] of [[0, 1], [1, -1]] as const) this.bit[i].copy(H.o).addScaledVector(H.u, -0.046 * H.s).addScaledVector(H.f, 0.238 * H.s).setX(sg * 0.060 * H.s).applyMatrix4(B[HEAD]!);
  }
  /** How far the body is above its usual height now. */ rise = 0;
  /** Where a point of the horse, given on a standing one, is in its own space now. */
  at(bone: number, x: number, y: number, z: number, o: THREE.Vector3): THREE.Vector3 { return o.set(x, y, z).applyMatrix4(this.bone[bone]!); }
  /** The middle of its nose, in the world. */
  nose(o: THREE.Vector3): THREE.Vector3 { const H = this.headM; o.copy(H.o).addScaledVector(H.f, 0.37 * H.s).addScaledVector(H.u, -0.02).applyMatrix4(this.bone[HEAD]!); this.group.updateMatrixWorld(); return o.applyMatrix4(this.group.matrixWorld); }
  private leg(i: number, toe: THREE.Vector3, tip: number, fold: number, load: number): void {
    const b = LEGS[i]!; const front = i < 2; const M = this.bone[front ? CHEST : ROOT]!; const J = this.piv; const [A, E, K, F, C] = [J[b]!, J[b + 1]!, J[b + 2]!, J[b + 3]!, J[b + 4]!]; const T0 = this.toe[i]!; const t = v2.copy(toe).applyMatrix4(m2.copy(M).invert());
    // Out to the side a little if the hoof is there.
    const g = clamp(atan2(t.x - T0.x, A.y - t.y), -0.5, 0.5); const ty = A.y - (A.y - t.y) / cos(g);
    const [cz, cy] = rot(C.z - T0.z, C.y - T0.y, tip); const kz = t.z + cz; const ky = ty + cy; const beta = tip * 0.62 - 0.26 * load + 0.10; const [pz, py] = rot(F.z - C.z, F.y - C.y, beta); const fz = kz + pz; const fy = ky + py;
    let sz = A.z; let sy = A.y; let dz = fz - sz; let dy = fy - sy; let D = hypot(dz, dy); let ez: number; let ey: number; let hz: number; let hy: number; let r1: number; let r2: number; let r3: number;
    const slide = (most: number): void => { if (D <= most) return; const e = min(0.20, D - most); sz += dz / D * e; sy += dy / D * e; dz = fz - sz; dy = fy - sy; D = max(hypot(dz, dy), most); };
    if (front) { // Shoulder, elbow, and a knee that folds back.
      const uz = E.z - A.z; const uy = E.y - A.y; const l1 = hypot(uz, uy); const [qz, qy] = rot(F.z - K.z, F.y - K.y, fold); const wz = K.z - E.z + qz; const wy = K.y - E.y + qy; const l2 = hypot(wz, wy);
      // The shoulder blade glides along with the leg.
      sz += clamp((fz - F.z) * 0.22, -0.09, 0.09); dz = fz - sz; D = hypot(dz, dy); slide((l1 + l2) * 0.997); const base = atan2(dz, dy); const c = clamp((l1 * l1 + D * D - l2 * l2) / (2 * l1 * D), -1, 1); const an = base + Math.acos(c); r1 = an - atan2(uz, uy); ez = sz + sin(an) * l1; ey = sy + cos(an) * l1; r2 = atan2(fz - ez, fy - ey) - atan2(wz, wy); r3 = r2 + fold; const [a1, a2] = rot(K.z - E.z, K.y - E.y, r2); hz = ez + a1; hy = ey + a2;
    } else { // Hip, stifle and hock bend together.
      const f1 = [E.z - A.z, E.y - A.y] as const; const f2 = [K.z - E.z, K.y - E.y] as const; const f3 = [F.z - K.z, F.y - K.y] as const; const R = 0.96; const len = (q: number): [number, number] => { const [a1, a2] = rot(f3[0], f3[1], q * (1 - R)); const [b1, b2] = rot(f2[0], f2[1], q); return [f1[0] + b1 + a1, f1[1] + b2 + a2]; };
      sz += clamp((fz - F.z) * 0.08, -0.04, 0.04); dz = fz - sz; D = hypot(dz, dy); slide(hypot(...len(-0.52)) * 0.999); let lo = -0.52; let hi = 1.9; for (let n = 0; n < 16; n++) { const q = (lo + hi) / 2; if (hypot(...len(q)) > D) lo = q; else hi = q; } const q = (lo + hi) / 2; const [ez2, ey2] = len(q); const turn = atan2(dz, dy) - atan2(ez2, ey2); r1 = turn; r2 = turn + q; r3 = turn + q * (1 - R); const [a1, a2] = rot(f1[0], f1[1], r1); ez = sz + a1; ey = sy + a2; const [b1, b2] = rot(f2[0], f2[1], r2); hz = ez + b1; hy = ey + b2;
    }
    // m2: into the plane of the leg.
    inv2.copy(M).multiply(m1.makeRotationZ(g).setPosition(A.x, sy, sz)); const put = (n: number, z: number, y: number, r: number, P: THREE.Vector3): void => { m1.makeRotationX(r).setPosition(0, y - sy, z - sz); m1.multiply(m2.makeTranslation(-P.x, -P.y, -P.z)); this.bone[n]!.multiplyMatrices(inv2, m1); };
    put(b, sz, sy, r1, A); put(b + 1, ez, ey, r2, E); put(b + 2, hz, hy, r3, K); put(b + 3, fz, fy, beta, F); put(b + 4, kz, ky, tip, C);
  }
  dispose(): void { this.weaveEnd(); this.mesh.geometry.dispose(); this.mesh.material.dispose(); this.shadow.material.dispose(); this.dirt.dispose(); this.group.removeFromParent(); }
  get triangles(): number { return (this.mesh.geometry.index?.count ?? 0) / 3; }
}
const ONE = new THREE.Vector3(1, 1, 1); const inv2 = new THREE.Matrix4(); const dv = new THREE.Vector3();
