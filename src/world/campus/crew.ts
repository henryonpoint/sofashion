import * as THREE from 'three';
import { kit } from '../../game/guys';
import { fitLook, files, START, type Look } from '../../game/look';
import type { Part, Season, Spot2 } from '../../game/types';
import { buildProp } from '../../view/build';
import type { Pose } from '../../view/doll';
import { near } from '../bits';
import { detail, lod } from '../lod';
import { Person } from '../person';
import { B, C, T } from '../rides/kit';
import type { Place, World } from '../world';
import { any, low, rnd } from './kit';

/** What somebody carries across the grounds. */
const books = (a: string, b: string, c: string): Part[] => [B(0.2, 0.045, 0.27, 0.02, -0.06, 0.02, a, { r: 0.008 }), B(0.18, 0.035, 0.25, 0.025, -0.012, 0.02, b, { r: 0.008 }), B(0.19, 0.04, 0.26, 0.015, 0.026, 0.02, c, { r: 0.008 }), B(0.012, 0.13, 0.24, -0.082, -0.06, 0.02, '#fff8ea')];
const cup: Part[] = [C(0.035, 0.12, 0, -0.03, 0, '#fff6ec', 10, { d: [0.035, 0.12, 0.045] }), C(0.043, 0.045, 0, 0.005, 0, '#8e2f4f', 10), C(0.047, 0.018, 0, 0.09, 0, '#6a4632', 10)];
const guitar: Part[] = [B(0.13, 0.5, 0.11, 0, -0.62, 0, '#5d4a7a', { r: 0.05 }), B(0.2, 0.3, 0.12, 0, -0.64, 0, '#5d4a7a', { r: 0.06 }), B(0.07, 0.3, 0.09, 0, -0.16, 0, '#5d4a7a', { r: 0.03 }), T(0.012, [[-0.04, -0.12, 0], [0, 0.02, 0], [0.04, -0.12, 0]], '#e8b04a', 2)];
const HOLDS = { berry: books('#8e2f4f', '#e8b04a', '#f7ecd8'), sea: books('#4b6f9e', '#f7ecd8', '#5f9c6d'), plum: books('#6d5aa8', '#e08a4a', '#f7ecd8'), cup, guitar } as const;

/** Small wide screens show a longer piece of the grounds with tinier people: a few of them stay away, more when she has friends along. */
const FEWER = ['w5', 'w6', 'prof2']; const ALONG = ['w3', 'w4', 'prof1'];
/** `own`: the place decides what they do. */
type Job = 'walk' | 'prof' | 'play' | 'picnic' | 'fair' | 'cart' | 'truck' | 'own';
export interface Fellow { id: string; job: Job; at: Spot2; face: number; look: Look; wear: string[]; hold?: keyof typeof HOLDS; pose?: Pose; seat?: number; q: Person | null; /** An activity has them: they do nothing by themselves. */ busy: boolean; left: number; hi: number; away: number; first: number }
export const g = (hair: string, skin: number, hairCol: number, more: Partial<Look> = {}): Look => fitLook({ ...START, hair: files.hair.indexOf(hair), skin, hairCol, ...more });
export const m = (hair: string, skin: number, hairCol: number, more: Partial<Look> = {}): Look => fitLook({ ...START, guy: 1, fringe: 3, lash: 0, hair: files.guys.indexOf(hair), tex: hair === 'flow' ? 1 : 0, /* that cut is only made wavy */ skin, hairCol, brow: 1, ...more });
export const one = (id: string, job: Job, at: Spot2, face: number, look: Look, wear: string[], more: Partial<Fellow> = {}): Fellow => ({ id, job, at, face, look, wear, q: null, busy: false, left: rnd(1, 6), hi: 0, away: 0, first: 0, ...more });
/** Where people like to go. */
const SPOTS: Spot2[] = [[1.4, -11.9], [-1.3, -11.9], [-21.4, -8.7], [-20.2, -8.6], [18.6, -6.3], [30, -7.6], [13.6, 2.6], [-16.4, 3.0], [-9.4, 3.2], [3.6, 3.4], [20.6, 3.1], [29, 2.8], [36, 2.7], [-26, 2.9], [-32, 3.2], [-37, -2.4], [-30.6, -2.6], [8.9, -8.6], [-11.6, -9.9], [38, -5.6]];
const DOORS: Spot2[] = [[0, -12.7], [-21.4, -8.7], [30.2, -8.4], [18.6, -6.3]];

/** The people of Maple Hill: they stroll to class, meet on the grass and mind their stands. Whoever is near enough to be seen is really there. */
export class Crew {
  private was: World['focus'] = null;
  readonly all: Fellow[]; private here = true; private n = 0; private making = false; private junk: THREE.Object3D[] = []; /** Whoever is outside the picture is not drawn, and wide pictures need no fine clothes: for places full of people. */ lean = false; /** Stays away from a wide picture when she has brought friends of her own. */ readonly spare = new Set<string>(); private others: Person[] = []; private p3 = new THREE.Vector3();
  constructor(readonly w: World, readonly p: Place, readonly season: Season, others?: Fellow[]) {
    const cold = season === 'winter'; const hot = season === 'summer'; const k = (any2: string[], warm: string[], ice: string[]): string[] => (cold ? ice : hot ? warm : any2);
    this.all = others ?? [
      one('w1', 'walk', [-3.2, 3.2], 60, g('cloud', 9, 2, { tex: 3, eyeCol: 1 }), k(['maple-sweatshirt:0', 'campus-cord-skirt:1', 'canvas-lows:0'], ['football-tee:0', 'maple-kilt:1', 'canvas-lows:0'], ['turtleneck:1', 'duffle-coat:0', 'straight-jeans:1', 'college-scarf:0', 'lug-chelsea:0']), { hold: 'berry' }),
      one('w2', 'walk', [5.4, 3.3], -60, m('curltop', 5, 3, { tex: 2, eye: 2, beard: 1 }), k(['maple-hoodie:1', 'straight-jeans:1', 'canvas-lows:2', 'leather-backpack:0'], ['boxy-tee:0', 'tailored-shorts:0', 'canvas-lows:2', 'leather-backpack:0'], ['zip-knit:0', 'puffer-gilet:1', 'corduroy-trousers:1', 'hiking-boots:0', 'college-scarf:1'])),
      one('w3', 'walk', [-10, 3.2], 90, g('pony', 2, 7, { eyeCol: 6, freckles: 1 }), k(['oxford-shirt:0', 'letter-cardigan:1', 'maple-kilt:0', 'canvas-lows:1', 'maple-tote:0'], ['art-tee:0', 'campus-cord-skirt:2', 'canvas-lows:1', 'maple-tote:0'], ['cozy-sweater:1', 'letter-cardigan:1', 'straight-jeans:0', 'canvas-lows:1', 'college-scarf:2']), { hold: 'cup' }),
      one('w4', 'walk', [16, 3.1], 180, g('bob', 12, 2, { fringe: 1, eye: 1, eyeCol: 1 }), k(['cable-vest:1', 'corduroy-trousers:2', 'sock-loafers:0', 'study-glasses:0'], ['layered-tee:0', 'straight-jeans:2', 'canvas-lows:3', 'study-glasses:0'], ['turtleneck:3', 'maple-varsity:1', 'corduroy-trousers:2', 'lug-chelsea:0', 'study-glasses:0']), { hold: 'guitar' }),
      one('w5', 'walk', [-24, 3.1], 90, g('boxbraids', 10, 1, { eyeCol: 2 }), k(['maple-varsity:0', 'boxy-tee:0', 'straight-jeans:3', 'canvas-lows:4'], ['ribbed-tank:0', 'cargo-trousers:0', 'canvas-lows:4', 'leather-backpack:2'], ['turtleneck:0', 'maple-varsity:0', 'straight-jeans:3', 'lug-chelsea:0', 'college-scarf:3']), { hold: 'sea' }),
      one('w6', 'walk', [28, 3], 180, m('quiff', 1, 9, { freckles: 1, eyeCol: 6 }), k(['maple-sweatshirt:4', 'pleated-trousers:1', 'skate-shoes:0'], ['breton-tee:0', 'tailored-shorts:2', 'boat-shoes:0'], ['maple-sweatshirt:4', 'duffle-coat:1', 'pleated-trousers:2', 'hiking-boots:1']), { hold: 'plum' }),
      one('prof1', 'prof', [2.6, -11.7], 30, g('lowbun', 7, 13, { eye: 2 }), k(['tie-blouse:0', 'tweed-jacket:0', 'pleated-trousers:1', 'chunky-loafers:0', 'reading-glasses:0'], ['tie-blouse:0', 'pleated-trousers:1', 'chunky-loafers:0', 'reading-glasses:0'], ['turtleneck:2', 'tweed-coat:0', 'pleated-trousers:1', 'chunky-loafers:0', 'reading-glasses:0']), { hold: 'plum' }),
      one('prof2', 'prof', [-18.6, -8.4], 40, m('crop', 12, 13, { beard: 3, eyeCol: 6 }), k(['oxford-shirt:0', 'cable-vest:3', 'maple-blazer:3', 'corduroy-trousers:0', 'brogues:0'], ['oxford-shirt:0', 'cable-vest:3', 'corduroy-trousers:0', 'brogues:0'], ['turtleneck:6', 'wool-coat:1', 'corduroy-trousers:0', 'brogues:0', 'college-scarf:0']), { hold: 'sea' }),
      one('f1', 'play', [7.4, -2.5], -70, m('afro', 9, 2, { tex: 3, eyeCol: 1 }), k(['maple-sweatshirt:2', 'straight-jeans:0', 'canvas-lows:0'], ['football-tee:1', 'tailored-shorts:0', 'canvas-lows:0'], ['maple-hoodie:2', 'puffer-gilet:0', 'straight-jeans:0', 'hiking-boots:0', 'college-scarf:0'])),
      one('f2', 'play', [8.4, -0.5], -80, g('messybun', 4, 10, { eyeCol: 8 }), k(['starlight-sweatshirt:0', 'straight-jeans:2', 'canvas-lows:5'], ['layered-tee:1', 'campus-cord-skirt:3', 'canvas-lows:5'], ['starlight-varsity:0', 'turtleneck:0', 'straight-jeans:2', 'hiking-boots:1', 'college-scarf:4'])),
      ...(cold ? [] : [
        one('p1', 'picnic', [-5.95, -1.45], 72, g('braids', 6, 2, { eyeCol: 1, fringe: 1 }), k(['maple-hoodie:3', 'straight-jeans:0', 'canvas-lows:1'], ['baby-tee:1', 'straight-jeans:0', 'canvas-lows:1'], []), { seat: 62 }),
        one('p2', 'picnic', [-5.3, -2.2], 18, m('curtains', 3, 5, { eyeCol: 4 }), k(['cable-vest:0', 'corduroy-trousers:4', 'canvas-lows:3'], ['polo-sweater:1', 'corduroy-trousers:4', 'canvas-lows:3'], []), { seat: 0, hold: 'berry' }),
        one('p3', 'picnic', [-3.85, -1.5], -68, g('halfup', 1, 11, { freckles: 1, eyeCol: 5 }), k(['starlight-sweatshirt:2', 'straight-jeans:3', 'canvas-lows:2'], ['art-tee:1', 'straight-jeans:3', 'canvas-lows:2'], []), { seat: -58 }),
      ]),
      one('sing1', 'fair', [-44.7, -6.75], 0, g('puffs', 8, 2, { tex: 3, eyeCol: 1 }), k(['maple-blazer:0', 'oxford-shirt:0', 'maple-kilt:0', 'sock-loafers:0'], ['oxford-shirt:0', 'maple-kilt:0', 'sock-loafers:0'], ['maple-blazer:0', 'turtleneck:0', 'straight-jeans:0', 'sock-loafers:0', 'college-scarf:0']), { pose: 'dance' }),
      one('sing2', 'fair', [-43.9, -6.95], 0, m('flow', 2, 7, { eyeCol: 6 }), k(['maple-blazer:0', 'oxford-shirt:0', 'pleated-trousers:1', 'brogues:0'], ['oxford-shirt:0', 'pleated-trousers:1', 'brogues:0'], ['maple-blazer:0', 'turtleneck:0', 'pleated-trousers:1', 'brogues:0', 'college-scarf:0'])),
      one('sing3', 'fair', [-43.1, -6.75], 0, g('crown', 13, 3, { eyeCol: 3 }), k(['maple-blazer:0', 'oxford-shirt:0', 'maple-kilt:0', 'sock-loafers:0'], ['oxford-shirt:0', 'maple-kilt:0', 'sock-loafers:0'], ['maple-blazer:0', 'turtleneck:0', 'straight-jeans:0', 'sock-loafers:0', 'college-scarf:0'])),
      one('moon', 'fair', [-41.6, -6.6], 0, g('wolf', 3, 17, { eyeCol: 8 }), k(['maple-sweatshirt:3', 'straight-jeans:1', 'canvas-lows:2', 'metal-hearts:0'], ['art-tee:2', 'straight-jeans:1', 'canvas-lows:2'], ['maple-sweatshirt:3', 'duffle-coat:0', 'straight-jeans:1', 'canvas-lows:2'])),
      one('garden', 'fair', [-38.5, -6.6], 0, m('manbun', 6, 1, { beard: 2, eyeCol: 3 }), k(['maple-hoodie:4', 'cargo-trousers:0', 'hiking-boots:0'], ['henley:1', 'cargo-trousers:0', 'hiking-boots:0'], ['maple-hoodie:4', 'puffer-gilet:0', 'cargo-trousers:0', 'hiking-boots:0'])),
      one('paint', 'fair', [-35.75, -6.6], 0, g('pixie', 11, 15, { eyeCol: 2 }), k(['painter-smock:0', 'straight-jeans:0', 'canvas-lows:4'], ['painter-smock:0', 'straight-jeans:0', 'canvas-lows:4'], ['turtleneck:4', 'painter-smock:0', 'straight-jeans:0', 'canvas-lows:4', 'college-scarf:1'])),
      one('juggle', 'fair', [-33.0, -6.6], 0, m('curltop', 0, 10, { tex: 2, eyeCol: 5, freckles: 1 }), k(['boxy-tee:1', 'maple-varsity:2', 'straight-jeans:1', 'canvas-lows:3'], ['boxy-tee:1', 'straight-jeans:1', 'canvas-lows:3'], ['turtleneck:5', 'maple-varsity:2', 'straight-jeans:1', 'canvas-lows:3'])),
      one('knit', 'fair', [-30.25, -6.6], 0, g('sidebraid', 5, 5, { eyeCol: 4 }), k(['cable-vest:2', 'campus-cord-skirt:0', 'sock-loafers:0', 'study-glasses:1'], ['crochet-cardigan:0', 'campus-cord-skirt:0', 'sock-loafers:0', 'study-glasses:1'], ['cable-sweater:0', 'corduroy-trousers:1', 'sock-loafers:0', 'study-glasses:1', 'college-scarf:2'])),
      one('cart', 'cart', [10.66, -0.2], 0, g('layers', 7, 4, { eyeCol: 2 }), k(['oxford-shirt:0', 'cable-vest:4', 'straight-jeans:1', 'canvas-lows:0'], ['boxy-tee:0', 'straight-jeans:1', 'canvas-lows:0'], ['turtleneck:0', 'cable-vest:4', 'straight-jeans:1', 'canvas-lows:0', 'college-scarf:0'])),
      one('truck', 'truck', [21.9, -0.9], 25, m('curtains', 4, 3, { eyeCol: 3, beard: 2 }), k(['breton-tee:0', 'chef-apron:0', 'straight-jeans:0', 'canvas-lows:0'], ['breton-tee:0', 'chef-apron:0', 'straight-jeans:0', 'canvas-lows:0'], ['turtleneck:0', 'chef-apron:0', 'straight-jeans:0', 'hiking-boots:0', 'college-scarf:0'])),
    ];
    p.each((dt) => this.step(dt)); p.leave(() => { this.here = false; lod.coarse = 1; detail(w.me.doll.group, true); for (const f of this.all) if (f.q) detail(f.q.doll.group, true); for (const q of this.p.people) { q.doll.group.visible = true; detail(q.doll.group, true); } for (const o of this.junk) o.traverse((q) => { if (q instanceof THREE.Mesh) q.geometry.dispose(); }); });
  }
  of(id: string): Fellow | undefined { return this.all.find((f) => f.id === id && f.q); }
  who(...ids: string[]): Person[] { return ids.map((i) => this.of(i)?.q).filter((q): q is Person => !!q); }
  /** Up to `n` strollers near here come along; `back` lets them go again. */
  borrow(n: number, at: Spot2, far = 11): Fellow[] { const l = this.all.filter((f) => f.job === 'walk' && f.q && !f.busy && !f.away && Math.hypot(f.q.x - at[0], f.q.z - at[1]) < far).sort((a, b) => Math.hypot(a.q!.x - at[0], a.q!.z - at[1]) - Math.hypot(b.q!.x - at[0], b.q!.z - at[1])).slice(0, n); for (const f of l) f.busy = true; return l; }
  /** Friends for a picture: whoever is close, and others who come around the corner. */
  gather(most: number, at: Spot2): Fellow[] {
    const n = Math.max(1, most - this.w.life.meeting.mates.length); // her own friends come first
    const l = this.borrow(n, at, 9); let i = l.length;
    for (const f of this.all) if (l.length < n && f.job === 'walk' && f.q && !f.busy && !f.q.sitting) { f.busy = true; f.away = 0; f.q.halt(); f.q.put([at[0] + (i++ % 2 ? 6 : -6), at[1] + 0.9], 0); l.push(f); }
    return l;
  }
  back(l: Fellow[]): void { for (const f of l) { f.busy = false; f.left = rnd(1, 3); if (f.q) { if (f.q.sitting) f.q.put(near(this.p.grid, [f.q.x, f.q.z]), 0); f.q.doll.lookAt(null); this.rest(f); } } }
  /** Everybody close by joins in for a moment. */
  all4(pose: Pose, secs: number, at: Spot2, far = 6): void { for (const f of this.all) if (f.q && !f.away && !f.q.walking && Math.hypot(f.q.x - at[0], f.q.z - at[1]) < far) { if (f.q.sitting) { f.q.doll.pose = pose === 'cheer' || pose === 'wave' || pose === 'laugh' ? pose : f.q.doll.pose; f.left = secs; } else { f.q.act(pose, secs); f.left = secs + 1; } } }
  hold(f: Fellow, on: boolean): void { const q = f.q; if (!q) return; if (!on || !f.hold) { q.doll.give(null); return; } const o = buildProp({ parts: HOLDS[f.hold] as Part[] }); this.junk.push(o); q.doll.give(o); }
  /** Back to where they belong. */
  rest(f: Fellow): void { const q = f.q; if (!q) return; if (f.seat !== undefined) { q.doll.tune = low; q.sit([f.at[0], 0.03, f.at[1]], f.seat, 'float'); return; } if (f.job !== 'walk' && f.job !== 'prof') { if (Math.hypot(q.x - f.at[0], q.z - f.at[1]) > 0.2) q.go(this.p.grid, f.at, () => q.faceAngle(f.face)); else q.faceAngle(f.face); } }
  private async make(f: Fellow): Promise<void> {
    this.making = true; try { const q = await Person.make(f.look, kit(f.wear)); if (!this.here || this.w.place !== this.p) { q.doll.dispose(); return; } q.pace = f.job === 'prof' ? 1.15 : rnd(1.35, 1.75); q.put(f.at, f.face); this.w.add(q); f.q = q; if (f.hold) this.hold(f, true); if (f.seat !== undefined) this.rest(f); detail(q.doll.group, false, 2.1); }
    catch { f.away = 1e9; /* not on this device: the grounds do without them */ } finally { this.making = false; }
  }
  /** How simple somebody may be in a close picture: whoever is in the middle of it keeps the prints and buttons on their clothes. */
  private near(q: Person): number { const f = this.w.focus!; const d = Math.hypot(q.x - f.at.x, q.z - f.at.z); if (this.lean && f.tall > 2.4) return d > 2.6 || innerHeight < 480 ? 1.7 : this.w.life.meeting.mates.length > 1 ? 1.2 : 0.8; return f.tall > 8 ? 1 : d < 2.6 ? (f.tall > 2.6 && this.w.life.meeting.mates.length > 1 ? 0.6 : 0.08) : d < 5 ? 0.6 : 1.4; }
  /** Nobody stands in front of a close picture or at its edge with half a head, and nobody walks through it (`passing`). */
  private blocks(q: Person, passing: boolean): boolean {
    const f = this.w.focus; if (!f) return false; const a = (f.yaw ?? 0) * Math.PI / 180; const [x, z] = [q.x - f.at.x, q.z - f.at.z]; const front = x * Math.sin(a) + z * Math.cos(a);
    if (front > (passing ? -6 : f.tall < 3 ? -1.7 : 0.8)) return true; if (f.tall >= 3) return false;
    const half = Math.max(f.tall * innerWidth / innerHeight, f.wide ?? 0) / 2 * (1 - front / (f.tall / 2 / Math.tan(13 * Math.PI / 180))); return Math.abs(x * Math.cos(a) - z * Math.sin(a)) > half - 0.4;
  }
  /** Could somebody standing there be in the picture right now? */
  seen(x: number, z: number, more = 0.9): boolean { const c = this.w.cam; const v = this.p3.set(x, 0.75, z).applyMatrix4(c.matrixWorldInverse); if (v.z > -0.5) return false; const h = -v.z * Math.tan(c.fov * Math.PI / 360); return Math.abs(v.x) < h * c.aspect + more && Math.abs(v.y) < h + 1.4; }
  private step(dt: number): void {
    const { w } = this; const me = w.focus?.at ?? w.me; const wide = w.focus ? Math.max(6, w.focus.tall * 1.6) : Math.min(11.5, 6 + 3.2 * innerWidth / innerHeight); this.n++; const slow = this.n % 20 === 0 || w.focus !== this.was; this.was = w.focus; lod.coarse = w.focus ? 0 : 1; const tiny = innerHeight < 480 && !w.focus; const full = this.w.life.meeting.mates.length > 1; const low1 = tiny ? 2.2 : 1.7; const low2 = tiny || full ? 2.8 : 2.5;
    if (!this.making && this.n % 6 === 0) { let best: Fellow | null = null; let d = 15; for (const f of this.all) if (!f.q && !f.away) { const e = Math.abs(f.at[0] - me.x); if (e < d) { d = e; best = f; } } if (best) void this.make(best); }
    const guests = this.p.people.length - this.all.filter((f) => f.q).length;
    if (slow) { if (w.focus) detail(w.me.doll.group, true); else detail(w.me.doll.group, false, tiny ? 1.5 : 1); this.others = this.p.people.filter((q) => !this.all.some((f) => f.q === q)); }
    // Friends and pals of hers: life shows them every frame, so this has the last word every frame too, or they would blink. Those who are part of the picture always stay.
    const with2 = this.w.life.meeting.mates.map((m) => m.n.p); for (const q of this.others) { const own = with2.includes(q); if (!own && (Math.abs(q.x - me.x) >= 12.5 || this.blocks(q, true))) q.doll.group.visible = false; else if (own && this.blocks(q, false) && w.focus!.tall < 3 && !q.sitting) q.doll.group.visible = false; if (q.doll.group.visible) detail(q.doll.group, false, w.focus ? this.near(q) : Math.hypot(q.x - w.me.x, q.z - w.me.z) < 1.9 ? low1 : low2); }
    for (const f of this.all) {
      const q = f.q; if (!q) continue; if (tiny && !f.busy && (FEWER.includes(f.id) || guests > 1 && ALONG.includes(f.id))) { q.doll.group.visible = false; continue; } if (f.away > 0) { f.away -= dt; q.doll.group.visible = false; if (f.away <= 0) f.left = 0; continue; }
      const dx = Math.abs(q.x - me.x); q.doll.group.visible = dx < wide && !(!f.busy && this.blocks(q, f.job === 'walk' || f.job === 'prof')); if (slow && dx < wide + 1) detail(q.doll.group, false, w.focus ? this.near(q) : Math.hypot(q.x - w.me.x, q.z - w.me.z) < 1.9 ? low1 : low2);
      if (this.lean) q.doll.group.visible &&= this.seen(q.x, q.z) && !(full && !w.focus && this.spare.has(f.id));
      f.hi -= dt; if (f.busy || f.job === 'own') continue; const by = Math.hypot(q.x - w.me.x, q.z - w.me.z);
      // A friendly word for whoever comes by.
      if (by < 2 && f.hi < 0 && !w.busy && !q.walking) { f.hi = rnd(16, 30); f.first++; q.doll.lookAt(new THREE.Vector3(w.me.x, 1.3, w.me.z)); f.left = 2.6; if (!q.sitting) { q.face(w.me.x, w.me.z); q.act('wave', 1.6); } w.say(q, f.job === 'prof' ? any([['cu-leaf', 'sun'], ['t-book', 'heart'], ['cu-crest', 'heart']]) : any([['s-wow'], ['heart'], ['sun', 'heart'], ['cu-dean', '?'], ['cu-leaf', 'heart'], ['s-notes']]), 2); continue; }
      if ((f.left -= dt) > 0 || q.walking) continue; f.left = rnd(3, 7); q.doll.lookAt(null);
      if (f.job === 'walk' || f.job === 'prof') {
        const door = DOORS.find((d) => Math.hypot(d[0] - q.x, d[1] - q.z) < 0.9); if (door && f.first !== -1 && Math.random() < 0.6) { f.first = -1; f.away = rnd(8, 16); continue; }
        if (Math.random() < 0.3) { q.act(any(['idle', 'phone', 'wave'] as const), 2.4); if (q.doll.pose === 'phone') { this.hold(f, false); f.left = 2.8; } continue; } if (f.hold) this.hold(f, true); f.first = 0;
        const to = any(SPOTS.filter((s) => { const d = Math.hypot(s[0] - q.x, s[1] - q.z); return d > 4 && d < 24; })); if (to) q.go(this.p.grid, near(this.p.grid, [to[0] + rnd(-0.5, 0.5), to[1] + rnd(-0.3, 0.3)]), () => { q.faceAngle(rnd(-60, 60)); });
      } else if (f.job === 'picnic') { q.doll.pose = Math.random() < 0.3 ? 'laugh' : 'float'; const o = this.of(any(['p1', 'p2', 'p3'])); if (o?.q && o !== f) q.doll.lookAt(new THREE.Vector3(o.q.x, 0.8, o.q.z)); if (Math.random() < 0.16) w.say(q, any([['t-book', 'heart'], ['cu-cookie'], ['s-star', 't-book'], ['s-notes']]), 1.8); }
      else if (f.job === 'fair') { q.faceAngle(rnd(-20, 20)); q.act(f.pose ?? any(['idle', 'wave', 'work', 'idle'] as const), 2.4); } else if (f.job === 'cart' || f.job === 'truck') { q.faceAngle(0); q.act(any(['work', 'idle', 'wave'] as const), 2); }
    }
  }
}
