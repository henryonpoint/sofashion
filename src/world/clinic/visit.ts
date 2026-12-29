import * as THREE from 'three';
import * as snd from '../../audio/clinic';
import { sfx } from '../../audio/sfx';
import { offer, payOf, toolOf, argsOf, TOOLS, withCard, keepThanks, type Visit as Plan } from '../../game/clinic';
import type { Pet } from '../../game/pets';
import type { Part, Spot2, Vec3 } from '../../game/types';
import { store } from '../../store';
import { Doll } from '../../view/doll';
import type { Frame } from '../../view/poses';
import type { Touch } from '../../view/stage';
import { healed } from '../healed';
import { detail } from '../lod';
import { Person } from '../person';
import type { PetActor } from '../pet';
import type { Play } from '../play';
import type { World } from '../world';
import { BallBody, DuoBody, FaceFilm, PersonBody, type Anchor, type Body } from './body';
import { Bits } from './bits';
import { card, crayon } from './card';
import type { ClinicHud } from './hud';
import { HOLDS, MOODS, now, shyly } from './moods';
import { grownUp, guest, type Guest } from './people';
import { plushParts } from './plush';
import { sign } from './signs';
import { STEPS } from './steps';
import type { Cast } from './steps/mend';
import { spot, type Step, type View } from './step';

/** Where everything stands in one room, so that the same treatments work in any of them. */
export interface Site { couch: { x: number; y: number; z: number }; /** Where somebody sits on it. */ seat: Vec3; front: Spot2; /** Her own place. */ beside: Spot2; door: Spot2; /** Whoever came along. */ mate?: Spot2; /** In front of the giraffe that measures. */ tall?: Spot2; /** A small mark at that height. */ mark?: (y: number) => void; /** The thank-you is a crayon drawing. */ crayon?: boolean; pics: Record<string, string>; offer: (step: string) => string[] }
export const EXAM: Site = { couch: { x: -0.55, z: -1.45, y: 0.675 }, seat: [-0.43, 0.675, -1.29], front: [-0.41, -0.47], beside: [-1.77, -0.65], door: [3.0, 1.05], pics: TOOLS, offer: (s) => offer(s) };
/** Steps that begin with a tray of their own: no tool to look for. */
const STRAIGHT = new Set(['cheer', 'gift', 'giraffe', 'point', 'draw']);
/** Funny things that happen with the wrong tool: a bubble and a sound. */
const GAGS: Record<string, { say: string[]; f: () => void }> = {
  listen: { say: ['music', 'laugh'], f: () => { for (let i = 0; i < 4; i++) setTimeout(() => snd.heart(0.5), i * 210); } }, scope: { say: ['s-star', 's-star'], f: () => sfx.sparkle() }, xray: { say: ['t-camera', 'laugh'], f: () => sfx.snap() }, cast: { say: ['x-cl-cast', '?'], f: () => snd.rip() }, tug: { say: ['Tickles', 'laugh'], f: () => sfx.giggle() }, cream: { say: ['x-cl-gelato', '?'], f: () => sfx.pop() }, soap: { say: ['t-bubbles', 'laugh'], f: () => sfx.bubbles() }, wipe: { say: ['Peekaboo'], f: () => sfx.giggle() }, roller: { say: ['Tickles', 'laugh'], f: () => snd.rip() },
  ears: { say: ['music', 'laugh'], f: () => sfx.giggle() }, feather: { say: ['Tickles', 'laugh'], f: () => sfx.giggle() }, tooth: { say: ['Wiggle', 'laugh'], f: () => snd.creak(0.7) },
  ice: { say: ['Brrr'], f: () => sfx.shuffle() }, warm: { say: ['sun', 'Ahh'], f: () => sfx.steam() }, temp: { say: ['Beep', 'laugh'], f: () => { snd.beep(); setTimeout(() => snd.beep(true), 220); } }, plaster: { say: ['Boop'], f: () => sfx.pop() }, hammer: { say: ['Boing'], f: () => snd.boing() }, eyes: { say: ['s-shades', 'thumbs'], f: () => sfx.sparkle() }, wrap: { say: ['x-cl-wrap', 'gift'], f: () => snd.rip() }, fizz: { say: ['Burp', 'laugh'], f: () => snd.burp() }, hiccup: { say: ['Boo', 'laugh'], f: () => snd.boing(1.4) }, follow: { say: ['Whoa', 's-star'], f: () => sfx.sparkle() }, stretch: { say: ['x-cl-stretch', 'laugh'], f: () => snd.creak(0.5) }, balance: { say: ['Wobble'], f: () => snd.boing(0.8) }, stitch: { say: ['?'], f: () => sfx.nope() },
};
const flat = new THREE.Vector3(); const clamp01 = (x: number): number => Math.max(0, Math.min(1, x));

/** One patient, from the door to the thank-you card. */
export class Visit {
  body!: Body; q: Person | null = null; mate: Person | null = null; pet: PetActor | null = null; plush: THREE.Group | null = null; film: FaceFilm | null = null; who: Guest | null = null; step: Step | null = null; gone = false; leaving = false; busy = true;
  /** How much of the trouble still shows, 1 to 0. */ ill = 1; private illTo = 1; /** How somebody holds still for a step. */ hold = ''; private holdK = 0; private lastHold = ''; /** Extra movement from a step: a kick, a hiccup, a stretch. */ move: ((f: Frame, t: number) => void) | null = null;
  readonly things = new Map<string, THREE.Object3D>(); private marks = new Map<string, Anchor>(); private own: { dispose(): void }[] = []; private stuff: THREE.Object3D[] = []; private n = -1; private view: View | null = null; private idle = 0; private u = 0; private pressed = false; private moodT = 0; private auto = 0; private soundT = 0; private wait: { t: number; f: () => void }[] = []; private tip: ((id: string) => void) | null = null; private tipT = 0; private mouthT = 0; private seatY = 0; private plan2: string[];
  constructor(readonly g: Play, readonly w: World, readonly hud: ClinicHud, readonly plan: Plan, private films: (c: HTMLCanvasElement) => void, private over: (again: boolean) => void, readonly site: Site = EXAM) { this.plan2 = plan.trouble.steps; }

  /** How shy a child still is, 1 to 0. */ private timid = 0; private timidTo = 0; shy(k: number): void { this.timidTo = clamp01(k); } get small(): boolean { return !!this.who && this.who.size < 0.9; }
  /** The cast just made, for everyone who wants to draw on it. */ cast: Cast | null = null;
  /** Something in a child's hand, held in front. */ carry(o: THREE.Object3D, up = 0): void { this.q?.doll.give(o); o.position.set(0, up, 0.02); }
  // ---------- small helpers for the steps ----------
  /** The place on the patient with this name, found once. */
  at(name: string): Anchor { let a = this.marks.get(name); if (!a) { a = this.body.anchor(name); this.marks.set(name, a); } return a; }
  /** Measure that place again: the arm is held somewhere else now. */
  again(name: string): Anchor { const a = this.marks.get(name); if (a) a.o.removeFromParent(); this.marks.delete(name); this.body.fresh(); return this.at(name); }
  /** Something that stays until the patient is gone. */
  make(parts: Part[], to?: THREE.Object3D): THREE.Group { const o = to ? this.g.make(parts, to) : this.g.make(parts); this.stuff.push(o); return o; }
  add<T extends THREE.Object3D>(o: T, to?: THREE.Object3D): T { this.g.add(o, to ?? this.g.root); this.stuff.push(o); return o; }
  keep<T extends { dispose(): void }>(j: T): T { this.own.push(j); return j; }
  drop(o: THREE.Object3D): void { this.g.drop(o); this.stuff = this.stuff.filter((q) => q !== o); }
  later(t: number, f: () => void): void { this.wait.push({ t, f }); }
  /** Runs from 0 to 1 over some seconds. */
  play(secs: number, f: (k: number) => void, end?: () => void): void { this.runs.push({ t: 0, T: secs, f, end }); } private runs: { t: number; T: number; f: (k: number) => void; end?: (() => void) | undefined }[] = [];
  get patient(): Person | null { return this.q; }
  say(l: string[], secs = 2): void { if (this.pet) this.w.say(this.pet.top.clone(), l, secs); else if (this.plan.kind === 'plush' && this.plush) this.w.say(this.body.top().add(flat.set(0, 0.12, 0)), l, secs); else if (this.q) this.w.say(this.top(), l, secs); }
  /** Cat hair on the clothes, or itchy dots on an arm. */
  fuzz: Bits | null = null; foam: Bits | null = null;
  bits(kind: string): void {
    const b = (this.fuzz = new Bits(this.body, this.g.root, kind === 'fuzz' ? 'hair' : 'dot', 70, kind === 'fuzz' ? 0 : 0.45)); const ray = new THREE.Raycaster(); const dir = new THREE.Vector3(0, 0, -1); const s = this.who?.size ?? 1; const [x, z] = [this.pet ? this.pet.x : this.site.seat[0], this.site.seat[2] + 0.6];
    if (kind === 'fuzz') for (let i = 0; i < 260 && b.list.length < 46; i++) { const y = this.pet ? 0.04 + Math.random() * 0.42 : (0.20 + Math.random() * 0.42) * s; ray.set(new THREE.Vector3(x + (Math.random() - 0.5) * (this.pet ? 0.3 : 0.42 * s), this.site.couch.y + y, z), dir); const h = this.body.touch(ray); if (h && !h.head && h.n.z > 0.35) b.add(h, y > 0.40 * s ? 2 : 1, 0.9 + Math.random() * 0.7); }
    else { const m = new THREE.Matrix4(); this.body.frame(7, m); for (let i = 0; i < 5; i++) { const p = new THREE.Vector3(0.262 + i * 0.019, 0.861 - i * 0.0226 + (i % 2 ? 0.012 : -0.008), 0).applyMatrix4(m); ray.set(p.clone().setZ(p.z + 0.4), dir); const h = this.body.touch(ray); if (h) b.add(h, 7, 0.0085 + 0.002 * (i % 2)); } }
  }
  private top(): THREE.Vector3 { return this.body.top().add(flat.set(0, 0.06, 0)); }
  /** A happy moment: a laugh, eyes shut. */
  laugh(secs = 1.3): void { this.mouthT = secs; const p = this.pet ?? null; if (p) { p.doll.joy = secs; return; } if (this.q) { this.q.doll.mouth(2); } }
  talk(secs = 0.5): void { this.mouthT = secs; this.q?.doll.mouth(1); }
  /** Look somewhere, or ahead. */
  eyes(p: THREE.Vector3 | null): void { this.q?.doll.lookAt(p); this.pet?.doll.lookAt(p); }
  better(to = 0): void { this.illTo = to; }
  /** Point the picture; it leaves room for the buttons. */
  look(v: View): void { const [a, b] = this.hud.size; if (a > b && this.step && this.q?.sitting && v.tall < 0.61 && !this.pet && this.plan.kind !== 'plush') { const k = 0.80 / v.tall; v = { ...v, at: v.at.clone().setY(v.at.y + 0.10), tall: 0.80, wide: (v.wide ?? v.tall * 0.74) * k }; } // on a low wide screen there is room for the face too
    const tall = Math.max(v.tall, (v.wide ?? v.tall * 0.74) / (a / b)); const at = v.at.clone(); at.y -= tall * (a > b ? 0.055 : 0.03); this.w.focus = { at, tall: v.tall, wide: v.wide ?? v.tall * 0.74, yaw: v.yaw ?? 0, pitch: v.pitch ?? 5, clear: v.clear ?? 1.1, ease: v.ease ?? 5 }; }

  // ---------- coming in ----------
  async start(): Promise<void> {
    const { w, plan } = this; const place = w.place; const gone = (): boolean => this.gone || w.place !== place; const who = this.who = await guest(plan.kind === 'dog' ? 'adult' : plan.kind, plan.known || plan.kind === 'dog', plan.trouble.steps.some((x) => x.endsWith(':ankle')) ? 'leg' : plan.trouble.steps.some((x) => x.endsWith(':arm') || x === 'cast') ? 'arm' : plan.trouble.steps.some((x) => x.endsWith(':knee')) ? 'knee' : ''); if (gone()) return; if (this.site.mate) who.size = 0.62 + Math.random() * 0.2;
    let d: Doll; try { d = await Doll.make(who.look, who.outfit, { light: true }); } catch { const { START } = await import('../../game/look'); const { START_OUTFIT } = await import('../../game/outfit'); d = await Doll.make(START, START_OUTFIT, { light: true }); } if (gone()) { d.dispose(); return; }
    d.mouths(who.look); for (const m of d.shell.head.children) { const u = ((m as THREE.Mesh).material as THREE.ShaderMaterial).uniforms; if (u?.stub) u.stub.value = -0.192; } if (this.site.mate && !plan.trouble.steps.includes('eyes')) d.big = 1.13; const q = this.q = new Person(d); d.group.scale.multiplyScalar(who.size); q.pace = who.size < 0.9 ? 1.9 : 1.75; q.put(this.site.door, -90); w.add(q); detail(d.group, true); d.tune = (f, t) => this.tune(f, t); sfx.door(); w.hidePins(true); this.hud.show(true); this.hud.progress([], 0); this.hud.corner(() => this.leave(false), null);
    if (this.site.mate) { void this.along(gone); this.timid = this.timidTo = 1; }
    w.me.halt(); w.me.go(w.place!.grid, this.site.beside, () => { w.me.face(this.site.seat[0], this.site.seat[2] + 0.1); }); this.coming = true;
    if (plan.kind === 'dog') { const pet: Pet = { id: 'visitor', kind: 'dog', name: '', col: Math.floor(Math.random() * 6), wear: [], ear: Math.floor(Math.random() * 2), tail: 0, along: false }; const a = await w.pets.add(pet, [this.site.door[0] - 0.5, this.site.door[1] + 0.2], -90).catch(() => null); if (gone()) return; this.pet = a; if (a) { a.rest = 'idle'; a.go(w.place!.grid, [this.site.couch.x + 0.5, this.site.couch.z + 1.1], 1.7); } }
    if (this.pet) { q.go(w.place!.grid, [this.site.couch.x + 0.98, this.site.couch.z + 0.80], () => { q.face(this.site.couch.x, this.site.couch.z); this.settle(); }); } else if (plan.kind === 'plush') { this.plush = this.make(plushParts()); this.plush.scale.setScalar(0.62); q.doll.give(this.plush); q.doll.pose = 'hold'; q.gait = 'hold'; q.go(w.place!.grid, [this.site.couch.x + 0.98, this.site.couch.z + 0.80], () => { q.face(this.site.couch.x, this.site.couch.z); this.settle(); }); } else q.go(w.place!.grid, this.site.front, () => this.settle());
  }
  /** A mother, a father or a grandparent, a step behind. */
  private async along(gone: () => boolean): Promise<void> {
    const w = grownUp(this.who!); let d: Doll; try { d = await Doll.make(w.look, w.outfit, { light: true }); } catch { return; } if (gone() || this.leaving) { d.dispose(); return; }
    d.mouths(w.look); const m = this.mate = new Person(d); m.pace = 1.6; m.put([this.site.door[0], this.site.door[1] + 0.35], -90); this.w.add(m); this.mateHome();
  }
  /** Back to the place beside the couch, watching. */
  mateHome(): void { const m = this.mate; const to = this.site.mate; if (!m || !to) return; m.halt(); m.go(this.w.place!.grid, to, () => m.face(this.site.seat[0], this.site.seat[2] + 0.2)); }
  /** On the couch, and what is wrong shows. */
  private coming = false;
  private settle(): void {
    this.coming = false; const { q, plan } = this; if (!q) return; const root = this.g.root;
    if (plan.kind === 'plush' && this.plush) { q.doll.give(null); q.gait = 'walk'; q.doll.pose = 'idle'; const o = this.plush; root.add(o); o.scale.setScalar(1); o.position.set(this.site.couch.x + 0.05, this.site.couch.y, this.site.couch.z + 0.08); o.rotation.set(0, 0, 0); this.body = new BallBody(o, [{ p: [0, 0.17, 0], r: [0.135, 0.17, 0.12] }, { p: [0, 0.415, 0.01], r: [0.145, 0.13, 0.125] }], { plush: { p: [0.058, 0.235, 0.112], n: [0.4, 0.2, 1] }, seam: { p: [-0.02, 0.13, 0.128], n: [0, -0.05, 1] } }, 0.6, root); this.things.set('tear', this.make([{ s: 'ball', d: [0.017, 0.050, 0.006], p: [0, -0.05, 0], c: '#8a6248', n: 16 }, { s: 'ball', d: [0.014, 0.016, 0.014], p: [0.002, 0.004, 0.004], c: '#fffdf8', n: 10 }, { s: 'ball', d: [0.012, 0.014, 0.013], p: [-0.003, -0.020, 0.005], c: '#fff7ea', n: 10 }, { s: 'ball', d: [0.010, 0.011, 0.010], p: [0.003, -0.038, 0.004], c: '#fffdf8', n: 9 }], this.at('seam').o)); sfx.pop(); this.g.fx.jump(o, 0.2); }
    else if (this.pet) { const a = this.pet; a.put([this.site.couch.x + 0.05, this.site.couch.y, this.site.couch.z + 0.06], 12); a.rest = 'sit'; a.act({ pose: 'hop', secs: 0.6 }); a.sound(); this.body = new BallBody(a.doll.group, [{ p: [0, 0.17, -0.02], r: [0.115, 0.17, 0.15] }, { p: [0, 0.37, 0.07], r: [0.13, 0.12, 0.13] }, { p: [0.055, 0.06, 0.13], r: [0.04, 0.06, 0.05] }], { dog: { p: [0.02, 0.20, 0.125], n: [0, 0.1, 1] }, paw: { p: [0.055, 0.075, 0.175], n: [0, 0.6, 1] } }, 0.6, root); }
    else { this.seatY = this.site.seat[1]; q.sit([this.site.seat[0], this.seatY, this.site.seat[2] + (1 - (this.who?.size ?? 1)) * 0.16], 0); sfx.pop(); if (!this.small) this.body = new PersonBody(q, root); else { this.plush = this.make(plushParts(Math.floor(Math.random() * 3))); this.plush.position.set(this.site.couch.x + 0.56, this.site.couch.y, this.site.couch.z + 0.02); this.plush.rotation.y = -0.35; this.plush.scale.setScalar(0.8); this.body = new DuoBody(q, root, this.plush); } }
    this.look({ at: new THREE.Vector3(this.site.seat[0], this.site.couch.y + (this.pet || plan.kind === 'plush' ? 0.42 : 0.50 * (this.who?.size ?? 1)), this.site.seat[2]), tall: this.pet || plan.kind === 'plush' ? 1.5 : 1.55, wide: 1.25, pitch: 5, clear: 1.4 });
    this.later(0.75, () => { this.body.fresh(); if (plan.trouble.sign) sign(plan.trouble.sign, this); this.talk(0.9); this.say(plan.trouble.says, 3.2); if (this.who?.name) this.later(0.2, () => { this.w.say(this.w.me, ['heart', 'thumbs'], 1.6); }); }); this.later(1.9, () => { this.n = -1; this.next(); });
  }

  // ---------- choosing a tool ----------
  private next(): void {
    this.n++; this.hold = ''; this.move = null; const s = this.plan2[this.n]; const pics = this.plan2.map((x) => this.site.pics[toolOf(x)]!); if (s === undefined) { this.hud.progress(pics, this.n); this.finale(); return; } this.hud.progress(pics, this.n); if (STRAIGHT.has(toolOf(s))) { this.run(s); return; } this.busy = false;
    this.look({ at: new THREE.Vector3(this.site.seat[0], this.site.couch.y + (this.pet || this.plan.kind === 'plush' ? 0.36 : 0.46 * (this.who?.size ?? 1)), this.site.seat[2]), tall: this.pet || this.plan.kind === 'plush' ? 1.25 : 1.45, wide: 1.15, pitch: 5, clear: 1.4 });
    const right = toolOf(s); this.tip = this.hud.tools(this.site.offer(s).map((id) => ({ id, pic: this.site.pics[id]! })), (id, b) => { if (this.busy) return; if (id === right) { this.tip = null; this.hud.noTools(); sfx.pick(); this.run(s); } else { b.classList.remove('lit'); this.gag(id); } }); this.tipT = 2.6; this.hud.corner(() => this.leave(false), { pic: 'x-cl-do', label: 'Do it', tap: () => { if (!this.busy) { this.tip = null; this.hud.noTools(); sfx.pick(); this.run(s); this.step?.doIt(); } } });
  }
  /** The wrong tool: something silly happens, and nothing is lost. */
  private gag(id: string): void {
    const g = GAGS[id] ?? GAGS.stitch!; g.f(); this.say(g.say, 1.6); this.laugh(1.3); this.g.fx.burst(this.top().add(flat.set(0, -0.2, 0.15)), { n: 9, up: 1, out: 0.8, fall: 1.5, secs: 0.8, size: 0.035 }); const t0 = this.moodT; this.move = (f) => { const k = Math.max(0, 1 - (this.moodT - t0) / 1.2); const s = Math.sin((this.moodT - t0) * (id === 'hammer' ? 18 : 13)); f.r.chest[2]! += s * 0.05 * k; f.r.head[2]! -= s * 0.09 * k; if (id === 'hammer') f.leg[0].p[2]! += Math.max(0, s) * 0.14 * k; if (id === 'ice') for (const a of f.arm) a.h[0]! += s * 0.01 * k; }; this.tipT = Math.min(this.tipT, 1.1);
  }
  private run(s: string): void {
    this.move = null; this.busy = true; if (this.body instanceof DuoBody) this.body.soft = s.includes(':plush'); const make = STEPS[toolOf(s)]!; const st = this.step = make(this, argsOf(s)); this.idle = 0.6; this.u = 0; this.auto = 0; this.body.fresh(); st.start(); this.view = st.view(); this.look(this.view); this.hud.corner(() => this.leave(false), { pic: 'x-cl-do', label: 'Do it', tap: () => { if (this.step === st && !st.over) { sfx.pick(); st.doIt(); } } });
  }
  /** Look again: the step wants another picture. */
  refocus(): void { if (this.step) this.look(this.step.view()); }
  stepDone(s: Step): void {
    if (this.step !== s) return; this.pressed = false; this.hud.point(null); this.hud.choices(null, '', () => {}); this.hud.corner(() => this.leave(false), null); sfx.ding(); this.laugh(1.2); this.g.fx.burst(this.top().add(flat.set(0, -0.1, 0.1)), { n: 16, up: 1.4, out: 1, fall: 2, secs: 0.9, size: 0.045, cols: ['#ffd95e', '#ffffff', '#f0a9a0', '#a9d8c4'] }); this.better(1 - (this.n + 1) / this.plan2.length);
    this.later(0.95, () => { s.end(); this.hud.wipe(); this.step = null; this.hud.ring(null); this.next(); });
  }

  // ---------- the end ----------
  private finale(): void {
    const { q, w } = this; this.better(0); this.hud.progress([], 0); this.eyes(null); this.hold = ''; this.busy = true; if (!q) return; const me = w.me; const size = this.who?.size ?? 1; const small = this.pet || this.plan.kind === 'plush';
    const party = (): void => {
      q.doll.pose = Math.random() < 0.5 ? 'dance' : 'cheer'; me.doll.pose = 'cheer'; if (this.mate) this.mate.act('cheer', 2.6); this.laugh(3.4); me.doll.mouth(2); sfx.applause(); sfx.star(); if (this.pet) { this.pet.act({ pose: 'beg', secs: 1.2 }, { pose: 'hop', secs: 2 }); this.pet.doll.joy = 4; this.pet.sound(); } if (this.plan.kind === 'plush' && this.plush) this.g.fx.jump(this.plush, 0.3); if (this.plan.kind === 'singer') this.later(0.3, () => { snd.sing(); this.say(['music', 'heart', 'music'], 2.4); });
      const p = new THREE.Vector3(q.x, 1.2 * size, q.z); for (let i = 0; i < 3; i++) this.later(i * 0.3, () => this.g.fx.burst(p.clone().add(flat.set(0, 0.35, 0.1)), { n: 22, up: 2.2, out: 1.3, fall: 3, secs: 1.2, size: 0.06 }));
      this.later(0.85, () => { void this.picture(); }); this.later(2.1, () => { healed(payOf(this.plan.trouble)); this.w.life.bump('healed'); });
    };
    if (small) { this.look({ at: new THREE.Vector3(this.site.couch.x + 0.02, 1.0, this.site.couch.z + 0.4), tall: 2.1, wide: 1.6, pitch: 6, clear: 3 }); q.go(w.place!.grid, [this.site.couch.x + 0.74, this.site.couch.z + 0.80], () => q.faceAngle(-12)); me.go(w.place!.grid, [this.site.couch.x - 0.70, this.site.couch.z + 0.80], () => me.faceAngle(12)); this.later(0.9, party); return; }
    this.hop([this.site.front[0] + 0.28, this.site.front[1] - 0.18]); me.go(w.place!.grid, [this.site.front[0] - 0.44, this.site.front[1] - 0.12], () => me.faceAngle(14)); const m = this.mate; if (m) { m.halt(); m.go(w.place!.grid, [this.site.front[0] + 0.82, this.site.front[1] - 0.22], () => m.faceAngle(-14)); } this.look({ at: new THREE.Vector3(this.site.front[0] + (m ? 0.16 : -0.08), 1.0, this.site.front[1]), tall: 2.15, wide: m ? 1.72 : 1.38, pitch: 6, clear: 3 }); this.later(m ? 1.2 : 0.9, party);
  }
  /** The thank-you card: a picture of this very moment. */
  private async picture(): Promise<void> {
    const { q, w } = this; if (!q || this.gone) return; const small = !!this.pet || this.plan.kind === 'plush'; const size = this.who?.size ?? 1; const v = small ? { at: new THREE.Vector3(this.site.couch.x + 0.02, 1.02, this.site.couch.z + 0.3), tall: 2.15 } : { at: new THREE.Vector3((q.x * 1.3 + w.me.x) / 2.3, 1.18 * (size < 0.9 ? 0.92 : 1), q.z), tall: 1.5 };
    const src = this.site.crayon ? await crayon({ hair: store.me.look.hairCol, skin: store.me.look.skin }, { hair: this.who!.look.hairCol, skin: this.who!.look.skin }, this.plan.trouble.pic) : await card(this.snap(v), this.plan.trouble.pic); if (this.gone) return; const l = withCard(store.get().thanks, src); keepThanks(l); store.set({ thanks: l }); this.later(1.5, () => { sfx.sparkle(); this.hud.card(src, () => this.leave(true), () => this.leave(false)); });
  }
  private snap(v: { at: THREE.Vector3; tall: number }): HTMLCanvasElement {
    const { w } = this; const c = w.stage.canvas; const [cw, ch] = this.hud.size; const f = w.focus; const K = 0.8; const tall = v.tall * ch / Math.min(ch, cw / K); w.focus = { at: v.at, tall, yaw: 0, pitch: 4, clear: 3, ease: 1e7 }; w.frame(0.0005, 0, cw, ch); const o = document.createElement('canvas'); o.width = 240; o.height = 300; const h = Math.min(c.height, c.width / K); o.getContext('2d')!.drawImage(c, (c.width - h * K) / 2, (c.height - h) / 2, h * K, h, 0, 0, 240, 300); w.focus = f ? { ...f, ease: 1e7 } : null; w.frame(0.0005, 0, cw, ch); if (f) w.focus = f; return o;
  }
  /** An X-ray picture for the light box. */
  hang(c: HTMLCanvasElement): void { this.films(c); }

  /** Down from the couch in one small hop, not in no time: hair does not like that. */
  private hop(to: Spot2): void { const q = this.q!; const [x, z] = [q.x, q.z]; q.stand(); q.doll.pose = 'idle'; q.put([x, z + 0.12], 0); this.play(0.4, (k) => { if (this.q === q && !this.leaving) q.put([x + (to[0] - x) * k, z + 0.12 + (to[1] - z - 0.12) * k], 0); }); sfx.pop(); }
  /** Up from the couch, with the doctor beside. */
  stand(): void { const q = this.q; if (!q?.sitting) return; const me = this.w.me; this.hop([this.site.front[0] + 0.30, this.site.front[1] - 0.16]); me.halt(); me.go(this.w.place!.grid, [this.site.front[0] - 0.44, this.site.front[1] - 0.12], () => me.faceAngle(0)); this.body.fresh(); }
  sitDown(): void { const q = this.q; if (!q || q.sitting || this.leaving || this.gone) return; const s = this.who?.size ?? 1; q.sit([this.site.seat[0], this.site.seat[1], this.site.seat[2] + (1 - s) * 0.16], 0); const me = this.w.me; me.halt(); me.go(this.w.place!.grid, this.site.beside, () => me.face(this.site.seat[0], this.site.seat[2] + 0.1)); this.mateHome(); this.body.fresh(); }

  // ---------- going home ----------
  /** She says goodbye, or stops early: the patient is fine either way and walks out smiling. */
  leave(again: boolean): void {
    if (this.leaving || this.gone) return; this.leaving = true; this.coming = false; sfx.tap(); const { q, w } = this; this.step?.end(); this.step = null; this.wait = []; this.runs = []; this.hud.show(false); this.better(0); this.hold = ''; this.move = null; this.eyes(null); w.me.doll.pose = 'idle'; w.me.doll.mouth(0); this.g.end(); this.over(again); if (!q) { this.free(); return; }
    if (q.sitting) { q.stand(); q.put([this.site.front[0] + 0.2, this.site.front[1]], 0); } q.doll.pose = 'idle'; if (this.plan.kind === 'plush' && this.plush && this.body instanceof BallBody) { q.doll.give(this.plush); this.plush.position.set(0, -0.1, 0); this.plush.rotation.set(0, 0, 0); this.plush.scale.setScalar(0.62); q.gait = 'hold'; } if (this.pet) { this.pet.y = 0; this.pet.put([this.site.couch.x + 0.5, this.site.couch.z + 1.0], 90); this.pet.go(w.place!.grid, [this.site.door[0], this.site.door[1] + 0.25], 1.8); } else if (this.plush && this.small) { this.drop(this.plush); this.plush = null; }
    if (this.mate) { const m = this.mate; m.halt(); m.doll.pose = 'idle'; m.go(w.place!.grid, [this.site.door[0], this.site.door[1] + 0.3]); } this.w.say(q, ['heart'], 1.6); q.go(w.place!.grid, this.site.door, () => { sfx.door(); this.free(); }); this.later(9, () => this.free());
  }
  /** Everything of this patient is thrown away. */
  free(): void { if (this.gone) return; this.gone = true; this.step?.end(); this.step = null; if (this.q) { this.q.doll.tune = null; this.q.doll.give(null); } this.cast = null; this.film?.free(); this.fuzz?.free(); this.foam?.free(); this.body?.free(); for (const o of this.stuff) this.g.drop(o); this.stuff = []; for (const j of this.own) j.dispose(); this.own = []; if (this.w.place) { if (this.q) this.w.remove(this.q); if (this.mate) this.w.remove(this.mate); if (this.pet && this.w.pets.all.includes(this.pet)) this.w.pets.remove(this.pet); } this.q = this.mate = this.pet = null; }

  // ---------- every frame ----------
  private tune(f: Frame, t: number): void {
    this.dollT = t;
    const shy = this.leaving ? 0 : this.ill * (1 - this.holdK); const seated = this.q?.sitting; if (seated && shy > 0.01) MOODS[this.plan.trouble.act]?.(f, t, shy);
    if (this.holdK > 0.01 && this.lastHold) { const from = { hip: [...f.hip], r: Object.fromEntries(Object.entries(f.r).map(([k, v]) => [k, [...v]])), leg: f.leg.map((l) => ({ p: [...l.p], r: [...l.r], k: [...l.k] })), arm: f.arm.map((a) => ({ h: [...a.h], e: [...a.e], f: [...a.f], n: [...a.n] })) }; HOLDS[this.lastHold]?.(f, t, 1); const k = this.holdK; const mix = (a: number[], b: number[]): void => { for (let i = 0; i < a.length; i++) a[i] = b[i]! + (a[i]! - b[i]!) * k; }; if (k < 0.99) { mix(f.hip, from.hip); for (const [n, v] of Object.entries(from.r)) mix(f.r[n as 'hips'], v); f.leg.forEach((l, i) => { mix(l.p, from.leg[i]!.p); mix(l.r, from.leg[i]!.r); mix(l.k, from.leg[i]!.k); }); f.arm.forEach((a, i) => { mix(a.h, from.arm[i]!.h); mix(a.e, from.arm[i]!.e); mix(a.f, from.arm[i]!.f); mix(a.n, from.arm[i]!.n); }); } }
    if (this.timid > 0.01 && seated) shyly(f, t, this.timid * (this.lastHold && this.holdK > 0 ? 1 - this.holdK * 0.6 : 1), this.holdK); this.move?.(f, t); if (this.mouthT > 0.35 && this.q?.doll.pose !== 'cheer' && this.laughing) { f.shut ||= Math.sin(t * 3) > -0.4; }
  }
  private get laughing(): boolean { return this.mouthT > 0.35 && !this.step; }
  tick(dt: number): void {
    if (this.gone) return; if (!this.leaving) this.w.hidePins(true); if (this.coming && this.q) this.look({ at: new THREE.Vector3(Math.min(2.3, this.q.x - 0.25), 0.98, this.q.z - 0.1), tall: 2.5, wide: 1.6, pitch: 7, clear: 3, ease: 3.5 }); this.moodT += dt; for (const q of [...this.wait]) if ((q.t -= dt) <= 0) { this.wait.splice(this.wait.indexOf(q), 1); q.f(); if (this.gone) return; } for (const q of [...this.runs]) { q.t += dt; q.f(Math.min(1, q.t / q.T)); if (q.t >= q.T) { this.runs.splice(this.runs.indexOf(q), 1); q.end?.(); } }
    this.ill += (this.illTo - this.ill) * Math.min(1, dt * 3); this.timid += (this.timidTo - this.timid) * Math.min(1, dt * 2.5); if (this.hold) { if (this.lastHold !== this.hold) { this.lastHold = this.hold; if (this.holdK > 0.5) this.holdK = 0.3; } this.holdK = Math.min(1, this.holdK + dt * 3); } else this.holdK = Math.max(0, this.holdK - dt * 3);
    if (this.mouthT > 0 && (this.mouthT -= dt) <= 0) this.q?.doll.mouth(0); if (this.body) this.body.step(); this.fuzz?.step(dt); this.foam?.step(dt); this.noises(dt);
    if (this.tip && (this.tipT -= dt) < 0) { this.tip(toolOf(this.plan2[this.n]!)); this.tip = null; }
    const s = this.step; if (!s || s.over) { this.hud.point(null); if (s) s.tick(dt); return; }
    if (s.auto) { this.auto = Math.min(1, this.auto + dt / s.secs); const p = s.hint(this.auto % 1.0001); this.hud.point(null); if (p) { const [x, y] = p instanceof THREE.Vector3 ? this.hud.at(p) : p; const touch: Touch = { x, y, moved: 99 }; s.at = touch; if (!s.held) { s.held = true; s.press(touch); } else s.move(touch); } if (this.auto >= 1 && !s.over) { this.auto = 0; s.held = false; s.lift(); } }
    else { this.auto = 0; if (this.pressed) this.idle = 0; else this.idle += dt; if (this.idle > 1.3) { this.u += dt / Math.max(1.6, s.secs * 0.8); if (this.u > 1.25) this.u = 0; const p = s.hint(Math.min(1, this.u)); this.hud.point(p && this.u < 1.12 ? (p instanceof THREE.Vector3 ? this.hud.at(p) : p) : null, this.u > 0.05 ? 1 : 0); } else { this.u = 0; this.hud.point(null); } }
    if (!s.over) s.tick(dt);
  }
  /** Coughs and hiccups that go with the acting. */
  private noises(dt: number): void { if (!this.q?.sitting || this.ill < 0.3 || this.step || this.leaving) return; this.soundT += dt; const t = this.moodT; const a = this.plan.trouble.act; if (a === 'hic' && now(this.clock(), 2.1, 0.22) > 0.4 && this.soundT > 1) { this.soundT = 0; snd.hic(); } if (a === 'bop' && this.soundT > 0.44) { this.soundT = 0; snd.song(Math.floor(t / 0.44), 0.035); } if (a === 'cough' && now(this.clock(), 3.2, 0.24) > 0.4 && this.soundT > 1) { this.soundT = 0; sfx.pop(); } if (a === 'sneeze' && this.clock() % 4.4 > 0.6 && this.clock() % 4.4 < 0.8 && this.soundT > 2) { this.soundT = 0; snd.achoo(); this.later(0.5, () => { if (this.q) this.g.fx.burst(spot(this.at('nose'), 0.03), { n: 12, up: 0.5, out: 0.9, fall: 0.6, secs: 0.9, size: 0.03, cols: ['#e9b070', '#ffffff', '#f3cf9a'] }); }); } }
  private clock(): number { return this.dollT; } private dollT = 0;
  // ---------- the finger ----------
  down(p: Touch): void { const s = this.step; if (!s || s.over) return; s.auto = false; this.pressed = true; s.held = true; s.at = p; this.body.fresh(); s.press(p); }
  drag(p: Touch): void { const s = this.step; if (!s || s.over || !this.pressed) return; s.at = p; s.move(p); }
  up(): void { const s = this.step; this.pressed = false; if (!s) return; s.held = false; s.lift(); }
  tap(p: Touch): void { const s = this.step; if (s && !s.over) s.tap(p); }
}
