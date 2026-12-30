import type { Frame } from '../../view/poses';
import * as THREE from 'three';
import { sfx } from '../../audio/sfx';
import type { Spot2 } from '../../game/types';
import { near } from '../bits';
import type { Person } from '../person';
import { Play } from '../play';
import { Hud, type Knob } from '../rides/kit';
import type { Place, World } from '../world';
import './campus.css';

export type Focus = NonNullable<World['focus']>; type Touch = Parameters<NonNullable<World['grab']>['down']>[0];
/** One thing to do on the grounds. Only one runs at a time, and it can be left at any moment. */
export interface Act {
  view: Focus; knobs: Knob[]; leave?: string; /** Where friends who are with her stand meanwhile, and which way they look (degrees; else at her). Left out: a step behind her, one on each side. */ pals?: readonly (readonly [number, number, number?])[]; step?(dt: number, t: number): void;
  down?(p: Touch): void; drag?(p: Touch, dx: number, dy: number): void; up?(p: Touch): void; /** A quick flick: how far, in parts of the height of the screen, and how long it took. Taps count as (0, 0). */ flick?(x: number, y: number, secs: number, p: Touch): void; end?(): void;
}
export const upright = (): boolean => innerWidth < innerHeight; export const v3 = (x: number, y: number, z: number): THREE.Vector3 => new THREE.Vector3(x, y, z);
export const rnd = (a: number, b: number): number => a + Math.random() * (b - a); export const any = <T>(l: readonly T[]): T => l[Math.floor(Math.random() * l.length)]!;
/** On a tall screen one sees more of the ground in front: look down a little more, and further back, so that there is always grass down to the edge. */
function fit(v: Focus): Focus {
  if (!v.clear || !v.pitch) return v; const T = Math.max(v.tall, (v.wide ?? 0) * innerHeight / innerWidth) / 2 * 1.03; const t = Math.tan(13 * Math.PI / 180); let p = v.pitch; let c = v.clear;
  const bare = (): boolean => { const a = p * Math.PI / 180; return v.at.y + c * Math.sin(a) + c * t * Math.cos(a) < T * Math.cos(a); };
  while (bare() && p < Math.max(v.pitch, 20)) p += 0.5; while (bare() && c < 9) c += 0.1; return { ...v, pitch: p, clear: c };
}
/** What all activities share. */
export class Kit {
  readonly g: Play; readonly hud: Hud; act: Act | null = null; private gone = false;
  constructor(readonly w: World, readonly p: Place) {
    this.g = new Play(w, p); this.hud = new Hud(w.pins.root.parentElement!);
    p.each((dt, t) => { if (!this.act) return; this.act.step?.(dt, t); this.company(this.act); this.hud.tick(); });
    p.leave(() => { this.gone = true; this.close(); this.hud.gone(); w.pins.root.classList.remove('hush'); });
  }
  /** False when something else is going on: then nothing happens at all. */
  open(a: Act): boolean {
    const { w } = this; if (this.act || w.busy || this.gone) return false; this.act = a; w.busy = true; w.me.halt(); w.pins.root.classList.add('hush'); this.g.begin(fit(a.view)); let x = 0; let y = 0; let at = 0;
    w.grab = { down: (p) => { x = p.x; y = p.y; at = performance.now(); a.down?.(p); return true; }, drag: (p, dx, dy) => a.drag?.(p, dx, dy), up: (p, off) => { a.up?.(p); const h = w.stage.canvas.clientHeight; if (!off) this.flick(a, (p.x - x) / h, (p.y - y) / h, (performance.now() - at) / 1000, p); }, tap: (p) => { a.up?.(p); this.flick(a, 0, 0, 0.1, p); return true; } };
    this.knobs(a.knobs); return true;
  }
  /** Friends who are with her find a good place, where they do not stand in front of the picture, and watch or join in. */
  private readonly put = new Set<unknown>();
  get guests(): Person[] { return this.w.life.meeting.mates.filter((m) => this.put.has(m)).map((m) => m.n.p); }
  private company(a: Act): void {
    const { me } = this.w; for (const m of this.w.life.meeting.mates) {
      if (m.hi) continue; m.table = { t: 0.3 }; m.own = 0; if (this.put.has(m)) continue; this.put.add(m); const at = a.view.at; const s = a.pals?.[m.k % 2] ?? (a.view.tall < 3 ? [at.x + (m.k ? 3 : -3), at.z] : [at.x + (m.k ? 1.7 : -1.7), Math.min(at.z, me.z) - 0.7]); const q = m.n.p; m.seat = null; m.walks++; q.pace = 3.2;
      q.go(this.p.grid, near(this.p.grid, [s[0], s[1]]), () => { if (this.act !== a) return; if (s[2] === undefined) q.face(me.x, me.z); else q.faceAngle(s[2]); q.act('cheer', 1.4); });
    }
  }
  private flick(a: Act, x: number, y: number, s: number, p: Touch): void { if (this.act === a) a.flick?.(x, y, s, p); }
  knobs(l: Knob[]): void { if (this.act) this.hud.show(l, { pic: 'cu-done', label: this.act?.leave ?? 'Done', tap: () => { sfx.pop(); this.close(); } }); }
  look(v: Partial<Focus>): void { const f = this.w.focus; if (f) Object.assign(f, v.at && v.tall ? fit({ ...f, ...v }) : v); }
  close(): void { const a = this.act; if (!a) return; const { w } = this; this.act = null; this.g.calm(); a.end?.(); this.put.clear(); this.hud.hide(); this.g.end(); w.me.doll.lookAt(null); w.me.doll.tune = null; w.pins.root.classList.remove('hush'); if (!this.gone) w.busy = false; }
  /** Which way a flick goes over the grass, seen from where the camera is. */
  over(x: number, y: number): Spot2 { const a = (this.w.focus?.yaw ?? 0) * Math.PI / 180; return [Math.cos(a) * x + Math.sin(a) * y, -Math.sin(a) * x + Math.cos(a) * y]; }
}

/** Sitting on the ground: whatever her arms do, her legs stay stretched out in front of her on the grass. */
export function low(f: Frame): void {
  if (f.sit !== 1) return; f.hip[1] = -0.372; f.hip[2] = -0.04; f.r.hips = [-0.4, 0, 0]; f.r.spine = [f.r.spine[0]! + 0.08, f.r.spine[1]!, f.r.spine[2]!]; f.r.chest = [f.r.chest[0]! + 0.14, f.r.chest[1]!, f.r.chest[2]!];
  f.leg.forEach((l, i) => { l.p = [0, 0.062, 0.355 - i * 0.02]; l.k = [0.1, 1, 0.3]; l.free = true; l.r = [0.25, 0.08]; });
}
