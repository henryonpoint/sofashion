import * as THREE from 'three';
import type { Look, Part, Wear } from '../game/types';
import face from '../data/face.json';
import hair from '../data/hair.json';
import wear from '../data/wear.json';
import { BROWS, drawFace, FACE_SIZE, type FaceState, type Mood } from './face';
import { toyMaterial } from './material';
import { fabric } from './patterns';
import { buildParts, COLSETS, HEAD, headShape, resolveColor, TORSO } from './shapes';

export type Bone = 'torso' | 'hips' | 'head' | 'armU' | 'armF' | 'hand' | 'legU' | 'legF' | 'foot' | 'handL';
interface Garment { id: string; name: string; cols: string; on: Partial<Record<Bone, Part[]>>; dress?: boolean; swim?: boolean; lift?: number }
export type WearSlot = 'top' | 'bottom' | 'coat' | 'shoes' | 'socks' | 'bag' | 'glasses' | 'hat' | 'jewel';
export const WEAR = wear as unknown as Record<WearSlot, Garment[]>;
export const wearColors = (slot: WearSlot, id: string): string[][] => {
  const g = WEAR[slot].find((q) => q.id === id) ?? WEAR[slot][0]!;
  return (wear as unknown as Record<string, string[][]>)[g.cols] ?? COLSETS[g.cols] ?? [];
};

const LEG = 0.27;
const ARM = 0.155;
const HIP = 0.06;
const FOOT = 0.075;
type J = 'torso' | 'head' | 'aUL' | 'aUR' | 'aFL' | 'aFR' | 'lUL' | 'lUR' | 'lFL' | 'lFR' | 'hair' | 'handL' | 'handR';
const JOINTS: J[] = ['torso', 'head', 'aUL', 'aUR', 'aFL', 'aFR', 'lUL', 'lUR', 'lFL', 'lFR', 'hair', 'handL', 'handR'];
type Rig = Partial<Record<J, [number, number, number]>> & { y?: number; tilt?: number; roll?: number; sq?: number };
export type Pose = 'idle' | 'walk' | 'sit' | 'lie' | 'wave' | 'dance' | 'cheer' | 'dangle' | 'eat' | 'giggle' | 'pose' | 'nails' | 'twirl' | 'none';

export class Person {
  handPos(v: THREE.Vector3): THREE.Vector3 { this.j.handL.updateWorldMatrix(true, false); return this.j.handL.localToWorld(v.set(0, -0.055, 0)); }
  readonly group = new THREE.Group();
  readonly body = new THREE.Group();
  private j = {} as Record<J, THREE.Group>;
  private meshes: THREE.Mesh[] = [];
  private mat = toyMaterial({ cloth: true, soft: true });
  private faceMat: THREE.ShaderMaterial;
  private faceTex: THREE.CanvasTexture;
  private ctx: CanvasRenderingContext2D;
  private lift = 0;
  look: Look;
  mood: Mood = 'smile';
  pose: Pose = 'idle';
  /** Where the eyes look, -1 to 1. */
  gaze = { x: 0, y: 0 };
  private poseT = 0;
  private drawn = '';
  private blinkIn = 2;
  private cur = new Map<J, THREE.Euler>();
  private curY = 0;
  private curTilt = 0;
  private curRoll = 0;
  private sq = 1;
  headMesh!: THREE.Mesh;

  /** `only` draws a single piece on its own, for the closet pictures. */
  constructor(look: Look, private only?: WearSlot | 'hair') {
    this.look = look;
    const cv = document.createElement('canvas');
    cv.width = cv.height = FACE_SIZE;
    this.ctx = cv.getContext('2d')!;
    this.faceTex = new THREE.CanvasTexture(cv);
    this.faceTex.colorSpace = THREE.NoColorSpace;
    this.faceTex.anisotropy = 4;
    this.faceMat = toyMaterial({ map: this.faceTex, soft: true });
    for (const k of JOINTS) { this.j[k] = new THREE.Group(); this.cur.set(k, new THREE.Euler()); }
    const { j } = this;
    this.group.add(this.body);
    this.body.add(j.torso, j.lUL, j.lUR);
    j.torso.add(j.head, j.aUL, j.aUR);
    j.head.add(j.hair);
    j.aUL.add(j.aFL); j.aUR.add(j.aFR); j.aFL.add(j.handL); j.aFR.add(j.handR);
    j.lUL.add(j.lFL); j.lUR.add(j.lFR);
    j.head.position.set(0, 0.385, 0);
    j.aUL.position.set(0.128, 0.292, 0); j.aUR.position.set(-0.128, 0.292, 0);
    j.aFL.position.y = j.aFR.position.y = -ARM;
    j.handL.position.y = j.handR.position.y = -ARM + 0.012;
    j.lUL.position.set(0.066, -HIP, 0); j.lUR.position.set(-0.066, -HIP, 0);
    j.lFL.position.y = j.lFR.position.y = -LEG;
    this.setLook(look);
  }

  private garment(slot: WearSlot, w: Wear): { g: Garment; cols: string[] } {
    const g = WEAR[slot].find((q) => q.id === w.id) ?? WEAR[slot][0]!;
    const set = wearColors(slot, w.id);
    return { g, cols: set[w.col % set.length] ?? [] };
  }

  /** Rebuild the model. Shapes are merged so a whole person is about 14 draw calls. */
  setLook(look: Look): void {
    this.look = look;
    for (const m of this.meshes) { m.removeFromParent(); m.geometry.dispose(); }
    this.meshes = [];
    this.drawn = '';
    const skin = wear.skins[look.skin] ?? wear.skins[1]!;
    const bones: Record<string, { parts: Part[] }> = {};
    const put = (b: string, parts: Part[], cols: string[]): void => {
      const list = (bones[b] ??= { parts: [] }).parts;
      for (const p of parts) list.push({ ...p, c: resolveColor(p.c, cols), ...(p.c2 ? { c2: resolveColor(p.c2, cols) } : {}) });
    };
    const top = this.garment('top', look.top);
    const bottom = this.garment('bottom', look.bottom);
    const shoes = this.garment('shoes', look.shoes);
    this.lift = shoes.g.lift ?? 0;
    const S = [skin];
    const only = this.only;
    // Body
    if (!only) {
    put('torso', [{ s: 'lathe', d: [28], pts: TORSO, sc: [1, 1, 0.8], c: 'a' }], S);
    put('hips', [{ s: 'ball', d: [0.108, 0.058, 0.09], p: [0, -0.098, 0], c: 'a' }], S);
    put('armU', [{ s: 'ball', d: [0.043], p: [0, -0.043, 0], c: 'a' }, { s: 'cyl', d: [0.034, ARM, 0.041], r: 0.004, p: [0, -ARM, 0], c: 'a' }, { s: 'ball', d: [0.034], p: [0, -ARM - 0.034, 0], c: 'a' }], S);
    put('armF', [{ s: 'cyl', d: [0.027, ARM, 0.034], r: 0.004, p: [0, -ARM, 0], c: 'a' }], S);
    put('legU', [{ s: 'cyl', d: [0.049, LEG, 0.062], r: 0.004, p: [0, -LEG, 0], c: 'a' }, { s: 'ball', d: [0.062], p: [0, -0.062, 0], c: 'a' }, { s: 'ball', d: [0.049], p: [0, -LEG - 0.049, 0], c: 'a' }], S);
    put('legF', [{ s: 'cyl', d: [0.035, LEG, 0.05], r: 0.004, p: [0, -LEG, 0], c: 'a' }, { s: 'ball', d: [0.047, 0.07, 0.046], p: [0, -0.15, -0.006], c: 'a' }], S);
    put('foot', [{ s: 'ball', d: [0.036], p: [0, -0.036, 0], c: 'a' }, { s: 'ball', d: [0.037, 0.021, 0.08], p: [0, -0.05, 0.03], c: 'a' }], S);
    put('hand', this.hand(skin), S);
    }
    // Clothes
    const tag = (parts: Part[] | undefined, k: 1 | 2): Part[] => (parts ?? []).map((p) => (p.pat ? { ...p, pat: k } : p));
    const covered = !only && look.coat.id !== 'none';
    if (!only || only === 'top') for (const [b, parts] of Object.entries(top.g.on)) {
      let list = tag(parts, 1);
      if (covered) {
        // Under a coat only the smooth base layer shows, so nothing pokes through.
        if (b === 'armU' || b === 'armF') continue;
        if (b === 'torso') list = list.filter((q) => q.s === 'shell' && (q.d[1] ?? 0) < 0.06).slice(0, 1).map((q) => ({ ...q, d: [0.012, q.d[1] ?? 0, q.d[2] ?? 0.33, 0] }));
      }
      put(b, list, top.cols);
    }
    const longDress = top.g.dress;
    if ((!only || only === 'bottom') && !(longDress && !only) && !(top.g.swim && look.bottom.id === 'none')) for (const [b, parts] of Object.entries(bottom.g.on)) put(b, tag(parts, 2), bottom.cols);
    for (const [slot, w] of [['coat', look.coat], ['socks', look.socks], ['shoes', look.shoes], ['bag', look.bag], ['glasses', look.glasses], ['hat', look.hat], ['jewel', look.jewel]] as [WearSlot, Wear][]) {
      if (only && only !== slot) continue;
      // Tall boots hide frilly socks.
      if (!only && slot === 'socks' && ['tall-boots', 'snow-boots', 'chunky-boots'].includes(look.shoes.id) && (w.id === 'ankle' || w.id === 'warmers')) continue;
      const q = this.garment(slot, w);
      for (const [b, parts] of Object.entries(q.g.on)) put(b, (parts ?? []).map((p) => ({ ...p, pat: undefined }) as Part), q.cols);
    }
    // Head and hair
    const earX = HEAD[0] * 0.97;
    if (!only) put('head', [{ s: 'ball', d: [0.03, 0.045, 0.026], p: [earX, -0.105, 0.0], c: 'a', mir: 'x' }], S);
    const hc = hair.colors[look.hair.col % hair.colors.length]!.c;
    const style = hair.styles.find((h) => h.id === look.hair.id) ?? hair.styles[0]!;
    const pieces = hair.pieces as unknown as Record<string, Part[]>;
    if (!only || only === 'hair') put('hair', style.use.flatMap((u) => pieces[u] ?? []), hc);

    const mat = this.mat;
    const pat = (w: Wear): THREE.Texture => fabric(wear.patterns[w.pat ?? 0] ?? 'plain');
    mat.uniforms.uPatA!.value = pat(look.top);
    mat.uniforms.uPatB!.value = pat(look.bottom);
    (mat.uniforms.uPatColA!.value as THREE.Color).set(top.cols[1] ?? '#fff');
    (mat.uniforms.uPatColB!.value as THREE.Color).set(bottom.cols[1] ?? '#fff');

    const add = (b: string, to: THREE.Group, mirror = false): void => {
      const parts = bones[b]?.parts;
      if (!parts?.length) return;
      const g = buildParts(parts, [], false).get('')!;
      if (b === 'hair') this.shine(g);
      const m = new THREE.Mesh(g, mat);
      if (mirror) mirrorX(g);
      if (b === 'foot') m.position.y = -LEG;
      m.frustumCulled = false;
      to.add(m);
      this.meshes.push(m);
    };
    const { j } = this;
    add('torso', j.torso);
    add('hips', this.body as THREE.Group);
    add('hair', j.hair);
    add('head', j.head);
    for (const m of j.head.children) if (m !== j.hair) m.position.y = 0.235;
    j.hair.position.y = 0.235;
    for (const [b, l, r] of [['armU', j.aUL, j.aUR], ['armF', j.aFL, j.aFR], ['hand', j.handL, j.handR], ['legU', j.lUL, j.lUR], ['legF', j.lFL, j.lFR], ['foot', j.lFL, j.lFR]] as [string, THREE.Group, THREE.Group][]) { add(b, l); add(b, r, true); }
    add('handL', j.handL);
    if (only && only !== 'hair') return;
    // The skull, with the painted face as its front.
    const skull = headShape(new THREE.SphereGeometry(1, 32, 24), 0.995).toNonIndexed();
    skull.deleteAttribute('uv');
    paintAll(skull, skin);
    const sm = new THREE.Mesh(skull, mat);
    const front = headShape(new THREE.SphereGeometry(1, 28, 24, Math.PI / 2 - 1, 2, Math.PI / 2 - 0.9, 1.85), 1.004);
    paintAll(front, '#ffffff');
    const fm = new THREE.Mesh(front, this.faceMat);
    this.headMesh = fm;
    for (const m of [sm, fm]) { m.position.y = 0.235; m.frustumCulled = false; j.head.add(m); this.meshes.push(m); }
    this.redraw(0);
  }

  private hand(skin: string): Part[] {
    const { nails } = this.look;
    const out: Part[] = [{ s: 'ball', d: [0.024, 0.032, 0.03], p: [0, -0.05, 0], c: skin }];
    const rainbow = ['#ff8fb8', '#ffc56b', '#8be3b4', '#8fcfff', '#c6a0ff'];
    const col = wear.makeup[nails.col % wear.makeup.length]!;
    const long = nails.id === 'long' || nails.id === 'french' || nails.id === 'hearts';
    for (let i = 0; i < 5; i++) {
      const thumb = i === 4;
      const z = thumb ? 0.032 : -0.021 + i * 0.0145;
      const y = thumb ? -0.05 : -0.092 + Math.abs(i - 1.5) * 0.005;
      const e: [number, number, number] = thumb ? [-38, 0, 0] : [(1.5 - i) * 6, 0, 0];
      out.push({ s: 'cap', d: [0.0085, 0.056], p: [0, y, z], e, c: skin });
      if (nails.id === 'bare') continue;
      const nz = thumb ? z + 0.013 : z - (1.5 - i) * 0.0022;
      const ny = thumb ? y + 0.003 : y - (long ? 0.006 : -0.002);
      const L = long ? 0.0125 : 0.0085;
      const base = nails.id === 'french' ? '#ffd9e4' : nails.id === 'rainbow' ? rainbow[i]! : col;
      out.push({ s: 'ball', d: [0.0045, L, 0.0074], p: [0.0062, ny, nz], e, c: base });
      if (nails.id === 'french') out.push({ s: 'ball', d: [0.0048, 0.0045, 0.0076], p: [0.0064, ny - 0.002, nz], e, c: '#ffffff' });
      if (nails.id === 'hearts') out.push({ s: 'flat', d: [0.009, 0.009, 0.003], shape: 'heart', p: [0.0112, ny + L, nz], e: [0, 90, 0], c: '#ffffff' });
    }
    return out;
  }

  /** The glossy band that makes cartoon hair look silky. */
  private shine(g: THREE.BufferGeometry): void {
    const p = g.attributes.position!;
    const c = g.attributes.color!.array as Uint8Array;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i) / HEAD[0]; const y = p.getY(i) / HEAD[1]; const z = p.getZ(i) / HEAD[2];
      const r = Math.hypot(x, y, z);
      const az = Math.atan2(x, z);
      const b = r < 1.32 ? Math.exp(-(((y / r - 0.7 - 0.035 * Math.sin(az * 9)) / 0.075) ** 2)) * 0.42 : 0;
      const low = Math.min(1, Math.max(0.88, 0.95 + y * 0.06));
      for (let k = 0; k < 3; k++) { const v = c[i * 4 + k]! * low; c[i * 4 + k] = Math.min(255, v + (255 - v) * b); }
    }
  }

  setPose(p: Pose): void { if (p !== this.pose) { this.pose = p; this.poseT = 0; } }

  private target(t: number): Rig {
    const s = Math.sin;
    const br = s(t * 2.1);
    const rest = 0.2;
    const base: Rig = { torso: [0, 0, 0], head: [0.02 + br * 0.012, 0, s(t * 0.9) * 0.035], aUL: [0, 0, rest + br * 0.02], aUR: [0, 0, -rest - br * 0.02], aFL: [-0.22, 0, 0], aFR: [-0.22, 0, 0], sq: 1 + br * 0.006, roll: 0 };
    switch (this.pose) {
      case 'walk': {
        const w = t * 9.5;
        return { ...base, y: Math.abs(s(w)) * 0.05, torso: [0.05, s(w) * 0.1, s(w) * 0.03], head: [0, -s(w) * 0.07, -s(w) * 0.05], lUL: [s(w) * 0.62, 0, 0], lUR: [-s(w) * 0.62, 0, 0], lFL: [Math.max(0, -Math.cos(w)) * 0.85, 0, 0], lFR: [Math.max(0, Math.cos(w)) * 0.85, 0, 0], aUL: [-s(w) * 0.6, 0, 0.24], aUR: [s(w) * 0.6, 0, -0.24], aFL: [-0.5, 0, 0], aFR: [-0.5, 0, 0], sq: 1 + Math.cos(w * 2) * 0.02 };
      }
      case 'sit': return { ...base, y: -0.55, lUL: [-1.45, 0.1, 0], lUR: [-1.45, -0.1, 0], lFL: [1.3 + s(t * 2.4) * 0.16, 0, 0], lFR: [1.3 - s(t * 2.4) * 0.16, 0, 0], aUL: [-0.42, 0, 0.16], aUR: [-0.42, 0, -0.16], aFL: [-0.5, 0, 0], aFR: [-0.5, 0, 0] };
      case 'lie': return { ...base, y: -0.62, tilt: -Math.PI / 2, aUL: [-0.1, 0, 0.35], aUR: [-0.1, 0, -0.35], sq: 1 + br * 0.015, head: [-0.05, 0.12, 0] };
      case 'wave': return { ...base, y: Math.abs(s(t * 5)) * 0.02, torso: [0, 0, 0.05], head: [0, 0, -0.12], aUR: [0, 0, -2.5], aFR: [0, 0, -0.25 + s(t * 11) * 0.45], aUL: [0, 0, 0.3] };
      case 'cheer': return { ...base, y: Math.abs(s(t * 7)) * 0.16, aUL: [0, 0, 2.6 + s(t * 14) * 0.15], aUR: [0, 0, -2.6 - s(t * 14) * 0.15], aFL: [0, 0, 0], aFR: [0, 0, 0], head: [-0.12, 0, 0], lUL: [0, 0, 0.12], lUR: [0, 0, -0.12], sq: 1 + s(t * 14) * 0.03 };
      case 'dance': {
        const b = t * 6.2;
        return { ...base, y: Math.abs(s(b)) * 0.05, roll: s(b) * 0.05, torso: [0, s(b * 0.5) * 0.35, s(b) * 0.12], head: [0, 0, -s(b) * 0.18], aUL: [0, 0, 1.3 + s(b) * 0.9], aUR: [0, 0, -1.3 + s(b) * 0.9], aFL: [0, 0, 0.9], aFR: [0, 0, -0.9], lUL: [-0.15, 0, 0.1 + s(b) * 0.1], lUR: [-0.15, 0, -0.1 + s(b) * 0.1], lFL: [0.3, 0, 0], lFR: [0.3, 0, 0] };
      }
      case 'dangle': return { ...base, y: 0.1, torso: [0, 0, s(t * 5) * 0.08], aUL: [0, 0, 2.2 + s(t * 9) * 0.2], aUR: [0, 0, -2.2 + s(t * 9) * 0.2], lUL: [s(t * 8) * 0.4, 0, 0.08], lUR: [-s(t * 8) * 0.4, 0, -0.08], lFL: [0.4, 0, 0], lFR: [0.4, 0, 0] };
      case 'eat': return { ...base, aUR: [-1.0, 0.25, -0.1], aFR: [-1.55 + s(t * 7) * 0.1, 0, 0], head: [0.06 + s(t * 14) * 0.03, 0, 0] };
      case 'giggle': return { ...base, y: Math.abs(s(t * 16)) * 0.012, torso: [0.08, 0, s(t * 16) * 0.02], head: [0.1, 0, 0.14], aUL: [-1.05, -0.45, 0.1], aFL: [-1.75, 0, 0], aUR: [0, 0, -0.35], lUL: [0, 0, 0], lFR: [0.5, 0, 0], lUR: [0.1, 0, 0.1] };
      case 'pose': return { ...base, torso: [0, 0.14, -0.07], head: [0, 0.05, 0.13], aUL: [0.1, 0, 0.95], aFL: [0, 0, -1.75], aUR: [-0.1, 0, -0.28], lUL: [0, 0, 0.1], lUR: [-0.12, 0, -0.05], lFR: [0.32, 0, 0], roll: 0.03 };
      case 'nails': return { ...base, aUL: [-0.75, 0, 0.12], aFL: [-2.1, 0, 0], handL: [-0.12, -1.4 + s(t * 1.3) * 0.12, 0], aUR: [0, 0, -0.25], head: [0.1, 0.12, 0.05] };
      case 'twirl': return { ...base, y: Math.abs(s(t * 6)) * 0.05, aUL: [0, 0, 1.2], aUR: [0, 0, -1.2], lFR: [0.9, 0, 0], lUR: [-0.3, 0, 0] };
      default: return base;
    }
  }

  update(dt: number): void {
    this.poseT += dt;
    const r = this.target(this.poseT);
    const k = 1 - Math.exp(-dt * 14);
    const { j } = this;
    for (const n of JOINTS) {
      const e = this.cur.get(n)!;
      const q = r[n] ?? [0, 0, 0];
      e.x += (q[0] - e.x) * k; e.y += (q[1] - e.y) * k; e.z += (q[2] - e.z) * k;
      if (n !== 'hair') j[n].rotation.set(e.x, e.y, e.z, 'YXZ');
    }
    this.curY += ((r.y ?? 0) - this.curY) * k;
    this.curTilt += ((r.tilt ?? 0) - this.curTilt) * k;
    this.curRoll += ((r.roll ?? 0) - this.curRoll) * k;
    this.sq += ((r.sq ?? 1) - this.sq) * k;
    this.body.position.y = this.lift + FOOT - 0.005 + LEG * 2 + HIP + this.curY;
    this.body.rotation.set(this.curTilt, 0, this.curRoll);
    this.group.scale.set(1 / Math.sqrt(this.sq), this.sq, 1 / Math.sqrt(this.sq));
    // Hair follows a beat behind.
    j.hair.rotation.set(-this.cur.get('head')!.x * 0.25, 0, -this.cur.get('head')!.z * 0.3 - this.cur.get('torso')!.z * 0.3);
    if (this.pose === 'twirl') this.body.rotation.y = this.poseT * 7; else this.body.rotation.y *= Math.exp(-dt * 10);
    this.blinkIn -= dt;
    if (this.blinkIn < -0.16) this.blinkIn = 1.8 + Math.random() * 3.4;
    this.redraw(this.blinkIn < 0 ? 1 - Math.abs(this.blinkIn + 0.08) / 0.08 : 0);
  }

  private redraw(blink: number): void {
    const st: FaceState = { mood: this.mood, blink: this.mood === 'chew' ? Math.round((this.poseT * 5) % 2) : Math.round(blink * 3) / 3, lx: Math.round(this.gaze.x * 5) / 5, ly: Math.round(this.gaze.y * 5) / 5 };
    const key = JSON.stringify(st);
    if (key === this.drawn) return;
    this.drawn = key;
    drawFace(this.ctx, this.look, this.mood === 'chew' ? { ...st, blink: 0 } : st);
    this.faceTex.needsUpdate = true;
  }

  dispose(): void { for (const m of this.meshes) m.geometry.dispose(); this.faceTex.dispose(); this.faceMat.dispose(); this.mat.dispose(); this.group.removeFromParent(); }
}

function paintAll(g: THREE.BufferGeometry, hex: string): void {
  const c = new THREE.Color(hex);
  const n = g.attributes.position!.count;
  const a = new Uint8Array(n * 4);
  for (let i = 0; i < n; i++) { a[i * 4] = Math.round(c.r * 255); a[i * 4 + 1] = Math.round(c.g * 255); a[i * 4 + 2] = Math.round(c.b * 255); }
  g.setAttribute('color', new THREE.BufferAttribute(a, 4, true));
}
function mirrorX(g: THREE.BufferGeometry): void {
  g.scale(-1, 1, 1);
  for (const at of Object.values(g.attributes)) {
    const s = at.itemSize;
    const a = at.array;
    for (let i = 0; i < a.length; i += s * 3) for (let q = 0; q < s; q++) { const t = a[i + s + q]!; a[i + s + q] = a[i + s * 2 + q]!; a[i + s * 2 + q] = t; }
  }
}

const pick = (n: number): number => Math.floor(Math.random() * n);
/** A surprise makeover. Keeps her skin, eyes and hair unless asked. */
export function randomLook(l: Look, all = false): Look {
  const w = (slot: WearSlot, none = 0): Wear => {
    const list = WEAR[slot];
    const skip = list[0]!.id === 'none' || list[0]!.id === 'barefoot' ? 1 : 0;
    const id = Math.random() < none ? list[0]!.id : list[skip + pick(list.length - skip)]!.id;
    return { id, col: pick(wearColors(slot, id).length), pat: Math.random() < 0.45 ? pick(wear.patterns.length) : 0 };
  };
  const n: Look = { ...l, top: w('top'), bottom: w('bottom'), coat: w('coat', 0.75), shoes: w('shoes'), socks: w('socks', 0.4), bag: w('bag', 0.35), glasses: w('glasses', 0.6), hat: w('hat', 0.45), jewel: w('jewel', 0.35) };
  if (all) {
    n.skin = pick(wear.skins.length);
    n.hair = { id: hair.styles[pick(hair.styles.length)]!.id, col: pick(hair.colors.length) };
    n.eyes = { id: face.eyes[pick(face.eyes.length)]!.id, col: pick(wear.irises.length) };
    n.brows = pick(BROWS.length);
  }
  return n;
}
