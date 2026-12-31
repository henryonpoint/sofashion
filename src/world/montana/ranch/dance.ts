import type * as THREE from 'three';
import { hz } from './hz';
import { music } from '../../../audio/music';
import { sfx, tone } from '../../../audio/sfx';
import { store } from '../../../store';
import type { Frame } from '../../../view/poses';
import { rnd, upright, v3, type Focus, type Kit } from '../../campus/kit';
import type { Person } from '../../person';
import { snap } from '../../rides/kit';
import { mtFolk } from '../folk';
import type { Evening } from './evening';
import { Band } from './band';
import { BARN } from './scene';

/** The barn dance: the caller shows a step as a picture, she picks one, and everybody does it with her. Whatever she picks is right. */
const { sin, cos, abs, min, max, PI, floor } = Math; type Move = 'stomp' | 'clap' | 'spin' | 'heel'; const MOVES: readonly Move[] = ['stomp', 'clap', 'spin', 'heel']; const NAME: Record<Move, string> = { stomp: 'Stomp', clap: 'Clap', spin: 'Spin', heel: 'Heel' }; const BPS = 1.92; const X = BARN.x; const SPOT: readonly [number, number] = [X, -5.7]; const GOAL = 8;
/** A cheerful reel in G, eight bars of eighths, with a bass. */
const TUNE = [7, 9, 11, 7, 14, 11, 9, 7, 4, 7, 9, 11, 9, 7, 4, 2, 7, 9, 11, 7, 14, 16, 14, 11, 9, 11, 9, 7, 7, -1, 7, -1, 12, 16, 19, 16, 12, 16, 19, 16, 11, 14, 19, 14, 11, 14, 11, 7, 9, 12, 14, 12, 9, 11, 9, 6, 7, 11, 9, 6, 7, -1, 7, -1]; const BASS = [7, 7, 4, 2, 7, 7, 2, 7, 0, 0, 7, 7, 2, 2, 7, 7];
export class Dance {
  private on = false; private beat = 0; private eighth = -1; private move: Move | null = null; private at = 0; private ask: Move = 'stomp'; private got = 0; private crew: Person[] = []; private caller: Person | null = null; private going = false; private urls: string[] = []; private end2 = 0; private waited = 0; private tuned = new Set<Person>(); private base = new Map<Person, number>();
  private band: Band; constructor(readonly k: Kit, readonly eve: Evening, readonly out: readonly THREE.Object3D[], readonly done: () => void, readonly show: (urls: string[]) => void) { this.band = new Band(k.g); }
  private view(): Focus { const u = upright(); return { at: v3(X, u ? 1.25 : 1.12, -6.4), tall: u ? 5 : 3.9, wide: u ? 2.8 : 5.4, yaw: 0, pitch: u ? 13 : 10, clear: u ? 4 : 2.7, ease: 3, far: 1500 }; }
  open(): void {
    const { k } = this; const { w } = k; if (k.act || w.busy || this.going) return; this.going = true;
    void w.blink(() => {
      this.going = false; const ok = k.open({ view: this.view(), knobs: MOVES.map((m) => ({ pic: `mr-${m}`, label: NAME[m], tap: () => this.pick(m), lit: () => this.ask === m && !this.move && !this.end2 })), pals: [[X - 1.02, -6.5, 0], [X + 1.02, -6.5, 0]], step: (dt, t) => this.step(dt, t), flick: () => this.pick(this.ask), end: () => this.end() });
      if (!ok) return; this.on = true; for (const m of w.life.meeting.mates) { m.n.p.halt(); m.n.p.put([X + (m.k % 2 ? 1.02 : -1.02), -6.5], 0); } this.outside(false); this.eve.begin(); this.beat = 0; this.eighth = -1; this.got = 0; this.end2 = 0; this.move = null; this.urls = []; this.ask = 'clap'; w.me.put([...SPOT], 0); this.tune(w.me); const s = store.get().season; const turn = this; this.band.open(s, () => this.beat);
      const spots: [number, number][] = [[X - 2.3, -7.6], [X + 2.3, -7.7]] as [number, number][]; spots.forEach((at, i) => { const f = mtFolk(s, { spot: 'dance', guy: i % 2 === 1, old: i === 3 }); k.g.join(f.look, f.outfit, at, 0, (q) => { if (!turn.on) { w.remove(q); return; } turn.crew.push(q); turn.tune(q); }); });
      const c = mtFolk(s, { spot: 'dance', guy: true, old: true }); k.g.join(c.look, c.outfit, [X, -11.2], 0, (q) => { if (!turn.on) { w.remove(q); return; } turn.caller = q; q.sit([X, 0.49, -11.25], 0, 'idle'); turn.tune(q); turn.call(); });
    });
  }
  private tune(q: Person): void { if (this.tuned.has(q)) return; this.tuned.add(q); this.base.set(q, 0); const n = this.tuned.size; q.doll.tune = (f, t) => this.pose(f, t, q === this.caller ? 0 : n % 2 ? 1 : -1, q); }
  private call(): void { const { w } = this.k; this.waited = 0; w.say(v3(X, upright() ? 2.84 : 2.44, -11.2), [`mr-${this.ask}`], 60); }
  private pick(m: Move): void { if (!this.on || this.move || this.end2) return; this.move = m; this.at = this.beat; if (m === 'clap') sfx.applause(); else sfx.pop(); }
  /** Everybody does the same step, a little differently. */
  private pose(f: Frame, t: number, side: number, q: Person): void {
    if (q.walking) return; const b = this.beat; const bounce = 0.5 - 0.5 * cos(b * 2 * PI); const s = sin(b * PI); f.hip = [s * 0.03, -0.01 - bounce * 0.024, 0]; f.r.hips = [0, s * 0.12, s * 0.07]; f.r.chest = [0.02, -s * 0.1, -s * 0.05]; f.r.head = [0.03 * bounce, s * 0.1, s * 0.06]; const [L, R] = f.arm;
    for (const [i, a] of f.arm.entries()) { a.h = [0.2, 0.62 + bounce * 0.02, 0.1 + (i ? s : -s) * 0.06]; a.e = [1, -0.3, -0.6]; a.f = [-0.5, -0.2, 0.8]; a.n = [0.2, -0.6, 0.6]; } f.leg.forEach((l, i) => { const up = max(0, i ? s : -s); l.p = [0.015, 0.028 * up, 0]; l.k = [0.2, 0, 1]; });
    const u = this.move ? this.b(q) : -1; if (u >= 0 && u < 4) {
      if (this.move === 'stomp') { const h = abs(sin(u * PI)); const i = floor(u) % 2; const l = f.leg[i]!; l.p = [0.03, h * 0.16, h * 0.07]; l.k = [0.3, 0.3, 1]; for (const a of [L, R]) { a.h = [0.17, 0.6, 0.12]; a.e = [1, -0.1, -0.7]; a.f = [-0.8, -0.3, 0.3]; } }
      if (this.move === 'clap') { const h = abs(cos(u * 2 * PI)); const hi = u > 2 ? 0.2 : 0; for (const a of [L, R]) { a.h = [0.022 + h * 0.13, 0.86 + hi, 0.25 - hi * 0.3]; a.e = [1, -0.7, -0.2]; a.f = [-0.25, 0.75, 0.55]; a.n = [-1, 0, 0]; } }
      if (this.move === 'heel') { const i = floor(u) % 2; const h = sin((u % 1) * PI); const l = f.leg[i]!; l.p = [0.05 * h, 0.015 * h, 0.2 * h]; l.r = [-0.6 * h, 0.2 * h]; l.k = [0.25, 0, 1]; f.r.spine = [-0.05 * h, 0, 0]; R.h = [0.25, 0.7 + h * 0.3, 0.12]; R.e = [1, 0.1, -0.2]; R.f = [0.1, 0.9, 0.2]; L.h = [0.17, 0.6, 0.12]; L.f = [-0.8, -0.3, 0.3]; }
      if (this.move === 'spin') { for (const [i, a] of f.arm.entries()) { a.h = [0.28, 0.92 + (i ? 0.16 : 0), 0.04]; a.e = [1, -0.6, -0.1]; a.f = [0.7, 0.5, 0.1]; a.n = [0, -1, 0]; } }
    } else if (this.end2 > 0) { for (const a of [L, R]) { a.h = [0.24, 1.12 + bounce * 0.05, 0.05]; a.e = [1, 0, -0.2]; a.f = [0.2, 1, 0]; a.n = [0, 0, 1]; } } void t; void side;
  }
  private b(q: Person): number { return this.beat - this.at - (q === this.k.w.me ? 0 : 0.12); }
  private step(dt: number, t: number): void {
    if (!this.on) return; const { k } = this; const { w, g } = k; this.beat += dt * BPS; this.waited += dt; for (const q of k.guests) this.tune(q); this.sound();
    const u = this.beat - this.at; for (const q of this.tuned) { if (q.walking) continue; const a = this.move === 'spin' ? min(1, max(0, this.b(q) / 3.6)) : 0; const e = a * a * (3 - 2 * a); q.faceAngle(0); q.ry = e >= 1 ? 0 : e * 2 * PI * 2 * (q.x < X - 0.1 ? -1 : 1); }
    if (this.move && u >= 4.2) { this.move = null; this.got++; k.hud.count(Array.from({ length: GOAL }, (_, i) => (i < this.got ? 1 : 0)), 'heart'); g.fx.burst([w.me.x, 1.9, w.me.z + 0.2], { n: 12, up: 1.4, out: 1.2, fall: 1.2, secs: 1.3, size: 0.06, cols: ['#ff5a92', '#ffd98a', '#7fd0e0', '#fff0d0'] }); if (this.got >= GOAL) this.finale(); else { const l = MOVES.filter((m) => m !== this.ask); this.ask = l[floor(Math.random() * l.length)]!; this.call(); } }
    if (this.end2 > 0 && (this.end2 -= dt) <= 0) { this.end2 = 0; this.got = 0; k.hud.count(Array.from({ length: GOAL }, () => 0), 'heart'); this.call(); } void t;
  }
  private finale(): void { const { w, g } = this.k; this.end2 = 5; sfx.applause(); sfx.star(); this.done(); w.say(v3(X, upright() ? 2.84 : 2.44, -11.2), ['heart', 'mr-dance', 'heart'], 3); for (let i = 0; i < 5; i++) g.later(i * 0.45, () => g.fx.burst([X + rnd(-2.2, 2.2), 3.4, -6.6 + rnd(-1, 1)], { n: 26, up: 0.8, out: 1.6, fall: 1.5, secs: 2.6, size: 0.07, cols: ['#ff7a94', '#ffd04a', '#6cc7d8', '#a98be0', '#fff6e0'] })); g.later(1.1, () => { if (this.on) { if (this.urls.length > 2) this.urls.shift(); this.urls.push(snap(w, { ...this.view(), at: v3(X, 1.35, -6.4), tall: 3.3 } as unknown as Parameters<typeof snap>[1])); sfx.camera(); } }); }
  private sound(): void {
    const e = floor(this.beat * 2); if (e === this.eighth) return; this.eighth = e; if (e % 4 === 0) music.duck(2.5); const L = 1 / BPS / 2; const n = TUNE[e % TUNE.length]!; if (n >= 0) { const f = hz(60 + n); tone(f, f, L * 1.15, e % 2 ? 0.022 : 0.032, 'sawtooth'); tone(f * 2, f * 2, L * 0.9, 0.008, 'triangle'); } if (e % 2 === 0) { const b = BASS[floor(e / 4) % BASS.length]!; const f = hz(36 + b + (e % 4 ? 7 : 0)); tone(f, f * 0.98, L * 1.7, 0.09, 'triangle'); } else { tone(320, 210, 0.05, 0.022, 'square'); const c = hz(60 + BASS[floor(e / 4) % BASS.length]!); tone(c, c, 0.09, 0.02, 'triangle'); }
    const u = this.beat - this.at; if (this.move && u < 4 && e % 2 === 0) { if (this.move === 'stomp') tone(120, 55, 0.13, 0.16, 'triangle'); if (this.move === 'heel') tone(240, 150, 0.06, 0.09, 'triangle'); } if (this.move === 'clap' && u < 4) tone(1500, 900, 0.03, 0.05, 'square');
  }
  /** Nothing out of doors is drawn while the barn fills the picture. */
  /** Snow and leaves only fall out there, not under the roof. */ private sky: THREE.Object3D | null = null;
  private outside(on: boolean): void { for (const o of this.out) o.visible = on; if (on) { if (this.sky) this.sky.visible = true; this.sky = null; } else { const q = this.k.w.scene.children.find((o) => o.type === 'Points' && o.renderOrder === 6 && o.visible); if (q) { q.visible = false; this.sky = q; } } }
  private end(): void { const { w } = this.k; this.on = false; this.outside(true); this.band.close(); for (const q of this.tuned) { q.doll.tune = null; q.ry = 0; } this.tuned.clear(); this.base.clear(); for (const q of this.crew) w.remove(q); if (this.caller) w.remove(this.caller); this.crew = []; this.caller = null; this.move = null; w.me.put([X, -5.4], 0); this.eve.end(); const l = this.urls; this.urls = []; if (l.length) this.show(l); }
}
