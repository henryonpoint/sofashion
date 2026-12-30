import * as THREE from 'three';
import { sfx } from '../../audio/sfx';
import type { Spot2 } from '../../game/types';
import { Play } from '../play';
import { Hud, type Knob } from '../rides/kit';
import type { Place, World } from '../world';
import './campus.css';

export type Focus = NonNullable<World['focus']>; type Touch = Parameters<NonNullable<World['grab']>['down']>[0];
/** One thing to do on the grounds. Only one runs at a time, and it can be left at any moment. */
export interface Act {
  view: Focus; knobs: Knob[]; leave?: string; step?(dt: number, t: number): void;
  down?(p: Touch): void; drag?(p: Touch, dx: number, dy: number): void; up?(p: Touch): void; /** A quick flick: how far, in parts of the height of the screen, and how long it took. Taps count as (0, 0). */ flick?(x: number, y: number, secs: number, p: Touch): void; end?(): void;
}
export const upright = (): boolean => innerWidth < innerHeight; export const v3 = (x: number, y: number, z: number): THREE.Vector3 => new THREE.Vector3(x, y, z);
export const rnd = (a: number, b: number): number => a + Math.random() * (b - a); export const any = <T>(l: readonly T[]): T => l[Math.floor(Math.random() * l.length)]!;
/** What all activities share. */
export class Kit {
  readonly g: Play; readonly hud: Hud; act: Act | null = null; private gone = false;
  constructor(readonly w: World, readonly p: Place) {
    this.g = new Play(w, p); this.hud = new Hud(w.pins.root.parentElement!);
    p.each((dt, t) => { if (!this.act) return; this.act.step?.(dt, t); this.hud.tick(); });
    p.leave(() => { this.gone = true; this.close(); this.hud.gone(); w.pins.root.classList.remove('hush'); });
  }
  /** False when something else is going on: then nothing happens at all. */
  open(a: Act): boolean {
    const { w } = this; if (this.act || w.busy || this.gone) return false; this.act = a; w.busy = true; w.me.halt(); w.pins.root.classList.add('hush'); this.g.begin(a.view); let x = 0; let y = 0; let at = 0;
    w.grab = { down: (p) => { x = p.x; y = p.y; at = performance.now(); a.down?.(p); return true; }, drag: (p, dx, dy) => a.drag?.(p, dx, dy), up: (p, off) => { a.up?.(p); const h = w.stage.canvas.clientHeight; if (!off) this.flick(a, (p.x - x) / h, (p.y - y) / h, (performance.now() - at) / 1000, p); }, tap: (p) => { a.up?.(p); this.flick(a, 0, 0, 0.1, p); return true; } };
    this.knobs(a.knobs); return true;
  }
  private flick(a: Act, x: number, y: number, s: number, p: Touch): void { if (this.act === a) a.flick?.(x, y, s, p); }
  knobs(l: Knob[]): void { this.hud.show(l, { pic: 'cu-done', label: this.act?.leave ?? 'Done', tap: () => { sfx.pop(); this.close(); } }); }
  look(v: Partial<Focus>): void { if (this.w.focus) Object.assign(this.w.focus, v); }
  close(): void { const a = this.act; if (!a) return; const { w } = this; this.act = null; this.g.calm(); a.end?.(); this.hud.hide(); this.g.end(); w.me.doll.lookAt(null); w.pins.root.classList.remove('hush'); if (!this.gone) w.busy = false; }
  /** Which way a flick goes over the grass, seen from where the camera is. */
  over(x: number, y: number): Spot2 { const a = (this.w.focus?.yaw ?? 0) * Math.PI / 180; return [Math.cos(a) * x + Math.sin(a) * y, -Math.sin(a) * x + Math.cos(a) * y]; }
}
