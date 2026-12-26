import * as THREE from 'three';
import type { Scene } from '../game/calls';
import { hash } from '../game/friends';
import type { Look } from '../game/look';
import type { Outfit } from '../game/outfit';
import type { Part, PlaceDef, PropDef, Season, TimeOfDay } from '../game/types';
import { store } from '../store';
import { buildPlace, buildProp } from '../view/build';
import { Doll, type Pose } from '../view/doll';
import { MAX_LAMPS, setLight, world as light } from '../view/material';
import type { Show } from '../view/stage';
import { paintVista, type Kind } from '../view/vista';
import { Sky } from './sky';
import type { World } from './world';

/**
 * A video call: a friend in 3D, close up, and a small picture of the player. What is behind them is a real place or a furnished corner:
 * it is built, drawn once out of focus and taken apart again, so a call costs little more than one person.
 */
interface Behind { /** A place of the game … */ place?: () => Promise<PlaceDef>; /** … or a corner made for calls. */ room?: (h: number, s: Season) => PlaceDef; at: [x: number, z: number]; yaw: number; fov: number; tip?: number; holds?: Part[]; near?: () => THREE.Group }
const D = Math.PI / 180; const json = (f: () => Promise<unknown>) => async (): Promise<PlaceDef> => { const m = await f() as { default?: unknown }; return (m.default ?? m) as PlaceDef; };
const MUG: Part[] = [{ s: 'cyl', d: [0.036, 0.085, 0.032], c: '#fff4ea', n: 18, p: [0, -0.03, 0] }, { s: 'torus', d: [0.022, 0.006], p: [0.048, 0.012, 0], c: '#fff4ea', n: 10 }, { s: 'cyl', d: [0.032, 0.004], p: [0, 0.052, 0], c: '#a8714a', n: 16 }];
const BRUSH: Part[] = [{ s: 'cyl', d: [0.006, 0.11, 0.008], c: '#3b2350', n: 8 }, { s: 'cyl', d: [0.010, 0.022], p: [0, 0.11, 0], c: '#e7b98a', n: 10 }, { s: 'ball', d: [0.018, 0.026, 0.018], p: [0, 0.148, 0], c: '#f0a6b8', n: 10 }];
const SPOON: Part[] = [{ s: 'cyl', d: [0.007, 0.19, 0.006], p: [0, -0.06, 0], c: '#c98d5c', n: 8 }, { s: 'ball', d: [0.026, 0.036, 0.011], p: [0, 0.155, 0], c: '#c98d5c', n: 12 }];
const pigeon = (c: string, c2: string): Part[] => [{ s: 'ball', d: [0.062, 0.058, 0.098], p: [0, 0.075, 0], e: [-18, 0, 0], c, n: 16 }, { s: 'ball', d: [0.022, 0.05, 0.082], p: [0.05, 0.08, -0.02], e: [-14, 0, 0], c: c2, n: 10, mir: 'x' }, { s: 'ball', d: [0.034, 0.012, 0.062], p: [0, 0.055, -0.112], e: [-12, 0, 0], c: c2, n: 10 }, { s: 'ball', d: [0.043, 0.05, 0.043], p: [0, 0.13, 0.062], c: '#6f8f9e', n: 12 }, { s: 'ball', d: [0.037, 0.037, 0.039], p: [0, 0.178, 0.078], c, n: 14 }, { s: 'cone', d: [0.010, 0.028], p: [0, 0.172, 0.112], e: [90, 0, 0], c: '#e8a27c', n: 7 }, { s: 'ball', d: [0.0062], p: [0.030, 0.186, 0.092], c: 'ink', n: 7, mir: 'x' }, { s: 'cyl', d: [0.005, 0.03], p: [0.018, 0, 0], c: '#e8806f', n: 5, mir: 'x' }];

const of = (l: readonly string[], h: number, k: number): string => l[(h >>> k) % l.length]!;
const corner = (room: NonNullable<PlaceDef['room']>, props: PropDef[], lamps: PlaceDef['lamps']): PlaceDef => ({ id: 'call', name: '', icon: '', kind: 'room', area: [-3, -2, 3, 2], room, arrive: {}, taps: [], props, lamps });
/** What is on the wall for the time of year. */
const TREAT: Record<Season, string> = { spring: 'hol-blossom-garland', summer: 'trailing-plant', autumn: 'hol-leaf-garland', winter: 'hol-garland' };
const frame = (x: number, w: number, h: number, z: number): PropDef => ({ at: [x, 0.95, z], block: false, shadow: false, parts: [[-w / 2, h / 2, 0.07, h + 0.07], [w / 2, h / 2, 0.07, h + 0.07], [0, h, w, 0.07], [0, 0, w + 0.16, 0.09], [0, h / 2, 0.035, h]].map(([a, b, c, d]): Part => ({ s: 'box', d: [c!, d!, 0.08], p: [a!, b!, 0], c: 'white', r: 0.01 })) });
const HOME = { w: 5.4, d: 4.4, h: 2.9 }; const BACK = -HOME.d / 2;
/** Where the window is in the corners made for calls; the view is painted behind it. */
const PANE = { room: [0.98, 1.0, 1.35], vanity: [-0.98, 0.9, 1.4], kitchen: [0.9, 1.1, 1.0] } as const;
const BEHIND: Record<Scene, Behind> = {
  room: { at: [0, 0.75], yaw: 9, fov: 40, room: (h, s) => corner({ ...HOME, ...([{ wall: '#dfe7d8' }, { wall: '#f3dcca' }, { wall: '#d9dfec' }, { wall: '#efe3cf' }][h % 4]!), floor: '#c79a6c', floor2: '#b98a5c', floorPat: 'planks', trim: 'white' }, [
    frame(PANE.room[0], PANE.room[1], PANE.room[2], BACK + 0.04), { use: of(['velvet-sofa', 'paris-sofa', 'mid-sofa', 'quiet-curved-sofa'], h, 3), at: [-1.05, -1.45], col: (h >>> 6) % 3 }, { use: of(['paris-art', 'coast-art', 'farm-art', 'shape-art'], h, 5), at: [-0.86, 1.62, BACK + 0.02] },
    { use: of(['monstera', 'sc-rubber-plant'], h, 8), at: [0.62, -1.35] }, { use: 'arc-lamp', at: [-0.02, -1.75] }, { use: of(['th-bookcase', 'boat-shelf', 'sm-arch-shelf'], h, 9), at: [2.05, -1.9] }, { use: 'th-plant-stand', at: [-2.35, -1.75] }, { use: TREAT[s], at: s === 'summer' ? [0.2, HOME.h, -1.7] : [-0.86, 2.42, BACK + 0.03] }], [{ at: [0, 1.6, -1.6], r: 3.4, col: '#ffd39a' }, { at: [2, 1.3, -1.4], r: 2.4, col: '#ffc58a' }]) },
  vanity: { at: [0, 0.75], yaw: -8, fov: 40, holds: BRUSH, room: (h, s) => corner({ ...HOME, wall: of(['#f1d6d3', '#e4dcef', '#f5e6d4'], h, 2), floor: '#d9b48c', floor2: '#cba478', floorPat: 'herringbone', trim: 'white' }, [
    frame(PANE.vanity[0], PANE.vanity[1], PANE.vanity[2], BACK + 0.04), { use: 'cc-dress-rail', at: [0.86, -1.7] }, { use: 'arch-mirror', at: [-0.12, -1.85] }, { use: of(['deco-dresser', 'sweet-dresser'], h, 4), at: [2.2, -1.85] }, { use: 'dorm-photo-lights', at: [0.95, 2.05, BACK + 0.03] }, { use: 'monstera', at: [-1.72, -1.5] }, { use: TREAT[s], at: s === 'summer' ? [-0.3, HOME.h, -1.8] : [-0.95, 2.6, BACK + 0.03] }], [{ at: [0.9, 2, -1.7], r: 3, col: '#ffd39a' }, { at: [-1, 1.4, -1], r: 2.6, col: '#ffb9a0' }]) },
  kitchen: { at: [0, 0.8], yaw: 6, fov: 40, holds: SPOON, room: (h, s) => corner({ ...HOME, wall: of(['#f7ead2', '#dfe9df', '#dce6ee'], h, 2), floor: '#efe4d4', floor2: '#dccdb8', floorPat: 'check', trim: 'white' }, [
    frame(PANE.kitchen[0], PANE.kitchen[1], PANE.kitchen[2], BACK + 0.04), { use: 'cute-fridge', at: [-1.35, -1.8] }, { use: 'stove', at: [-0.5, -1.85] }, { use: 'counter', at: [0.27, -1.85] }, { use: 'kitchen-sink', at: [1.1, -1.85] }, { use: 'counter', at: [1.93, -1.85] }, { use: 'cook-pot', at: [-0.5, 0.92, -1.85] }, { use: 'fruit-bowl', at: [0.3, 0.96, -1.85] }, { use: 'kit-shelf', at: [-0.45, 1.75, BACK + 0.02] }, { use: 'cook-pendants', at: [0.1, HOME.h, -0.9] },
    { use: 'trailing-plant', at: [2.0, HOME.h, -1.8] }, { use: TREAT[s], at: s === 'summer' ? [-1.9, HOME.h, -1.6] : [-0.45, 2.45, BACK + 0.03] }], [{ at: [0.1, 2, -0.9], r: 3.6, col: '#ffd9a0' }, { at: [-0.5, 1.4, -1.6], r: 2.2, col: '#ffca8a' }]) },
  cafe: { place: json(() => import('../data/places/cafe.json')), at: [0.4, 0.55], yaw: 4, fov: 42, holds: MUG },
  rooftop: { place: json(() => import('../data/places/cafeup.json')), at: [-1.2, 1.2], yaw: -6, fov: 44 },
  salon: { place: json(() => import('../data/places/salon.json')), at: [-1.3, 0.5], yaw: 4, fov: 42 },
  pigeons: { place: json(() => import('../data/places/park.json')), at: [2.4, 1.2], yaw: 6, fov: 40, near: () => {
    const g = new THREE.Group(); const rail = buildProp({ parts: [{ s: 'box', d: [1.9, 0.05, 0.07], c: '#b57c48', r: 0.02 }, { s: 'box', d: [1.9, 0.05, 0.06], p: [0, -0.13, 0], c: '#c98f5a', r: 0.02 }] }); rail.position.set(0, 1.02, -0.2); g.add(rail);
    for (const [x, ry, a, b] of [[0.235, -0.5, '#a9b4cc', '#8792ae'], [-0.265, 0.6, '#c3bccb', '#9c93ab'], [0.40, 0.4, '#8f9ab8', '#747f9e'], [-0.52, -0.3, '#a9b4cc', '#8792ae']] as const) { const o = buildProp({ parts: pigeon(a, b) }); o.position.set(x, 1.045, -0.2); o.rotation.y = ry; o.userData.ry = ry; g.add(o); } return g;
  } },
  subway: { place: json(() => import('../data/places/subway.json')), at: [-2.2, 1.3], yaw: 5, fov: 44 },
};
const OUT: Scene[] = ['rooftop', 'pigeons'];
/** Whether someone who calls from there is dressed for outdoors. */
export const outside = (s: Scene): boolean => OUT.includes(s);

const SHEET = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
/** Out of focus the way a camera does it: every light becomes a soft disc. */
const LENS = 'precision highp float;uniform sampler2D map;uniform vec2 r;varying vec2 u;void main(){vec3 s=vec3(0.);float k=0.;for(int i=0;i<72;i++){float f=float(i)+.5,a=f*2.39996,d=sqrt(f/72.);vec3 c=texture2D(map,u+vec2(cos(a),sin(a))*d*r).rgb;float w=1.+4.*pow(max(c.r,max(c.g,c.b)),9.);s+=c*w;k+=w;}gl_FragColor=vec4(s/k,1.);}';
const BACKDROP = 'precision mediump float;uniform sampler2D map;uniform vec2 k,o;uniform float dim;varying vec2 u;void main(){vec2 p=u-.5;vec3 c=texture2D(map,p*k+.5+o).rgb;gl_FragColor=vec4(c*(1.02-dim*dot(p,p)),1.);}';
const INSET = 'precision mediump float;uniform sampler2D map;uniform vec2 s;varying vec2 u;void main(){vec2 p=abs(u-.5)*s-s*.5+18.;float d=length(max(p,0.))-18.;gl_FragColor=vec4(texture2D(map,u).rgb,1.-smoothstep(-.7,.7,d));}';
const flat = (frag: string, uniforms: Record<string, THREE.IUniform>, transparent = false): THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial> => { const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ vertexShader: SHEET, fragmentShader: frag, uniforms, depthTest: false, depthWrite: false, transparent })); m.frustumCulled = false; return m; };
const free = (m: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>): void => { m.geometry.dispose(); m.material.dispose(); m.removeFromParent(); };

const FOV = 30; const TAN = Math.tan(FOV / 2 * D); const WAIT = 7;
const MOVES: readonly string[] = ['wave', 'laugh', 'cheer', 'dance'];
/** One of the two on the line: who they are, and what they are doing. */
interface Side { doll: Doll; hand: THREE.Group | null; until: number; talk: number; high: number; look: THREE.Vector3 }

export class CallView implements Show {
  /** Whose picture fills the screen: hers while it rings, theirs once they pick up. */
  lead: 'me' | 'them' = 'me';
  /** A card lies over the lower half (or the right side of a wide screen), so they move out from under it. */
  aside = false; private slide = 0;
  private scene = new THREE.Scene(); private small = new THREE.Scene(); private cam = new THREE.PerspectiveCamera(FOV, 1, 0.1, 12); private cam2 = new THREE.PerspectiveCamera(FOV, 1, 0.1, 12);
  private back = flat(BACKDROP, { map: { value: null }, k: { value: new THREE.Vector2(1, 1) }, o: { value: new THREE.Vector2() }, dim: { value: 0.5 } }); private back2 = flat(BACKDROP, { map: { value: null }, k: { value: new THREE.Vector2(1, 1) }, o: { value: new THREE.Vector2() }, dim: { value: 0.3 } });
  private inset: THREE.WebGLRenderTarget; private pip: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>; private here: THREE.WebGLRenderTarget | null = null; private there: THREE.WebGLRenderTarget | null = null; private near: THREE.Group | null = null;
  private me: Side | null = null; private them: Side | null = null; private t = 0; private n = 0; private gone = false; private aspect = 1; private at: Scene; private box: HTMLElement | null = null; private shake = new THREE.Vector2(); private lit = '';
  /** `slot`: the empty frame on the page where her small picture goes. */
  slot: (() => HTMLElement | null) = () => null;

  constructor(private w: World, readonly who: string, at: Scene) {
    this.at = at; const px = Math.min(2, devicePixelRatio || 1); this.inset = new THREE.WebGLRenderTarget(Math.round(96 * px), Math.round(124 * px), { samples: 4 }); this.pip = flat(INSET, { map: { value: this.inset.texture }, s: { value: new THREE.Vector2(96, 124) } }, true);
    this.back.renderOrder = this.back2.renderOrder = -10; this.pip.renderOrder = 20; this.pip.visible = false; this.scene.add(this.back, this.pip); this.small.add(this.back2);
    this.here = this.world(); this.back2.material.uniforms.map!.value = this.here.texture; w.show(false); w.stage.show = this;
  }
  /** Settles when both are ready. Rejects if a face or its clothes cannot be fetched; the call goes on without pictures then. */
  async open(me: [Look, Outfit], them: [Look, Outfit]): Promise<void> {
    const make = async ([look, outfit]: [Look, Outfit], hand?: Part[]): Promise<Side | null> => {
      const doll = await Doll.make(look, outfit); if (this.gone) { doll.dispose(); return null; } doll.mouths(look); const g = hand ? buildProp({ parts: hand }) : null;
      return { doll, hand: g, until: 0, talk: 0, high: doll.group.scale.y, look: new THREE.Vector3() };
    };
    const late = new Promise<never>((_, no) => setTimeout(() => no(new Error('slow')), WAIT * 1000)); late.catch(() => {});
    const mine = make(me).then((s) => { this.me = s; }); const theirs = make(them, BEHIND[this.at].holds).then((s) => { this.them = s; }); await Promise.race([Promise.all([mine, theirs, this.build()]), late]);
  }
  /** Someone says something: they move and talk, and the other one listens. */
  say(me: boolean, pose: string, secs: number): void {
    const a = me ? this.me : this.them; const b = me ? this.them : this.me; if (!a) return; const big = MOVES.includes(pose); this.do(a, big ? pose as Pose : 'idle', big ? Math.min(secs, 2.2) : 0); a.talk = this.t + secs * 0.75;
    if (b) { this.do(b, pose === 'laugh' ? 'laugh' : 'idle', pose === 'laugh' ? secs * 0.8 : 0); b.talk = 0; }
  }
  private do(s: Side, pose: Pose, secs: number): void { const rest: Pose = s.hand ? 'hold' : 'idle'; s.doll.pose = secs ? pose : rest; s.until = this.t + secs; if (s.hand) s.doll.give(secs ? null : s.hand); }

  /* ---------- Behind them ---------- */
  /** A picture out of focus. `draw` gets the camera's target at full sharpness. */
  private lens(w: number, h: number, k: number, r: number, draw: () => void): THREE.WebGLRenderTarget {
    const R = this.w.stage.renderer; const clear = R.getClearColor(new THREE.Color()); const alpha = R.getClearAlpha(); const sharp = new THREE.WebGLRenderTarget(w, h, { samples: 4 }); const mid = new THREE.WebGLRenderTarget(Math.round(w * k), Math.round(h * k)); const out = new THREE.WebGLRenderTarget(mid.width, mid.height);
    R.setClearColor('#e9ddd8', 1); R.setRenderTarget(sharp); R.clear(); draw(); const s = new THREE.Scene(); const q = flat(LENS, { map: { value: sharp.texture }, r: { value: new THREE.Vector2(r * h / w, r) } }); s.add(q); R.setRenderTarget(mid); R.render(s, this.cam);
    q.material.uniforms.map!.value = mid.texture; (q.material.uniforms.r!.value as THREE.Vector2).multiplyScalar(0.28); R.setRenderTarget(out); R.render(s, this.cam); R.setRenderTarget(null); R.setClearColor(clear, alpha); free(q); sharp.dispose(); mid.dispose(); return out;
  }
  /** The place she is in, without anybody. */
  private world(): THREE.WebGLRenderTarget {
    const w = this.w; const hid = [w.me, ...(w.place?.people ?? [])].map((p) => p.doll.group).filter((g) => g.visible); for (const g of hid) g.visible = false;
    const c = w.cam; const a = c.aspect; const h = 420; const out = this.lens(Math.round(Math.min(900, h * Math.max(0.5, a))), h, 0.6, 0.022, () => w.stage.renderer.render(w.scene, c)); for (const g of hid) g.visible = true; return out;
  }
  private async build(): Promise<void> {
    const b = BEHIND[this.at]; const { time, season } = store.get(); const h = hash(`${this.who}home`); const def = b.place ? await b.place() : b.room!(h, season); if (this.gone) return;
    const out = def.kind === 'street'; const scene = new THREE.Scene(); const built = buildPlace(def, season); scene.add(built.root); const sky = setLight(time, !out); const dome = new Sky(); dome.set(out ? sky : null, time, def.sky); scene.add(dome.mesh); const keep = light.uHaze.value.clone(); light.uHaze.value.fromArray(out && def.sky?.haze ? def.sky.haze : [0, 1, 0]); light.uHero.value.w = 0;
    let view: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial> | null = null; let pic: THREE.CanvasTexture | null = null; const pane = PANE[this.at as keyof typeof PANE];
    if (pane) { const c = document.createElement('canvas'); paintVista(c, (['city', 'garden', 'country', 'city'] as Kind[])[(h >>> 11) % 4]!, time, 420, Math.round(420 * pane[2] / pane[1]), 0.55); pic = new THREE.CanvasTexture(c); pic.colorSpace = THREE.NoColorSpace; view = new THREE.Mesh(new THREE.PlaneGeometry(pane[1], pane[2]), new THREE.MeshBasicMaterial({ map: pic })); view.position.set(pane[0], 0.95 + pane[2] / 2, BACK + 0.015); scene.add(view); }
    const size = this.w.stage.canvas; this.aspect = Math.max(0.45, size.clientWidth / Math.max(1, size.clientHeight)); const cam = new THREE.PerspectiveCamera(b.fov * (this.aspect < 0.8 ? 1.3 : 1), this.aspect, 0.2, 90); const a = b.yaw * D; const off = 1.35; cam.position.set(b.at[0] + Math.sin(a) * off, 1.42, b.at[1] + Math.cos(a) * off); cam.rotation.set((b.tip ?? 1) * D, a, 0, 'YXZ'); cam.updateMatrixWorld();
    this.lamps(def.lamps ?? [], b.at, light.uNight.value * (b.place ? 1 : 0.6)); const H = this.w.stage.lite ? 560 : 860; const W = Math.round(Math.min(1600, H * this.aspect)); const R = this.w.stage.renderer; dome.update(cam, 3, R);
    const next = this.lens(W, H, 0.5, 0.0095, () => R.render(scene, cam)); built.dispose(); dome.mesh.geometry.dispose(); (dome.mesh.material as THREE.Material).dispose(); view?.geometry.dispose(); view?.material.dispose(); pic?.dispose(); light.uHaze.value.copy(keep); this.there?.dispose(); this.there = next;
    if (b.near && !this.near) this.near = b.near(); this.lit = '';
  }
  private lamps(l: NonNullable<PlaceDef['lamps']>, at: readonly number[], night: number): void {
    const c = new THREE.Color(); const all = l.map((q) => ({ q, k: q.always ? Math.max(0.35, night) : night })).filter((q) => q.k > 0).sort((a, b) => Math.hypot(a.q.at[0] - at[0]!, a.q.at[2] - at[1]!) - Math.hypot(b.q.at[0] - at[0]!, b.q.at[2] - at[1]!));
    for (let i = 0; i < MAX_LAMPS; i++) { const o = all[i]; if (o) { light.uLampPos.value[i]!.set(...o.q.at, o.q.r ?? 3); c.set(o.q.col ?? '#ffd9a0'); light.uLampCol.value[i]!.set(c.r, c.g, c.b).multiplyScalar(o.k * 0.62); } else light.uLampCol.value[i]!.set(0, 0, 0); }
  }
  /** On the two of them: day or evening, and after dark the glow of a lamp on one side and of the phone in front. */
  private glow(time: TimeOfDay): void {
    const key = `${this.lead}${time}`; if (key === this.lit) return; this.lit = key; const out = this.lead === 'them' ? OUT.includes(this.at) : this.w.place?.def.kind === 'street'; setLight(time, !out); light.uHero.value.w = 0; light.uHaze.value.set(0, 1, 0);
    const n = time === 'day' ? 0 : time === 'sunset' ? 0.4 : out ? 0.78 : 0.42; this.lamps([{ at: [-0.75, 1.65, 0.45], r: 1.7, col: '#ffc98f', always: true }, { at: [0.35, 1.2, 1.1], r: 1.5, col: '#cfe0ff', always: true }], [0, 0], n); if (!n) for (const c of light.uLampCol.value) c.set(0, 0, 0);
  }

  /* ---------- Every picture ---------- */
  private live(s: Side, dt: number, to: THREE.PerspectiveCamera, k: number): void {
    const d = s.doll; const t = this.t; if (s.until && t > s.until) { s.until = 0; this.do(s, 'idle', 0); } const big = t < s.until; const words = t < s.talk;
    d.mouth(big && d.pose !== 'wave' ? 2 : words && Math.sin(t * 17 + k) + Math.sin(t * 11.3) * 0.8 > 0.1 ? 1 : 0); s.look.copy(to.position); s.look.x += Math.sin(t * 0.63 + k * 2) * 0.10; s.look.y += Math.sin(t * 0.41 + k) * 0.05 + (words ? Math.sin(t * 6.2) * 0.035 : Math.max(0, Math.sin(t * 0.9 + k)) ** 6 * Math.sin(t * 9) * 0.10); d.lookAt(s.look);
    d.group.rotation.y = (k ? -0.16 : 0.18) + Math.sin(t * 0.37 + k) * 0.04; d.update(Math.min(dt, 0.05), t);
  }
  /** Head and shoulders, `wide` metres across, or `tall` metres on a wide screen. */
  private aim(c: THREE.PerspectiveCamera, a: number, wide: number, tall: number, drop: number, high: number): void {
    const h = Math.max(tall, wide / a) * high; const d = h / 2 / TAN; c.aspect = a; c.position.set(0, 1.375 * high - h * drop + 0.03, d); c.lookAt(0, 1.375 * high - h * drop, 0); c.updateProjectionMatrix(); c.updateMatrixWorld();
  }
  frame(dt: number, _t: number, w: number, h: number): void {
    this.t += dt; const t = this.t; const a = w / h; const R = this.w.stage.renderer; if (this.there && Math.abs(Math.log(a / this.aspect)) > 0.12) { this.aspect = a; void this.build(); }
    this.glow(store.get().time); light.uTime.value = t; const first = this.lead === 'me' ? this.me : this.them; const back = this.lead === 'me' ? this.here : this.there ?? this.here; const mini = this.lead === 'them' ? this.me : null;
    for (const s of [this.me, this.them]) if (s) { const g = s.doll.group; const to = s === first ? this.scene : s === mini ? this.small : null; if (g.parent !== to) { g.removeFromParent(); to?.add(g); } }
    // A phone in someone's hand is never quite still.
    this.shake.set(Math.sin(t * 0.7) * 0.006 + Math.sin(t * 1.9) * 0.002, Math.sin(t * 0.9 + 1) * 0.005); this.slide += ((this.aside ? 1 : 0) - this.slide) * (1 - Math.exp(-dt * 7)); const q = this.slide; const low = a < 1; this.aim(this.cam, a, 0.69 + (low ? q * 0.13 : 0), 0.86, low ? 0.03 + q * 0.245 : 0.10, first?.high ?? 1); if (!low) this.cam.position.x += q * 0.17 * a; this.cam.position.x += this.shake.x * 1.6; this.cam.position.y += this.shake.y * 1.6; this.cam.updateMatrixWorld();
    if (back) this.cover(this.back, back, a, 1); if (first) this.live(first, dt, this.cam, first === this.me ? 1 : 0);
    if (this.near) { const on = this.lead === 'them'; if (on !== !!this.near.parent) { if (on) this.scene.add(this.near); else this.near.removeFromParent(); } this.near.children.forEach((o, i) => { if (!i) return; const p = (t * 0.5 + i * 0.37) % 1; o.rotation.y = (o.userData.ry as number) + Math.round(Math.sin(t * 0.8 + i * 2)) * 0.35; o.rotation.x = p < 0.16 ? Math.sin(p / 0.16 * Math.PI) * 0.45 : 0; }); }
    const el = mini ? (this.box?.isConnected ? this.box : (this.box = this.slot())) : null; this.pip.visible = !!el && !!mini;
    if (el && mini) {
      const r = el.getBoundingClientRect(); const c = this.w.stage.canvas.getBoundingClientRect(); const x0 = (r.left - c.left) / w * 2 - 1; const y0 = 1 - (r.bottom - c.top) / h * 2; const x1 = (r.right - c.left) / w * 2 - 1; const y1 = 1 - (r.top - c.top) / h * 2; const p = this.pip.geometry.getAttribute('position'); p.setXY(0, x0, y1); p.setXY(1, x1, y1); p.setXY(2, x0, y0); p.setXY(3, x1, y0); p.needsUpdate = true; (this.pip.material.uniforms.s!.value as THREE.Vector2).set(r.width, r.height);
      this.live(mini, dt, this.cam2, 1); if (this.n++ % 2 === 0) { this.aim(this.cam2, r.width / r.height, 0.56, 0.6, 0.06, mini.high); this.cover(this.back2, this.here!, r.width / r.height, 0.8); R.setRenderTarget(this.inset); R.render(this.small, this.cam2); R.setRenderTarget(null); }
    }
    R.render(this.scene, this.cam);
  }
  /** Fills the shape without stretching, with a little to spare for the sway. */
  private cover(m: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>, t: THREE.WebGLRenderTarget, a: number, k: number): void { const b = t.width / t.height; const z = 0.965 * k; const u = m.material.uniforms; u.map!.value = t.texture; (u.k!.value as THREE.Vector2).set(a < b ? a / b * z : z, a < b ? z : b / a * z); (u.o!.value as THREE.Vector2).copy(this.shake); }
  /** Hang up: give everything back and return to the world. */
  close(): void {
    if (this.gone) return; this.gone = true; for (const s of [this.me, this.them]) if (s) { s.doll.dispose(); s.hand?.traverse((m) => { if (m instanceof THREE.Mesh) (m.geometry as THREE.BufferGeometry).dispose(); }); }
    this.near?.traverse((m) => { if (m instanceof THREE.Mesh) (m.geometry as THREE.BufferGeometry).dispose(); }); for (const m of [this.back, this.back2, this.pip]) free(m); for (const t of [this.inset, this.here, this.there]) t?.dispose(); this.me = this.them = this.here = this.there = this.near = null; if (this.w.stage.show === this) this.w.show(true);
  }
}
