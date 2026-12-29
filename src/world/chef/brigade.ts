import * as THREE from 'three';
import * as snd from '../../audio/chef';
import type { Part, Spot2 } from '../../game/types';
import type { Frame } from '../../view/poses';
import { hire, type Who } from '../crew';
import { detail } from '../lod';
import type { Person } from '../person';
import type { Play } from '../play';
import type { World } from '../world';

type Move = (f: Frame, t: number) => void; const { sin, cos, max } = Math;
interface Cook { id: Who; at: Spot2; face: number; size?: number; hand?: Part[]; move: Move; /** What they like to talk about. */ says: string[][] }
const V = new THREE.Vector3(); const V2 = new THREE.Vector3();
/** 0 is her right hand, the one with the tool. */
const arm = (f: Frame, i: 0 | 1, x: number, y: number, z: number, down = 0.3): void => { const a = f.arm[i ? 0 : 1]; a.h = [x, y, z]; a.e = [1, -0.6, -0.5]; a.f = [-0.35, -down, 1]; a.n = [-1, 0, 0]; };
const SPOON: Part[] = [{ s: 'cyl', d: [0.008, 0.26], p: [0, -0.16, 0], c: '#9a6a48', n: 7 }, { s: 'ball', d: [0.026, 0.034, 0.012], p: [0, -0.20, 0], c: '#9a6a48', n: 9 }];
const BAG: Part[] = [{ s: 'cone', d: [0.05, 0.17], p: [0, 0.02, 0], e: [180, 0, 0], c: '#f7b3c2', n: 12 }, { s: 'ball', d: [0.05, 0.03, 0.05], p: [0, 0.0, 0], c: '#f7b3c2', n: 12 }, { s: 'cone', d: [0.012, 0.03], p: [0, -0.13, 0], e: [180, 0, 0], c: '#d8dde0', n: 8 }];
const TWEEZERS: Part[] = [{ s: 'box', d: [0.004, 0.13, 0.008], p: [-0.004, -0.11, 0], e: [0, 0, 3], c: '#dfe4e6', r: 0 }, { s: 'box', d: [0.004, 0.13, 0.008], p: [0.004, -0.11, 0], e: [0, 0, -3], c: '#dfe4e6', r: 0 }];
/** Everybody in her kitchen: who they are, where they stand and what they are always doing. */
export const COOKS: readonly Cook[] = [
  { id: 'ch-sous', at: [1.35, -1.98], face: 180, hand: TWEEZERS, says: [['x-ch-plate', 'heart'], ['x-ch-ok', 'star'], ['x-ch-bell', '?']], move: (f, t) => { const s = t * 0.9; const d = max(0, sin(s)) ** 3; f.r.spine = [0.14, 0, 0]; f.r.neck = [0.14, 0, 0]; f.r.head = [0.16, sin(t * 0.45) * 0.10, sin(t * 0.7) * 0.04]; arm(f, 0, 0.09 + sin(s * 0.5) * 0.05, 0.86 - d * 0.05, 0.27 + cos(s * 0.5) * 0.03, 0.5); arm(f, 1, 0.14, 0.79, 0.25); } },
  { id: 'ch-sauce', at: [-3.0, -1.98], face: 180, hand: SPOON, says: [['music', 'x-ch-warm'], ['x-ch-spoon', 'heart'], ['music', 'music']], move: (f, t) => { const s = t * 3.1; f.hip[0] = sin(s * 0.5) * 0.018; f.r.hips = [0, 0, sin(s * 0.5) * 0.05]; f.r.chest = [0.05, 0, -sin(s * 0.5) * 0.05]; f.r.head = [0.10, sin(t * 0.6) * 0.25, sin(s * 0.5) * 0.09]; arm(f, 0, 0.12 + sin(s) * 0.045, 0.86, 0.26 + cos(s) * 0.04, 0.2); arm(f, 1, 0.20, 0.74, 0.16); } },
  { id: 'ch-pastry', at: [4.45, -0.46], face: 0, size: 0.93, hand: BAG, says: [['x-ch-sweet', 'heart'], ['x-ch-pipe', 's-star'], ['x-ch-choc', 'x-ch-choc']], move: (f, t) => { const n = t * 1.15; const k = n % 1; const up = max(0, sin(k * 3.14159)); f.r.spine = [0.10, 0, 0]; f.r.neck = [0.14, 0, 0]; f.r.head = [0.14, sin(t * 0.4) * 0.12, 0.05]; const x = ((Math.floor(n) % 5) - 2) * 0.03; arm(f, 0, 0.08 + x, 0.92 + up * 0.035, 0.27, 0.1); arm(f, 1, 0.05 - x, 0.90 + up * 0.03, 0.25, 0.1); f.lift = Math.floor(n) % 5 === 4 ? up * 0.03 : 0; } },
  { id: 'ch-veg', at: [-0.95, -0.72], face: 0, says: [['x-ch-veg', 'heart'], ['t-carrot', '?'], ['x-ch-fresh', 'x-ch-veg']], move: (f, t) => { const talk = max(0, sin(t * 0.35)); const s = t * 5; f.r.spine = [0.08, 0, 0]; f.r.head = [0.12 - talk * 0.05, sin(t * 0.8) * 0.14, talk * 0.16]; arm(f, 0, 0.09 + sin(s) * 0.03, 0.81 + talk * 0.05, 0.26, 0.2); arm(f, 1, 0.05, 0.80 + talk * 0.05, 0.27, 0.2); } },
  { id: 'ch-new', at: [-4.12, -0.24], face: 6, size: 0.94, says: [['x-ch-teach', '?'], ['x-ch-hat', 'heart'], ['x-ch-yes', '!']], move: (f, t) => { const s = t * 2.3; const peek = max(0, sin(t * 0.5 + 2)) ** 4; f.r.spine = [0.10 - peek * 0.08, 0, 0]; f.r.neck = [0.12 - peek * 0.12, 0, 0]; f.r.head = [0.18 - peek * 0.25, peek * 0.5, 0.04]; const c = max(0, sin(s * 2)); arm(f, 0, 0.08, 0.83 + c * 0.035 * (1 - peek), 0.25, 0.2); arm(f, 1, 0.07, 0.80, 0.24, 0.1); } },
];

/** Her team. They work, they answer, and they are happy for her. */
export class Brigade {
  readonly all = new Map<string, Person>(); private cheerT = 0; private helloT = 6; private n = 0; private paused = new Set<string>(); private tools = new Map<string, THREE.Object3D>();
  constructor(private g: Play, private w: World) {
    for (const c of COOKS) void hire(w, g.p, c.id, c.at, c.face).then((q) => {
      if (!q) return; if (c.size) q.doll.group.scale.multiplyScalar(c.size); this.all.set(c.id, q); detail(q.doll.group, false, 1.25); if (c.hand) { const o = g.make(c.hand, null); this.tools.set(c.id, o); q.doll.give(o); }
      q.doll.tune = (f, t) => { if (!this.paused.has(c.id) && q.doll.pose === 'idle' && !q.walking) c.move(f, t + c.at[0] * 3); };
    }).catch(() => { /* not on this device: the others manage */ });
    g.p.each((dt) => this.tick(dt)); g.p.leave(() => { for (const q of this.all.values()) { q.doll.tune = null; q.doll.give(null); detail(q.doll.group, true); } });
  }
  person(id: string): Person | undefined { return this.all.get(id); }
  /** Stop working for a while, to watch or to help. */
  pause(id: string, on: boolean): void { if (on) this.paused.add(id); else this.paused.delete(id); }
  /** "Yes, chef!" Everybody, with a small cheer. */
  yes(loud = true): void {
    this.cheerT = 1.5; if (loud) snd.yes(); let i = 0; for (const q of this.all.values()) { const k = i++; this.g.later(k * 0.07, () => { if (q.doll.pose === 'idle') { q.act('cheer', 1.3); q.doll.mouth(2); this.g.later(1.4, () => q.doll.mouth(0)); } }); }
    const who = [...this.all.values()]; const q = who[this.n++ % Math.max(1, who.length)]; if (q) this.w.say(q, ['x-ch-yes', 'x-ch-hat'], 1.5);
  }
  /** Who is outside the picture is not drawn, and on a low wide screen everybody is a little simpler. */
  private seen(): void {
    const { w } = this; const c = w.cam; const { clientWidth: W, clientHeight: H } = w.stage.canvas; const low = H < 480 && W > H && !w.focus; const turn = low !== this.low; this.low = low; const k = Math.tan(c.fov * Math.PI / 360) * c.aspect;
    for (const q of this.all.values()) { V.set(q.x, 1, q.z).project(c); q.doll.group.visible = !this.away && V.z < 1 && Math.abs(V.x) < 1 + 0.6 / (Math.max(0.6, V2.set(q.x, 1, q.z).distanceTo(c.position)) * k); if (turn) detail(q.doll.group, false, low ? 1.7 : 1.25); }
  }
  /** In a close picture where they would only be in the way. */
  away = false; private low = false;
  private tick(dt: number): void {
    this.seen();
    this.cheerT -= dt; const { me } = this.w; if (this.w.focus || (this.helloT -= dt) > 0) return; this.helloT = 7 + Math.random() * 6;
    const near = COOKS.filter((c) => Math.hypot(c.at[0] - me.x, c.at[1] - me.z) < 3 && this.all.get(c.id)); const c = near[Math.floor(Math.random() * near.length)]; const q = c && this.all.get(c.id); if (c && q) this.w.say(q, c.says[Math.floor(Math.random() * c.says.length)]!, 2);
  }
}
