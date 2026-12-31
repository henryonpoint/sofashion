import { SCRUNCHIE } from './scrunchie';
import { setCab, type Cab } from './cab';
import * as THREE from 'three';
import { files, type Look } from '../game/look';
import { garment, outfitKey, type Outfit } from '../game/outfit';
import { Girl, type AnyHead } from './girl';
import { Head } from './head';
import { paint, toy } from './material';
import { frame, reset, type Drive, type Frame, type Pose } from './poses';
import { guyRig, TALL } from './guy';
import { BONES, loadRig, sew, wearMat, type Dressed, type Hat, type Rig } from './wear';

export type { Drive, Pose } from './poses';

/** Clothes are shared by everyone who wears exactly the same things. */
const closet = new Map<string, { p: Promise<Dressed>; users: number }>();
function borrow(key: string, make: () => Promise<Dressed>): Promise<Dressed> { let c = closet.get(key); if (!c) { c = { p: make(), users: 0 }; closet.set(key, c); c.p.catch(() => closet.delete(key)); } c.users++; return c.p; }
function giveBack(key: string): void { const c = closet.get(key); if (c && --c.users <= 0) { closet.delete(key); void c.p.then((d) => d.geo.dispose()).catch(() => {}); } }

const X = new THREE.Vector3(1, 0, 0); const Y = new THREE.Vector3(0, 1, 0); const ONE = new THREE.Vector3(1, 1, 1);
const v = (): THREE.Vector3 => new THREE.Vector3(); const [a, b, c, d, e, f, g] = [v(), v(), v(), v(), v(), v(), v()]; const [q1, q2, q3, q4] = [0, 0, 0, 0].map(() => new THREE.Quaternion()) as [THREE.Quaternion, THREE.Quaternion, THREE.Quaternion, THREE.Quaternion]; const m1 = new THREE.Matrix4(); const m2 = new THREE.Matrix4(); const eu = new THREE.Euler();
const ease = (x: number): number => x * x * (3 - 2 * x); const clamp = (x: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, x));

const shadowGeo = new THREE.PlaneGeometry(0.62, 0.44).rotateX(-Math.PI / 2).translate(0, 0.014, 0.02);
const shadowMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, vertexShader: 'varying vec2 u; void main(){ u=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 u; void main(){ float k=exp(-dot(u,u)*3.6)-.03; if(k<.004) discard; gl_FragColor=vec4(.227,.114,.36,k*.42); }' });
let phoneGeo: THREE.BufferGeometry | null = null;

/** Her skeleton, sorted so that parents come first. Right-hand bones follow the left ones. */
interface Bone { at: THREE.Vector3; up: number }
const TREE: [string, number][] = [['hips', -1], ['spine', 0], ['chest', 1], ['neck', 2], ['head', 3], ['clav', 2], ['upper', 5], ['fore', 6], ['hand', 7], ['thigh', 0], ['shin', 9], ['foot', 10], ['clav', 2], ['upper', 12], ['fore', 13], ['hand', 14], ['thigh', 0], ['shin', 16], ['foot', 17]];

/**
 * A person who can move. About 1.6 m tall, feet at the origin, facing +z.
 * When sitting, the origin is the point on the seat under her; when lying, the middle of the mattress.
 */
export class Doll {
  readonly group = new THREE.Group();
  pose: Pose = 'idle';
  /** Metres per second, set by whoever moves her. */
  speed = 0;
  /** True while she is on a seat, so that phone, work, wave and laugh keep her sitting. */
  seated = false;
  /** Set by a car while she sits in it: how she holds on. Forgotten as soon as she gets up. */
  drive: Drive | null = null;
  private root = new THREE.Group(); private body = new THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>(new THREE.BufferGeometry());
  private shadow = new THREE.Mesh(shadowGeo, shadowMat); private hold = new THREE.Group(); private cap = new THREE.Group(); private last2: [Look, Outfit] | null = null; private hatNow: Hat | null = null; private low = false; private phone: THREE.Mesh | null = null; private held: THREE.Object3D | null = null;
  private bone: Bone[]; private rot = TREE.map(() => new THREE.Quaternion()); private from = TREE.map(() => new THREE.Quaternion()); private world = TREE.map(() => ({ p: v(), q: new THREE.Quaternion() }));
  private hip = v(); private hipFrom = v(); private lie = 0; private lieFrom = 0; private mix = 1; private lap = 0; private now = ''; private mark = v(); private seen = false;
  private step = 0; private since = 0; private key = ''; private turn = 0; private gone = false; private hop = false; private bulk = 0; private stiff = 0; private seed = Math.random() * 40;
  private blinkAt = 1 + Math.random() * 3; private shutTo = 0; private look: THREE.Vector3 | null = null; private yaw = 0; private pitch = 0;
  private sway = new THREE.Vector2(); private swayV = new THREE.Vector2(); private last = v(); private vel = v(); private lastRy = 0; private chestM = new THREE.Matrix4();
  private arm: THREE.Vector3; private armIn: THREE.Vector3; private L: Record<'upper' | 'fore' | 'thigh' | 'shin', number>;

  /** `light`: fewer triangles, for everyone who is not the player. */
  static async make(look: Look, outfit: Outfit, o: { light?: boolean } = {}): Promise<Doll> {
    const [rig, head] = await Promise.all([loadRig(), Head.load(!!o.light)]); const s = new Doll(look.guy ? guyRig(rig) : rig, head); if (look.guy) s.group.scale.setScalar(TALL); await s.dress(look, outfit); return s;
  }
  /** The detailed one for close-ups, with the creator's own head. The studio turns that head itself, with `tilt`. */
  static async fine(head: Girl): Promise<Doll> { const s = new Doll(await loadRig(), head, true); s.pose = 'model'; s.seed = 0; return s; }
  readonly tilt = new THREE.Euler();
  /** Children have a larger head for their size: about 1.12. Nothing worn on the head goes with it. */
  big = 1;
  /** Changes a moment of any pose before her joints are worked out: an arm held out to the doctor, a knee that kicks. */
  tune: ((f: Frame, t: number) => void) | null = null;
  /** Takes a point of the resting body to where it is in the world now, moving with one bone (its place in TREE). */
  limb(i: number, o: THREE.Matrix4): THREE.Matrix4 { this.group.updateWorldMatrix(true, false); return this.matrix(i, o).premultiply(this.root.matrix).premultiply(this.group.matrixWorld); }
  /** Where that bone starts on the resting body. */
  joint(i: number): THREE.Vector3 { return this.bone[i]!.at.clone(); }
  /** Her body and face as they are drawn, for touching them. */
  get shell(): { body: THREE.Mesh; head: THREE.Group } { return { body: this.body, head: this.head.group }; }
  private constructor(private rig: Rig, private head: AnyHead, private fine = false) {
    this.body.material = wearMat(!fine);
    const j = (n: string, right: boolean): THREE.Vector3 => { const p = v().fromArray(rig.joints[n]!); if (right) p.x *= -1; return p; };
    this.bone = TREE.map(([n, up], i) => ({ at: j(n, i > 11), up })); this.arm = v().fromArray(rig.arm); this.armIn = v().set(this.arm.y, -this.arm.x, 0);
    const len = (p: string, q: string): number => j(p, false).distanceTo(j(q, false)); this.L = { upper: len('upper', 'fore'), fore: len('fore', 'hand'), thigh: len('thigh', 'shin'), shin: len('shin', 'foot') };
    this.root.add(this.body, head.group, this.hold, this.cap); this.cap.matrixAutoUpdate = false; this.group.add(this.root, this.shadow); this.body.frustumCulled = false; this.shadow.renderOrder = 2; head.group.matrixAutoUpdate = this.root.matrixAutoUpdate = this.hold.matrixAutoUpdate = false; this.group.visible = false;
  }
  /** Settles when everything is on. Safe to call often; the last call wins. */
  async dress(look: Look, outfit: Outfit): Promise<void> {
    const mine = ++this.turn; let tie: string | undefined; this.last2 = [look, outfit]; if (this.cap.children.length && outfit.hat) { outfit = { ...outfit }; delete outfit.hat; } // no room for a hat under a helmet
    // One bow is enough: a hairstyle that has its own takes the colour of the clip.
    if (outfit.clip?.id === 'hair-bow' && files.hair[look.hair] === 'halfbow') { tie = garment.get('hair-bow')?.cols[outfit.clip.col]?.[0]; outfit = { ...outfit }; delete outfit.clip; }
    const key = JSON.stringify([this.fine, outfitKey(outfit), look.skin, look.nails, look.nailArt, look.nailCol2, look.guy, outfit.clip?.id === SCRUNCHIE ? look.hair : 0]); const made = borrow(key, () => sew(outfit, look, { fine: this.fine }));
    const hair = this.head.look(look, tie); const late = this.fine ? hair.catch((e: unknown) => e) : hair; // up close her clothes still change when a hairstyle cannot be fetched
    const [cl] = await Promise.all([made, late]).catch((err: unknown) => { giveBack(key); throw err; });
    if (mine !== this.turn || this.gone) { giveBack(key); return; }
    if (this.key) giveBack(this.key); this.key = key; this.body.geometry = cl.geo; this.bulk = cl.bulk; this.stiff = cl.stiff; this.hatNow = cl.hat; this.press(); this.hairShade(cl); this.group.visible = true; this.update(0, this.since);
    if (this.fine) await hair;
  }
  /** What is on right now, to put it back after trying something else. */
  get worn(): [Look, Outfit] | null { return this.last2; }
  /** Long hair darkens her shoulders a little. */
  private hairShade(d: Dressed): void {
    const h = this.head.shade; const s = d.shade; if (!h || !s) return; const at = d.geo.getAttribute('data'); const a = at.array as Uint8Array; const n = s.old.length; const ix = d.geo.index!.array;
    const fa = new Float32Array(n).fill(1); const fs = new Float32Array(n).fill(1); for (let i = 0; i < n; i++) { const o = s.old[i]!; if (o !== 65535) { fa[i] = 1 - clamp((s.ao[i]! - h.ao[o]!) / 255, 0, 1); fs[i] = 1 - clamp((s.sh[i]! - h.sh[o]!) / 255, 0, 1); } }
    // the shade was worked out on another shape, so soften it over the new one
    const e = new Float32Array(n); const w = new Float32Array(n);
    for (const f of [fa, fs]) for (let k = 0; k < 6; k++) { e.set(f); w.fill(1); for (let t = 0; t < ix.length; t += 3) { const p = ix[t]!; const q = ix[t + 1]!; const r = ix[t + 2]!; const m = f[p]! + f[q]! + f[r]!; e[p]! += m; e[q]! += m; e[r]! += m; w[p]! += 3; w[q]! += 3; w[r]! += 3; } for (let i = 0; i < n; i++) f[i] = e[i]! / w[i]!; }
    for (let i = 0; i < n; i++) { a[i * 4] = s.base[i * 4]! * fa[i]!; a[i * 4 + 1] = s.base[i * 4 + 1]! * fs[i]!; }
    at.needsUpdate = true;
  }
  /** Turn her head towards a point in the world, or null to look ahead. */
  lookAt(p: THREE.Vector3 | null): void { this.look = p ? (this.look ?? v()).copy(p) : null; }
  /** Something in her right hand, or null. It stays upright, with its origin in her palm. */
  /** Where her right palm is in the world, as of the last frame. */
  palm(at: THREE.Vector3): THREE.Vector3 { this.hold.updateWorldMatrix(true, false); return at.setFromMatrixPosition(this.hold.matrixWorld); }
  /** Both fists in the world, left then right: for reins. */
  wrists(l: THREE.Vector3, r: THREE.Vector3): void { for (const [i, o] of [[8, l], [15, r]] as const) { const W = this.world[i]!; o.copy(this.arm); if (i > 11) o.x *= -1; o.multiplyScalar(0.055).applyQuaternion(W.q).add(W.p).applyMatrix4(this.root.matrix).applyMatrix4(this.group.matrixWorld); } }
  give(o: THREE.Object3D | null): void { if (this.held) this.hold.remove(this.held); this.held = o; if (o) this.hold.add(o); }

  private press(): void { this.head.hat(this.cap.children.length ? (this.cap.children[0]!.userData.under as Hat | undefined) ?? UNDER : this.hatNow ?? (this.low ? DUCK : null)); }
  /** The next pose is taken at once, without moving into it: for a new picture, when nobody saw her before. */
  fresh(): void { this.now = ''; }
  /** Under a low roof: tall hair ducks. */
  duck(on: boolean): void { if (this.low === on) return; this.low = on; this.press(); }
  /** Inside a car (or null): hair and hats bend along its roof and windows. */
  cab(c: Cab | null): void { this.head.cab(c); setCab(this.body.material, c); }
  /** A helmet on her head, measured from the middle of her head, or null. A hat comes off for it and goes back on after. */
  helmet(o: THREE.Object3D | null): void {
    if (this.cap.children[0] === (o ?? undefined)) return; this.cap.clear(); if (o) this.cap.add(o); this.press(); const l = this.last2; if (l?.[1].hat && !this.gone) void this.dress(...l).catch(() => { /* she keeps what she has on */ });
  }
  /** Get her ready to talk and laugh in a close-up; then `mouth` 0 is her own smile, 1 a word, 2 a laugh. */
  mouths(l: Look): void { this.head.mouths?.(l); }
  mouth(n: number): void { this.head.mouth?.(n); }

  update(dt: number, t: number): void {
    this.since = t; const T = t + this.seed; const g0 = this.group; if (!this.seated && this.drive) { this.drive = null; this.helmet(null); this.duck(false); this.cab(null); } const seat = this.seated && this.pose !== 'lie'; const name = `${this.pose}${seat ? '+' : ''}`;
    if (name !== this.now) { // start moving from wherever she is now
      const jump = this.seen && this.now ? c.copy(this.mark).sub(g0.position).applyAxisAngle(Y, -g0.rotation.y) : c.set(0, 0, 0); if (jump.length() > 1.6) jump.set(0, 0, 0);
      this.rot.forEach((q, i) => this.from[i]!.copy(q)); this.hipFrom.copy(this.hip).add(jump); this.lieFrom = this.lie; this.mix = this.now ? 0 : 1; this.hop = this.now.endsWith('+') !== seat; this.now = name; this.step = 0; this.t0 = t;
    }
    this.mix = Math.min(1, this.mix + dt / (this.pose === 'walk' ? 0.16 : this.hop ? 0.52 : 0.34)); const k = ease(this.mix);
    this.step += this.speed * dt / (0.72 + 0.22 * this.speed); const F = reset(); frame(F, this.pose, seat, T, t - this.t0, this.step, this.bulk, this.drive); this.tune?.(F, t);
    if (this.stiff && this.pose === 'walk') for (const l of F.leg) for (const a of [1, 2]) l.p[a]! *= 1 - this.stiff; // small gliding steps under a wide gown
    this.solve(F, dt);
    if (k < 1) { this.rot.forEach((q, i) => { q1.copy(q); q.copy(this.from[i]!).slerp(q1, k); }); this.hip.lerpVectors(this.hipFrom, this.hip, k); this.lie = this.lieFrom + (this.lie - this.lieFrom) * k;
      if (this.hop) { // onto a seat, or off it: a little jump, leaning into it, chin up
        const m = this.mix; const up = Math.sin(m * Math.PI); this.hip.y += 0.055 * up; for (const [i, a] of [[0, 0.10], [1, 0.14], [2, 0.12], [3, -0.12], [4, -0.10]] as const) this.rot[i]!.multiply(q1.setFromAxisAngle(d.set(1, 0, 0), a * up));
      }
    }
    this.settle(); this.swing(dt); this.mark.copy(g0.position); this.seen = true;
    if (this.fine) { this.shadow.visible = false; return; }
    if (t > this.blinkAt) { this.shutTo = t + 0.13; this.blinkAt = t + 2.2 + Math.random() * 3.4; } this.head.blink(F.shut || t < this.shutTo);
    this.shadow.visible = !seat && this.pose !== 'lie' && k > 0.5; const s = 1 - Math.min(0.5, F.lift * 3); this.shadow.scale.set(s, 1, s);
    if (this.pose === 'phone' && !this.held) this.showPhone(true); else if (this.phone) this.phone.visible = false;
  }
  private t0 = 0;
  private showPhone(on: boolean): void {
    if (!this.phone) { phoneGeo ??= paint(new THREE.CapsuleGeometry(0.012, 0.075, 3, 10).rotateX(0).scale(2.9, 1, 0.55), '#ff8fb8'); this.phone = new THREE.Mesh(phoneGeo, toy); this.phone.position.set(0, 0.035, 0.012); this.phone.rotation.x = -0.5; this.hold.add(this.phone); }
    this.phone.visible = on;
  }
  /** Work out every joint from where her hips, hands and feet should be. */
  private solve(F: Frame, dt: number): void {
    const R = this.rot; const W = this.world; const E = (i: number, r: number[]): void => { R[i]!.setFromEuler(eu.set(r[0]!, r[1]!, r[2]!)); };
    this.lie = F.lie; const tall = this.rig.long; const grown = 1 + tall / 0.38; this.hip.set(F.hip[0]!, F.hip[1]! - tall * F.sit, F.hip[2]!); E(0, F.r.hips); E(1, F.r.spine); E(2, F.r.chest); E(3, F.r.neck); E(4, F.r.head);
    // look at something: mostly with the head, a little with the neck
    let yaw = 0; let pitch = 0;
    if (this.look && !F.lie) { d.copy(this.look).sub(this.group.position).applyAxisAngle(Y, -this.group.rotation.y); d.y -= this.rig.center[1] + this.hip.y; yaw = Math.atan2(d.x, d.z); if (Math.abs(yaw) > 2.2) yaw = 0; else { yaw = clamp(yaw, -0.95, 0.95); pitch = clamp(-Math.atan2(d.y, Math.hypot(d.x, d.z)), -0.4, 0.4); } }
    const s = 1 - Math.exp(-dt * 6); this.yaw += (yaw - this.yaw) * s; this.pitch += (pitch - this.pitch) * s;
    if (Math.abs(this.yaw) + Math.abs(this.pitch) > 0.002) { R[3]!.premultiply(q1.setFromEuler(eu.set(this.pitch * 0.3, this.yaw * 0.35, 0, 'YXZ'))); R[4]!.premultiply(q1.setFromEuler(eu.set(this.pitch * 0.7, this.yaw * 0.65, 0, 'YXZ'))); eu.order = 'XYZ'; }
    // hips in place, then each leg reaches for its foot
    const hq = R[0]!; const hp = e.copy(this.bone[0]!.at).add(this.hip);
    for (const [i, side] of [[9, 1], [16, -1]] as const) {
      const L = F.leg[side === 1 ? 0 : 1]!; const J = a.copy(this.bone[i]!.at).sub(this.bone[0]!.at).applyQuaternion(hq).add(hp); const ank = b.copy(this.bone[i + 2]!.at).add(c.set(L.p[0]! * side, L.p[1]! * grown, L.p[2]! * grown)); const pole = c.set(L.k[0]! * side, L.k[1]!, L.k[2]!);
      const knee = bend(J, ank, pole, this.L.thigh, this.L.shin, d); const rest = this.bone[i]!.at;
      basis(f.copy(this.bone[i + 1]!.at).sub(rest), g.set(0, 0, 1), m1); basis(f.copy(knee).sub(J), pole, m2); q2.setFromRotationMatrix(m2).multiply(q3.setFromRotationMatrix(m1).invert()); R[i]!.copy(q3.copy(hq).invert()).multiply(q2);
      basis(f.copy(this.bone[i + 2]!.at).sub(this.bone[i + 1]!.at), g.set(0, 0, 1), m1); basis(f.copy(ank).sub(knee), pole, m2); q4.setFromRotationMatrix(m2).multiply(q3.setFromRotationMatrix(m1).invert()); R[i + 1]!.copy(q3.copy(q2).invert()).multiply(q4);
      q1.setFromEuler(eu.set(L.r[0]!, L.r[1]! * side, 0, 'YXZ')); eu.order = 'XYZ'; if (L.free) q1.premultiply(q4); R[i + 2]!.copy(q3.copy(q4).invert()).multiply(q1);
    }
    // arms, measured from her chest as if she stood straight
    for (const [i, side] of [[5, 1], [12, -1]] as const) {
      const A = F.arm[side === 1 ? 0 : 1]!; const hand = b.set((A.h[0]! + (this.rig.out ?? 0) * clamp((A.h[0]! - 0.09) * 10, 0, 1)) * side, A.h[1]! + tall, A.h[2]!); const pole = c.set(A.e[0]! * side, A.e[1]!, A.e[2]!);
      const sh = this.bone[i + 1]!.at; const lift = clamp((A.h[1]! - 0.80) * 0.9 + (A.lift ?? 0), 0, 0.42); const cq = R[i]!.setFromAxisAngle(d.set(0, 0, 1), lift * side); const J = a.copy(sh).sub(this.bone[i]!.at).applyQuaternion(cq).add(this.bone[i]!.at);
      const el = bend(J, hand, pole, this.L.upper, this.L.fore, d); const rest = f.copy(this.arm); rest.x *= side;
      const uq = q2.setFromUnitVectors(rest, g.copy(el).sub(J).normalize()); const fd = g.copy(hand).sub(el).normalize(); const fq = q4.setFromUnitVectors(b.copy(rest).applyQuaternion(uq), fd).multiply(uq);
      // turn the palm, letting the forearm take most of the twist
      const inn = b.copy(this.armIn); inn.x *= side; basis(rest, inn, m1); basis(d.set(A.f[0]! * side, A.f[1]!, A.f[2]!), J.set(A.n[0]! * side, A.n[1]!, A.n[2]!), m2); const hq2 = q3.setFromRotationMatrix(m2).multiply(q1.setFromRotationMatrix(m1).invert());
      const rel = q1.copy(fq).invert().multiply(hq2); const tw = 2 * Math.atan2(rel.x * rest.x + rel.y * rest.y + rel.z * rest.z, rel.w); const near = ((tw + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
      const uw = near * 0.22; const fw = near * 0.6; uq.multiply(rel.setFromAxisAngle(rest, uw)); fq.multiply(rel.setFromAxisAngle(rest, fw));
      R[i + 1]!.copy(cq).invert().multiply(uq); R[i + 2]!.copy(uq).invert().multiply(fq); R[i + 3]!.copy(fq).invert().multiply(hq2);
    }
    void W;
  }
  /** Place every bone and hand the result to the shader. */
  private settle(): void {
    const W = this.world; const out = this.body.material.uniforms.bones!.value as Float32Array;
    for (let i = 0; i < BONES; i++) {
      const B = this.bone[i]!; const w = W[i]!; if (B.up < 0) { w.p.copy(B.at).add(this.hip); w.q.copy(this.rot[i]!); } else { const u = W[B.up]!; w.p.copy(B.at).sub(this.bone[B.up]!.at).applyQuaternion(u.q).add(u.p); w.q.copy(u.q).multiply(this.rot[i]!); }
      if (i === 4 && this.fine) { const u = W[2]!; const C = c.fromArray(this.rig.center); w.q.copy(u.q).multiply(q1.setFromEuler(this.tilt)); w.p.copy(C).sub(this.bone[2]!.at).applyQuaternion(u.q).add(u.p).add(d.copy(B.at).sub(C).applyQuaternion(w.q)); }
      this.matrix(i, m1); const x = m1.elements; const o = i * 12; for (let r = 0; r < 3; r++) { out[o + r * 4] = x[r]!; out[o + r * 4 + 1] = x[4 + r]!; out[o + r * 4 + 2] = x[8 + r]!; out[o + r * 4 + 3] = x[12 + r]!; }
    }
    const { center, scale } = this.rig; const seat = m2.makeScale(scale, scale, scale).setPosition(center[0], center[1], center[2]);
    this.head.group.matrix.multiplyMatrices(this.matrix(4, m1), seat); if (this.big !== 1) this.head.group.matrix.multiply(m3.makeTranslation(0, (this.big - 1) * 0.13, 0)).multiply(m3.makeScale(this.big, this.big, this.big)); if (this.cap.children.length) { this.cap.matrix.copy(m1).multiply(m3.makeTranslation(center[0], center[1], center[2])); this.cap.matrixWorldNeedsUpdate = true; } this.chestM.multiplyMatrices(this.matrix(2, m1), seat);
    // lying down turns her on her back around the middle of the bed
    const l = this.lie; m1.makeRotationX(-Math.PI / 2 * l); m1.setPosition(0, 0.12 * l, 0.84 * l); this.root.matrix.copy(m1); this.root.matrixWorldNeedsUpdate = true;
    const h = W[15]!; const palm = a.copy(this.arm); palm.x *= -1; const inn = b.copy(this.armIn); inn.x *= -1; palm.multiplyScalar(0.062).addScaledVector(inn, 0.026).applyQuaternion(h.q).add(h.p);
    this.hold.matrix.compose(palm, q1.copy(W[2]!.q), ONE); this.hold.matrixWorldNeedsUpdate = true; this.head.group.matrixWorldNeedsUpdate = true;
  }
  private matrix(i: number, o: THREE.Matrix4): THREE.Matrix4 { const w = this.world[i]!; const at = this.bone[i]!.at; o.compose(w.p, w.q, ONE); return o.multiply(m3.makeTranslation(-at.x, -at.y, -at.z)); }
  /** Hair and loose cloth follow a moment later. */
  private swing(dt: number): void {
    const g0 = this.group; const now = a.copy(this.world[4]!.p); now.applyAxisAngle(Y, g0.rotation.y).add(g0.position); const ry = g0.rotation.y; const u = this.swayV; const s = this.sway;
    if (dt > 0) {
      const nv = b.copy(now).sub(this.last).divideScalar(Math.max(dt, 0.004)); if (nv.length() > 6) nv.set(0, 0, 0); const acc = c.copy(nv).sub(this.vel).clampLength(0, 1.2); this.vel.lerp(nv, 0.5); acc.applyAxisAngle(Y, -ry); const spin = clamp((ry - this.lastRy) / Math.max(dt, 0.004), -8, 8); if (Math.abs(ry - this.lastRy) > 2) this.lastRy = ry;
      const drag = c.set(acc.x, acc.y, acc.z); u.x += (-s.x * 60 - u.x * 5 - spin * 1.6) * dt - drag.x * 0.9; u.y += (-s.y * 60 - u.y * 5 - this.speed * 3) * dt - drag.z * 0.9 - drag.y * 0.35; s.addScaledVector(u, dt); s.clampLength(0, 0.55); s.y -= this.lie * dt * 6;
    }
    this.last.copy(now); this.lastRy = ry; this.group.updateWorldMatrix(true, false); m1.multiplyMatrices(this.group.matrixWorld, this.root.matrix).multiply(this.chestM); this.head.move(this.since, s.x * 0.8 + Math.sin(this.since * 1.1 + this.seed) * 0.03, s.y * 0.8 + Math.sin(this.since * 1.4 + this.seed) * 0.02, m1, this.reach(6), this.reach(13));
    const lap = this.pose === 'lie' ? 0.6 : this.seated ? 1 : 0; this.lap = this.mix === 1 && dt === 0 ? lap : this.lap + (lap - this.lap) * Math.min(1, dt * 9); this.body.material.uniforms.lap!.value = this.lap;
    (this.body.material.uniforms.sway!.value as THREE.Vector2).set(s.x * 0.10, s.y * 0.10);
  }
  /** 0 to 1: how far an arm is lifted out to the side, where a braid would hang. */
  private reach(i: number): number { const W = this.world; return ease(clamp((W[i + 1]!.p.y - W[i]!.p.y + 0.165) / 0.09, 0, 1)); }
  dispose(): void { this.gone = true; this.turn++; if (this.key) giveBack(this.key); this.key = ''; this.give(null); this.head.dispose(); this.body.material.dispose(); this.group.removeFromParent(); }
}
const m3 = new THREE.Matrix4();
/** How hair lies under a helmet. */
const UNDER: Hat = { c: [0, 0.02, -0.01], r: [0.205, 0.215, 0.215], n: [0, 0.87, -0.49, 0.02] };
/** How a tall bun or big puffs duck under the roof of a car. All other hair stays as it is. */
const DUCK: Hat = { c: [0, 0.0, -0.01], r: [0.275, 0.262, 0.29], n: [0, 1, 0, 0.10] };
/** Two bones reaching from J to a target, bending towards the pole. Moves the target closer if it is out of reach. */
function bend(J: THREE.Vector3, to: THREE.Vector3, pole: THREE.Vector3, l1: number, l2: number, out: THREE.Vector3): THREE.Vector3 {
  const dir = f.copy(to).sub(J); let len = dir.length(); const max = (l1 + l2) * 0.9995; dir.divideScalar(len || 1); if (len > max) { len = max; to.copy(J).addScaledVector(dir, len); }
  const x = (l1 * l1 - l2 * l2 + len * len) / (2 * len); const h = Math.sqrt(Math.max(0, l1 * l1 - x * x)); const p = g.copy(pole).addScaledVector(dir, -pole.dot(dir)).normalize(); return out.copy(J).addScaledVector(dir, x).addScaledVector(p, h);
}
const bx = v(); const by = v(); const bz = v();
function basis(dir: THREE.Vector3, near: THREE.Vector3, o: THREE.Matrix4): THREE.Matrix4 { bx.copy(dir).normalize(); by.copy(near).addScaledVector(bx, -near.dot(bx)); if (by.lengthSq() < 1e-6) by.copy(X).addScaledVector(bx, -X.dot(bx)); by.normalize(); bz.crossVectors(bx, by); return o.makeBasis(bx, by, bz); }
