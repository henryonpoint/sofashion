import * as THREE from 'three';
import { carDef, SPOTS, type CarLook } from '../../game/cars';
import type { Seat } from '../../world/rides/kit';
import type { Person } from '../../world/person';
import type { Drive } from '../doll';
import type { Cab } from '../cab';
import { world } from '../material';
import { FINISHES as MADE_OF } from '../shapes';
import { atlas, plateLetters, stickerNo } from './atlas';
import { charm, dish, extra, lamp, slab } from './bits';
import { Mesher, place, type P3 } from './mesh';
import type { Model } from './common';
import { modelOf } from './models';
import { helmet, scooter } from './scooter';
import { sliders } from './slide';
import { carMaterials, farMaterial, finishNo, M, wrapNo } from './shader';
import { wheel } from './wheels';

/** What moves on a car while it drives. `steer` -1 right to 1 left, `v` in m/s. `blink` is the turn signal: 1 left, -1 right. */
export interface CarMove { v: number; steer: number; brake?: boolean; night?: boolean; blink?: -1 | 0 | 1 }
/**
 * One car, built from its look. It faces +z and stands on y = 0. Seat 0 is the driver (left side, +x), seat 1 beside her, the rest behind.
 * Call `step` every frame while somebody is in it (it also puts hands on the wheel and belts on), and once after that when it only stands there.
 */
export interface CarView {
  group: THREE.Group; seats: Seat[]; size: [length: number, height: number, width: number];
  step(dt: number, m: CarMove): void;
  /** Folds the roof away, or back. Only on cars with `open`. */
  roof(down: boolean, now?: boolean): void;
  /** Only on the van: opens or shuts the sliding side doors (both, or 1 her side, -1 the other). Keep calling `step`. They shut by themselves when the car drives off. */
  slide?(open: boolean, now?: boolean, side?: 1 | -1): void;
  /** Other colors, wheels, stickers … on the same model. */
  restyle(look: CarLook): void;
  /** Only on a car with a sunroof: where her feet go when she stands in it and waves (parked, roof open). */
  hatch?: P3;
  dispose(): void;
}

// ---------- shapes shared by all cars of one kind ----------
interface Shared { geo: Record<string, THREE.BufferGeometry>; users: number }
const shared = new Map<string, Shared>();
function borrow(key: string, make: () => Record<string, THREE.BufferGeometry>): Record<string, THREE.BufferGeometry> { let s = shared.get(key); if (!s) { s = { geo: make(), users: 0 }; shared.set(key, s); } s.users++; return s.geo; }
function giveBack(key: string): void { const s = shared.get(key); if (s && --s.users <= 0) { for (const g of Object.values(s.geo)) g.dispose(); shared.delete(key); } }
const one = (f: (m: Mesher) => void): THREE.BufferGeometry => { const m = new Mesher(); f(m); return m.done(); };
/** Dark sills between the wheels and a dark belly, so no light shows under a car. */
function below(d: Model, m: Mesher): void {
  if (d.fork) return; const b = d.body; const { zf, zr, r } = d.wheel; const [z0, z1] = [zr + r * 1.06, zf - r * 1.06]; const c = (z0 + z1) / 2; const low = b.at(c).bot; const top = Math.min(low + 0.07, (b.s.cabin?.[0]?.floor ?? 9) - 0.012); const y = low - 0.055; const w = b.x(c, low + 0.03) * 2 - 0.02;
  m.blob([0, (top + y) / 2, c], [w, top - y, z1 - z0], M.dark, '#2b2733', { e: 0.12, e2: 0.4, nu: 12, nv: 4 }); const [a, e] = [b.s.z[0] + 0.22, b.s.z[1] - 0.22]; m.blob([0, low + 0.01, (a + e) / 2], [Math.min(0.9, w * 0.62), 0.13, e - a], M.dark, '#2b2733', { e: 0.12, nu: 8, nv: 4 });
}
const shapes = (model: string, d: Model): Record<string, THREE.BufferGeometry> => borrow(`car ${model}`, () => {
  const m = new Mesher(); const g = new Mesher(); d.build(m, g, false); below(d, m); const out: Record<string, THREE.BufferGeometry> = { shell: m.done(), glass: g.done() }; if (d.fork) { const f = new Mesher(); d.fork.build(f); out.fork = f.done(); }
  if (d.soft) { const a = new Mesher(); const b = new Mesher(); d.soft.build(a, b); out.soft = a.done().translate(0, -d.soft.y, -d.soft.z); if (b.tris) out.pane = b.done().translate(0, -d.soft.y, -d.soft.z); } return out;
});
/** Her steering wheel, turned round z. */
const helm = (): THREE.BufferGeometry => borrow('helm', () => ({ g: one((m) => { const c = '#3b3548'; m.rope(Array.from({ length: 20 }, (_, i): P3 => [Math.cos(i / 20 * 6.2832) * 0.13, Math.sin(i / 20 * 6.2832) * 0.13, 0]), 0.016, 12, c, { shut: true, n: 6, up: [0, 0, 1] }); for (const a of [0.12, Math.PI - 0.12, -Math.PI / 2]) m.rope([[0, 0, -0.015], [Math.cos(a) * 0.12, Math.sin(a) * 0.12, 0]], 0.02, M.chrome, '#eceaf4', { ry: 0.007, n: 4, up: [0, 0, 1], cap: false }); m.blob([0, 0, -0.012], [0.085, 0.085, 0.04], 12, c, { e: 0.9, nu: 10, nv: 5 }); m.turn([[0.024, -0.036], [0, -0.04]], M.chrome, '#ffd257', { n: 10 }); }) })).g!;
/** A seat belt from her outer shoulder to the buckle. */
const strap = (): THREE.BufferGeometry => borrow('strap', () => ({ g: one((m) => { m.rope([[0.165, 0.60, -0.16], [0.135, 0.605, -0.03], [0.105, 0.55, 0.095], [0.06, 0.46, 0.150], [0.0, 0.34, 0.170], [-0.075, 0.21, 0.165], [-0.15, 0.10, 0.10], [-0.185, 0.04, -0.02]], 0.021, 9, '#5d566e', { ry: 0.0045, n: 4, up: [0, 0.25, 1] }); m.rope([[-0.185, 0.05, -0.02], [-0.12, 0.125, 0.155], [0, 0.135, 0.185], [0.12, 0.125, 0.155], [0.185, 0.05, -0.02]], 0.004, 9, '#5d566e', { ry: 0.021, n: 4 }); m.blob([-0.185, 0.03, 0], [0.05, 0.07, 0.05], 0, '#ff5f83', { e: 0.4, nu: 8, nv: 4 }); }) })).g!;
/** Shadow, light under the car and light on the road ahead, all on one flat sheet. By day it is only as big as the shadow. */
const sheet = (): THREE.BufferGeometry => borrow('sheet', () => ({ g: new THREE.PlaneGeometry(1, 1, 1, 1).rotateX(-Math.PI / 2) })).g!;
const GLOW: Record<string, string> = { none: '#000000', pink: '#ff4f9a', blue: '#3fa8ff', violet: '#9a5cff', gold: '#ffb52e', rainbow: '#ffffff' };
const ground = (l: number, w: number): THREE.ShaderMaterial => new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, premultipliedAlpha: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
  uniforms: { uNight: world.uNight, uTime: world.uTime, uHalf: { value: new THREE.Vector2(w / 2, l / 2) }, uLit: { value: 0 }, uGlow: { value: new THREE.Color() }, uRain: { value: 0 }, uTail: { value: 0 } },
  vertexShader: 'uniform vec2 uHalf; uniform float uLit, uNight; varying vec2 vP; void main(){ float far=mix(0.45,9.5,step(0.01,uLit)); float side=mix(0.45,1.5,step(0.01,max(uLit,uNight))); vP=vec2(position.x*2.0*(uHalf.x+side), position.z<0.0?-uHalf.y-side:uHalf.y+max(far,side)); gl_Position=projectionMatrix*modelViewMatrix*vec4(vP.x,0.0,vP.y,1.0); }',
  fragmentShader: 'uniform vec2 uHalf; uniform float uLit, uNight, uRain, uTime, uTail; uniform vec3 uGlow; varying vec2 vP; void main(){ vec2 q=abs(vP)-uHalf+0.32; float d=length(max(q,0.0))+min(max(q.x,q.y),0.0)-0.32; float sh=(1.0-smoothstep(-0.30,0.22,d))*0.44; vec3 c=vec3(0.227,0.114,0.36)*sh*(1.0-0.5*uNight); vec3 g=uGlow; if(uRain>0.5) g=0.55+0.45*cos(vP.y*1.3+uTime*1.2+vec3(0.0,2.1,4.2)); c+=g*uNight*(1.0-smoothstep(-0.25,0.95,d))*0.85; float z=vP.y-uHalf.y; if(z>-0.1&&uLit>0.0){ float w=0.42+z*0.19; float a=exp(-pow((abs(vP.x)-uHalf.x*0.62)/w,2.0)*1.7); float k=smoothstep(-0.1,1.3,z)*(1.0-smoothstep(2.5,9.2,z)); c+=vec3(1.0,0.90,0.66)*a*k*0.42*uLit; } float b=-vP.y-uHalf.y; if(b>-0.1) c+=vec3(1.0,0.12,0.2)*uTail*0.30*smoothstep(-0.1,0.25,b)*(1.0-smoothstep(0.2,1.3,b))*(1.0-smoothstep(uHalf.x*0.5,uHalf.x*1.2,abs(vP.x))); if(sh+c.r+c.g+c.b<0.008) discard; gl_FragColor=vec4(c,sh); }',
});

const Q = new THREE.Quaternion(); const E = new THREE.Euler(); const V = new THREE.Vector3(); const W = new THREE.Vector3(); const MX = new THREE.Matrix4();
const TILT = 0.44;
export function buildCar(model: string, look: CarLook): CarView {
  const def = carDef(model); const bike = def.kind === 'scooter'; const d = bike ? scooter() : modelOf(def.id); const [l, h, w] = def.size; const geo = shapes(def.id, d); const mat = carMaterials(atlas()); const u = mat.u;
  const group = new THREE.Group(); const body = new THREE.Group(); group.add(body); const mesh = (g: THREE.BufferGeometry, m: THREE.Material, to: THREE.Object3D = body, order = 0): THREE.Mesh => { const o = new THREE.Mesh(g, m); o.renderOrder = order; to.add(o); return o; };
  const shell = mesh(geo.shell!, mat.body); const panes = geo.glass!.attributes.position!.count ? mesh(geo.glass!, mat.glass, body, 3) : null;
  // The model's own places for lines, holes and pictures.
  const a = d.body.s.arch; if (a) { u.uArch!.value.set(a.zf, a.zr, a.y, a.r); u.uArchIn!.value.x = a.deep; } if (d.split) u.uSplit!.value.set(...d.split); d.doors.forEach((q, i) => u.uDoors!.value[i].set(...q)); if (d.hood) u.uHoodLine!.value.set(...d.hood); if (d.lid) u.uLidLine!.value.set(...d.lid); u.uPlateAt!.value[0].set(0, d.plates[0]?.[1] ?? -9, 0, 0); u.uPlateAt!.value[1].set(d.plates[1][0], d.plates[1][1], 0, 0); u.uPlateSize!.value.set(...(d.plateSize ?? [0.21, 0.07])); u.uSpotOf!.value[0].y = d.hoodFront ? 2 : 1; u.uBox!.value.set(d.body.s.z[0], d.body.s.z[1], w / 2, d.body.s.mid);
  const bits = mesh(new THREE.BufferGeometry(), mat.body); const hang = mesh(new THREE.BufferGeometry(), mat.body); if (d.mirror) hang.position.set(...d.mirror);
  const wh = d.wheel; const four = wh.one ? 2 : 4; const wheels = new THREE.InstancedMesh(new THREE.BufferGeometry(), mat.body, four); wheels.frustumCulled = false; group.add(wheels); let wheelKey = '';
  const helmO = new THREE.Group(); const front = d.fork; if (front) { helmO.position.set(...front.at); mesh(geo.fork!, mat.body, helmO); } else { const s = d.seats[0]!; helmO.position.set(s[0], s[1] + 0.372, s[2] + 0.318); helmO.rotation.x = TILT; mesh(helm(), mat.body, helmO); } body.add(helmO);
  const fold = d.soft ? new THREE.Group() : null; let pane: THREE.Mesh | null = null; if (fold && d.soft) { fold.position.set(0, d.soft.y, d.soft.z); mesh(geo.soft!, mat.body, fold); if (geo.pane) pane = mesh(geo.pane, mat.glass, fold, 3); body.add(fold); }
  const belts = bike ? null : new THREE.InstancedMesh(strap(), mat.body, d.seats.length); if (belts) { belts.count = 0; belts.frustumCulled = false; body.add(belts); }
  const lightMat = ground(l, w); const floor = mesh(sheet(), lightMat, group, 1); floor.position.y = 0.032; floor.frustumCulled = false; const gu = lightMat.uniforms;
  const on = new THREE.Object3D(); body.add(on); const seats: Seat[] = d.seats.slice(0, def.seats).map((p, i) => ({ on, p, ry: d.turned?.includes(i) ? 180 : 0, who: null }));

  let now = look; let down = look.down && !!def.open ? 1 : 0; let want = down; let bitsKey = ''; let charmKey = ''; let gone = false;
  const dress = (): void => {
    const k = now; u.uCarA!.value.set(k.a); u.uCarB!.value.set(k.b); u.uRim!.value.set(k.rim); u.uWrapCol!.value.set(k.wrapCol); u.uSeatCol!.value.set(k.seatCol); u.uPlateCol!.value.set(k.plateCol); u.uFinish!.value = finishNo(k.finish); u.uWrap!.value = wrapNo(k.wrap); u.uSeatId!.value = MADE_OF.indexOf(k.seat as 'velvet') + 1; u.uChars!.value = plateLetters(k.plate, u.uText!.value as Float32Array);
    SPOTS.forEach((s, i) => { const q = d.spots[i]!; u.uSpot!.value[i].set(q[0], i === 0 && !d.hoodFront ? -q[1] : q[1], q[2], stickerNo(k.stickers[s])); }); gu.uGlow!.value.set(GLOW[k.glow] ?? '#000000'); gu.uRain!.value = k.glow === 'rainbow' ? 1 : 0;
    if (wheelKey !== k.wheel) { const old = wheelKey; wheelKey = k.wheel; wheels.geometry = borrow(`wheel ${k.wheel}`, () => ({ g: wheel(k.wheel) })).g!; if (old) giveBack(`wheel ${old}`); }
    const open = !!d.deck && down > 0.5; const key = `${k.face} ${k.extra} ${open}`; if (key !== bitsKey) { bitsKey = key; const was = bits.geometry; bits.geometry = one((m) => { for (const q of d.lamps) lamp(m, k.face, q); extra(m, k.extra, open ? d.deck! : d.top); }); was.dispose(); }
    if (charmKey !== k.charm) { charmKey = k.charm; const was = hang.geometry; hang.geometry = one((m) => { if (d.mirror) charm(m, k.charm); }); was.dispose(); hang.visible = k.charm !== 'none' && !!d.mirror; }
  };
  const roofAt = (k: number): void => { if (!fold || !d.soft) return; const e = k * k * (3 - 2 * k); const { to, lift } = d.soft; if (d.soft.slide) { fold.position.set(0, d.soft.y + lift * Math.min(1, e * 5), d.soft.z - e * d.soft.slide); } else if (d.soft.roll) { fold.scale.set(1, 1 - e * (1 - to[0]), 1 - e * (1 - to[1])); fold.position.y = d.soft.y + lift * e; } else { fold.scale.set(1 - 0.06 * e, 1 - e * (1 - to[0]), 1 - e * (1 - to[1])); fold.rotation.x = -Math.sin(e * Math.PI) * 0.55; fold.position.y = d.soft.y + lift * Math.sin(e * Math.PI) - e * 0.03; } u.uFold!.value = e; if (pane) pane.visible = k < 0.15; };
  // Sliding doors are cut out the first time one opens, and put away again when both are shut.
  const sl = d.slider; const doors = [{ o: new THREE.Group(), k: 0, to: 0, s: 1 }, { o: new THREE.Group(), k: 0, to: 0, s: -1 }]; let isCut = false; if (sl) for (const q of doors) { q.o.visible = false; body.add(q.o); }
  const slideAt = (): void => { if (!sl) return; const any = doors.some((q) => q.k > 0); if (any && !isCut) { isCut = true; const g = borrow(`slide ${def.id}`, () => sliders(geo.shell!, geo.glass!, d.body, sl)); for (const [q, n] of [[doors[0]!, 'left'], [doors[1]!, 'right']] as const) { mesh(g[n]!, mat.body, q.o); mesh(g[`${n}Glass`]!, mat.glass, q.o, 3); } cutGeo = g; } if (!isCut) return; shell.geometry = any ? cutGeo.shell! : geo.shell!; if (panes) panes.geometry = any ? cutGeo.glass! : geo.glass!; for (const q of doors) { q.o.visible = any; const e = (a: number, b: number): number => { const x = Math.max(0, Math.min(1, (q.k - a) / (b - a))); return x * x * (3 - 2 * x); }; q.o.position.set(q.s * sl.out * e(0, 0.28), 0, -sl.back * e(0.16, 1)); } }; let cutGeo: Record<string, THREE.BufferGeometry> = {};
  const party = u.uParty!; if (d.party) party.value = 0.6;
  let roll = 0; let steer = 0; let lit = 0; let t = Math.random() * 9; let lastV = 0; let pitch = 0; const sw = { x: 0, z: 0, vx: 0, vz: 0 }; const inside = new Map<Seat, Person>(); let hats: { geo: THREE.BufferGeometry; l: THREE.Mesh[] } | null = null;
  const place4 = (): void => { for (let i = 0; i < four; i++) { const fr = wh.one ? i === 0 : i < 2; const s = wh.one ? 1 : i % 2 ? -1 : 1; const st = fr ? steer * 0.48 : 0; Q.setFromEuler(E.set(s > 0 ? roll : -roll, st + (s > 0 ? 0 : Math.PI), 0, 'YXZ')); MX.compose(V.set(s * (fr ? wh.x : wh.xr ?? wh.x), wh.r, fr ? wh.zf : wh.zr), Q, W.set(wh.w / 0.66, wh.r, wh.r)); if (front && fr) { MX.compose(V.set(0, wh.r, wh.zf), Q.setFromEuler(E.set(roll, 0, 0)), W.set(wh.w / 0.66, wh.r, wh.r)); MX.premultiply(front.turned(steer * 0.5)); } wheels.setMatrixAt(i, MX); } wheels.instanceMatrix.needsUpdate = true; };
  // With a soft roof down there are no side windows either; under a rolled one they stay.
  const cab: Cab | null = d.cab ? { ...d.cab, at: body.matrixWorld } : null; const people = (): void => {
    if (cab && d.cab && d.soft) { const open = down > 0.02; const soft = !d.soft.roll && !d.soft.slide; cab.top = open ? (d.soft.slide ? d.cab.top : 9) : d.cab.top; cab.lean = open && soft ? -4 : d.cab.lean; cab.back = open && soft ? -9 : d.cab.back; }
    let n = 0; seats.forEach((s, i) => {
      const who = s.who; const was = inside.get(s); if (was && was !== who) { was.doll.drive = null; was.doll.helmet(null); was.doll.duck(false); was.doll.cab(null); inside.delete(s); } if (!who) return; inside.set(s, who); const how: Drive['how'] = bike ? (i ? 'ride' : 'bar') : i ? 'car' : 'wheel'; const g = who.doll.drive; if (g) { g.turn = steer; g.how = how; } else who.doll.drive = { turn: steer, how }; if (!bike) { who.doll.duck(down < 0.5); who.doll.cab(cab); }
      if (belts) { MX.makeRotationY(s.ry * Math.PI / 180).scale(W.set((s.p[0] < -0.01 !== s.ry > 0 ? -1 : 1) * who.doll.group.scale.x, 1, 1)).setPosition(...s.p); belts.setMatrixAt(n++, MX); }
      if (bike && !hats) hats = { geo: helmet(), l: [] }; if (bike && hats) { const o = hats.l[i] ??= new THREE.Mesh(hats.geo, mat.body); who.doll.helmet(o); }
    }); if (belts) { belts.count = n; belts.instanceMatrix.needsUpdate = true; }
  };
  dress(); roofAt(down); place4();
  return {
    group, seats, size: [l, h, w], hatch: d.hatch,
    step(dt, m) {
      if (gone) return; const e = (k: number): number => 1 - Math.exp(-dt * k); t += dt; roll = (roll + m.v * dt / wh.r) % (Math.PI * 2); steer += (m.steer - steer) * (dt ? e(12) : 1); const acc = dt ? Math.max(-8, Math.min(8, (m.v - lastV) / dt)) : 0; lastV = m.v; const go = Math.min(1, Math.abs(m.v) / 12);
      lit += ((m.night ? 1 : 0) - lit) * (dt ? e(8) : 1); if (lit < 0.01) lit = 0; u.uLit!.value = lit; u.uBrake!.value = m.brake ? 1 : 0; gu.uLit!.value = lit * world.uNight.value; gu.uTail!.value = lit * world.uNight.value * (m.brake ? 1 : 0.4); const bl = Math.sin(t * 8.5) > 0 ? 1 : 0; u.uBlink!.value.set(m.blink === 1 ? bl : 0, m.blink === -1 ? bl : 0);
      const lean = steer * go; body.rotation.z += ((bike ? -lean * 0.24 : lean * 0.05) - body.rotation.z) * e(6); pitch += (-acc * (bike ? 0.004 : 0.0055) - pitch) * e(5); body.rotation.x = pitch; body.position.y = (Math.sin(t * 9.1) * 0.0035 + Math.sin(t * 5.3) * 0.005) * go; if (bike) { wheels.rotation.z = body.rotation.z; }
      if (front) helmO.setRotationFromMatrix(front.turned(steer * 0.5)); else helmO.children[0]!.rotation.z = -steer * 0.8;
      // The charm swings: back when she speeds up, outwards in a bend.
      if (dt) { const k = Math.min(dt, 0.04); sw.vx += (-sw.x * 46 - sw.vx * 1.9 + acc * 1.5 + Math.sin(t * 7) * go * 0.9) * k; sw.vz += (-sw.z * 46 - sw.vz * 1.9 + lean * 11 + Math.sin(t * 5.7) * go * 0.7) * k; sw.x += sw.vx * k; sw.z += sw.vz * k; } hang.rotation.set(Math.max(-0.7, Math.min(0.7, sw.x)) - body.rotation.x, 0, Math.max(-0.7, Math.min(0.7, sw.z)) - body.rotation.z);
      if (down !== want) { const was = down > 0.5; down = want > down ? Math.min(want, down + dt / 1.1) : Math.max(want, down - dt / 1.1); roofAt(down); if (was !== down > 0.5) dress(); }
      if (sl) { let moved = false; for (const q of doors) { if (Math.abs(m.v) > 0.4) q.to = 0; if (q.k !== q.to) { q.k = q.to > q.k ? Math.min(q.to, q.k + dt / 0.9) : Math.max(q.to, q.k - dt / 0.9); moved = true; } } if (moved) slideAt(); }
      if (d.party) party.value += ((Math.abs(m.v) < 0.2 ? 0.6 : 0.35) - party.value) * e(2);
      place4(); people(); const her = seats[0]!; if (her.who && !bike) { body.updateWorldMatrix(true, false); u.uHer!.value.set(her.p[0], her.p[1] + 0.84, her.p[2] + 0.06).applyMatrix4(body.matrixWorld); } else u.uHer!.value.set(0, -99, 0);
    },
    roof(d2, fast) { if (!def.open) return; want = d2 ? 1 : 0; now = { ...now, down: d2 }; if (fast) { down = want; roofAt(down); dress(); } },
    slide: sl ? (open, fast, side) => { for (const q of doors) if (!side || q.s === side) { q.to = open ? 1 : 0; if (fast) q.k = q.to; } if (fast) slideAt(); } : undefined,
    restyle(k) { const flip = !!def.open && k.down !== now.down; now = k; if (flip) want = k.down ? 1 : 0; dress(); },
    dispose() { if (gone) return; gone = true; for (const q of inside.values()) { q.doll.drive = null; q.doll.helmet(null); q.doll.duck(false); q.doll.cab(null); } inside.clear(); giveBack(`car ${def.id}`); if (isCut) giveBack(`slide ${def.id}`); giveBack(`wheel ${wheelKey}`); if (!front) giveBack('helm'); if (belts) { giveBack('strap'); belts.dispose(); } giveBack('sheet'); hats?.geo.dispose(); bits.geometry.dispose(); hang.geometry.dispose(); wheels.dispose(); mat.free(); lightMat.dispose(); group.removeFromParent(); },
  };
}

// ---------- cars far away ----------
/**
 * A light car for traffic and rows of parked cars: one mesh, about 1,200 triangles, one shared material, no people, wheels do not turn. It faces +z and stands on y = 0.
 * The shape is kept and shared per kind and color, so call it as often as you like and never dispose what it gives back; just take the group out of the scene.
 * For many at once, use `(group.children[0] as THREE.Mesh)`'s geometry and material in an InstancedMesh.
 */
export function buildTraffic(kind: string, color: string): THREE.Group {
  const def = carDef(kind); const key = `far ${def.id} ${color}`; const geo = borrow(key, () => {
    const d = def.kind === 'scooter' ? scooter() : modelOf(def.id); const m = new Mesher(); d.build(m, null, true); const { r, zf, zr } = d.wheel; const b = d.body; if (!d.fork) { below(d, m); const q = d.lamps[0]!.at.elements; dish(m, slab(0.24, 0.06, 0.5, 8), [[1, 0], [0, 0]], M.dark, '#2f2938', b.on([0, q[13]! - 0.03, 0], [0, 0, 1], 0.4, 0.02)); }
    for (const z of [zf, zr]) for (const s of d.wheel.one ? [1] : [1, -1]) { const x = d.wheel.one ? d.wheel.w / 2 : z === zr && d.wheel.xr ? d.wheel.xr + 0.05 : d.wheel.out ?? b.x(z, d.wheel.r) + 0.012; const at = place([s * x, r, z], [0, s * 90, 0]); m.turn([[r * 1.13, -0.004], [r, 0.01], [r * 0.64, 0.034]], (i) => (i ? M.tire : M.dark), (i) => (i ? '#3b3544' : '#2b2733'), { n: 11, m: at }); m.turn([[r * 0.64, 0.034], [0, 0.024]], M.chrome, '#e6e4ee', { n: 8, m: at }); if (d.wheel.one) m.turn([[r, 0.0], [r * 0.64, 0.0], [0, 0]], M.tire, '#3b3544', { n: 12, m: place([-x, r, z], [0, -90, 0]) }); }
    for (const q of d.lamps) m.turn([[q.r * 1.1, 0], [q.r, 0.05], [0, 0.09]], (i) => (i ? M.lens : M.chrome), '#f4f8ff', { n: 8, m: q.at.clone().multiply(new THREE.Matrix4().makeScale(q.sx ?? 1, q.sy ?? 1, 1)) });
    const g = m.done(); const c = g.attributes.color!; const A = new THREE.Color(color); const B = new THREE.Color(def.look.b ?? '#fff6ec'); const p = g.attributes.position!; for (let i = 0; i < c.count; i++) { const id = Math.round(c.getW(i) * 255); const t = i - i % 3; const low = d.split && id === M.paint && (p.getY(t) + p.getY(t + 1) + p.getY(t + 2)) / 3 < d.split[0]; const k = id === M.paint && !low || id === M.lid ? A : low || id === M.second || id === M.soft ? B : null; if (k) c.setXYZW(i, k.r * c.getX(i), k.g * c.getY(i), k.b * c.getZ(i), 100 / 255); } return { g };
  }).g!;
  const o = new THREE.Group(); o.add(new THREE.Mesh(geo, farMaterial())); return o;
}
