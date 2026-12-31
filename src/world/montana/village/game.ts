import * as THREE from 'three';
import { sfx } from '../../../audio/sfx';
import { store } from '../../../store';
import type { Person } from '../../person';
import type { Play } from '../../play';
import { Hud, night, type Knob } from '../../rides/kit';
import './hud.css';

class Bar extends Hud { constructor(host: HTMLElement) { super(host); this.el.classList.add('mv'); } }
export type Side = [x: number, z: number, face: number];
/** What the things to do in the village share: one at a time, buttons, a clear way out, and good places for whoever came along. */
export class Game {
  readonly hud: Bar; id = ''; private after: (() => void) | null = null; private spots: Side[] = []; /** She moves about by herself in this one, with the stick. */ private free = false; /** Outside at night a warm lantern comes along; a lit room does not need it. */ lit = true;
  constructor(readonly g: Play) {
    const { w, p } = g; this.hud = new Bar(w.pins.root.closest('#game') ?? document.body); p.leave(() => this.hud.gone());
    // Whoever came along keeps to that spot while she is busy, so nobody walks through the picture.
    p.each(() => { if (!this.id) return; if (!this.free) w.busy = true; this.hud.tick(); if (!this.spots.length) { for (const m of w.life.meeting.mates.slice(0, 2)) m.own = 3; return; } w.life.meeting.mates.slice(0, 2).forEach((m, i) => { const o = this.spots[i]; if (!o) return; m.own = 3; const q = m.n.p; if (Math.hypot(q.x - o[0], q.z - o[1]) > 0.05) { const { pose } = q.doll; q.put([o[0], o[1]], o[2]); if (pose !== 'walk') q.doll.pose = pose; } else if (!q.walking) q.faceAngle(o[2]); }); });
  }
  get tall(): boolean { const c = this.g.w.stage.canvas; return c.clientHeight > c.clientWidth; }
  get mates(): Person[] { return this.g.w.life.meeting.mates.map((m) => m.n.p).slice(0, 2); }
  start(id: string, knobs: Knob[], leave: string, end: () => void, free = false): void { const { w } = this.g; this.id = id; this.free = free; w.busy = !free; w.me.doll.give(null); w.hidePins(true); this.after = end; w.extraLamps.length = 0; if (this.lit && night() && w.focus && !free) this.light(w.focus.at.x, w.focus.at.y + 0.9, w.focus.at.z + 1.9); this.hud.show(knobs, { pic: 'mv-off', label: leave, tap: () => { sfx.pop(); this.stop(); } }); }
  light(x: number, y: number, z: number, r = 5.5): void { this.g.w.extraLamps.push({ at: new THREE.Vector3(x, y, z), col: '#ffdcae', r }); }
  stop(): void { if (!this.id) return; const { w } = this.g; this.hud.hide(); this.id = ''; this.spots = []; w.busy = false; w.wheel = null; w.extraLamps.length = 0; this.g.end(); const f = this.after; this.after = null; f?.(); }
  beside(...l: Side[]): void { this.spots = l; this.mates.forEach((q, i) => { const o = l[i]; if (o) { q.put([o[0], o[1]], o[2]); q.act('wave', 1.6); } }); }
  all(pose: Parameters<Person['act']>[0], secs = 1.6): void { for (const q of [this.g.w.me, ...this.mates]) q.act(pose, secs); }
  /** Coins for something small. When there are not enough, nothing happens but a friendly shake. */
  pay(n: number): boolean { const s = store.get(); if (s.free) return true; if (s.coins < n) { sfx.nope(); this.g.w.say(this.g.w.me, ['coin', '?'], 1.8); return false; } store.set({ coins: s.coins - n }); sfx.coin(); return true; }
  /** A stamp in the mountain passport, the first time only. */
  stamp(id: string, coins = 15, stars = 1): void { if (!store.once(`mt:${id}`)) return; store.earn(coins, stars); sfx.star(); this.g.w.say(this.g.w.me, ['mv-stamp', 'star'], 2.4); }
}
