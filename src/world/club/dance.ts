import * as THREE from 'three';
import { sfx } from '../../audio/sfx';
import { store } from '../../store';
import { calm } from '../../view/calm';
import type { Touch } from '../../view/stage';
import type { Spot2 } from '../../game/types';
import { detail } from '../lod';
import type { World } from '../world';
import type { Person } from '../person';
import { MID } from './hall';
import { DanceHud } from './hud';
import { gesture, Dancer, move } from './moves';
import type { Mate, Troupe } from './people';
import type { Room } from './room';
import { Live, Ring, Trails } from './trail';

/** How many different moves in a row make the great moment. */
export const GREAT = 8;
/** How far everybody stays from her while she dances, in meters. */
const ROOM = 1.1;

/** She dances: picture buttons and swipes, people who take it up, a friendly turn with somebody, and a dance that she leads. */
export class Dance {
  on = false; readonly me = new Dancer(); private hud: DanceHud; private trails = new Trails(); private ring = new Ring(); private live = new Live(); private turn = 0; private row: string[] = []; private quiet = 0; private made = 0; private great = 0; private mode: 'free' | 'duel' | 'group' = 'free'; private guest: Mate | null = null; private phase = -1; private from = 0; private to: THREE.Vector3 | null = null; private path: { x: number; y: number }[] = []; private who = 0; private beat = 0; private lastDuel = -1; private busy = false;
  /** The screens show her full height once (true), or three times lower down, so she can be seen from the floor. */ grand = false; /** Everybody celebrates her: she dances on the stage. */ party = false;
  /** The screen shows her: also when she is the DJ or at her party. */ show = 0; /** A close view of her face. */ close = 0;
  constructor(private w: World, private room: Room, private mates: Troupe) {
    this.hud = new DanceHud(w.pins.root.parentElement!); room.g.root.add(this.trails.mesh, this.ring.mesh); room.hall.mat.uniforms.uLive!.value = this.live.to.texture;
    room.p.each((dt) => this.step(dt)); room.p.leave(() => { if (w.me.doll.tune === this.me.tune) w.me.doll.tune = null; this.hud.gone(); this.trails.dispose(); this.ring.dispose(); this.live.dispose(); });
  }
  /** Start here, or at the nearest good place. The curtain closes for a blink so everybody can find their place. */
  start(): void {
    if (this.on || this.busy || this.w.busy) return; const { w } = this; const at = this.place(w.me.x, w.me.z); this.busy = true; w.me.halt();
    void w.blink(() => { this.busy = false; this.on = true; this.turn = Math.atan2(at[0], at[1] - MID); w.me.stand(); w.me.put(at, this.turn * 180 / Math.PI); w.me.doll.tune = this.me.tune; this.me.go('step'); this.mates.gather(at, this.turn, 'around', true); this.row = []; this.made = this.great = 0; this.mode = 'free'; this.view(true); w.hidePins(true); w.grab = { down: () => { this.path = []; return true; }, drag: (p: Touch) => { this.path.push({ x: p.x, y: p.y }); }, up: () => { const g = this.swipe(); if (g) this.do(g); }, tap: () => true };
      this.hud.show((id) => this.do(id), [{ id: 'duo', label: 'Take turns', pic: 'cb-duo', tap: () => this.duel() }, { id: 'group', label: 'Lead', pic: 'cb-group', tap: () => this.lead() }], () => this.stop()); this.hud.chain(0, GREAT); this.hud.mark(this.me.id, []); });
  }
  /** Friends and neighbors keep a step away from her, so everybody has room to dance. */
  get leads(): boolean { return this.on && this.mode === 'group'; }
  room4(q: Person, dt: number): void {
    const m = this.w.me; for (const f of this.w.life.meeting.mates) f.own = Math.max(f.own, 1); if (q.walking || q.sitting) return; const [dx, dz] = [q.x - m.x, q.z - m.z]; const d = Math.hypot(dx, dz) || 0.01; if (d >= ROOM) return; const k = Math.min(ROOM - d, dt * 1.2) / d; const [x, z] = [q.x + (dx || 0.01) * k, q.z + dz * k]; if (this.w.life.place.grid.free(x, z)) { q.x = x; q.z = z; }
  }
  private place(x: number, z: number): Spot2 { const a = Math.max(-0.62, Math.min(0.32, Math.atan2(x, z - MID))); const r = Math.min(7.4, Math.max(5.6, Math.hypot(x, z - MID))); // always at the front, with the stage and the big screens behind her
    return [Math.sin(a) * r, MID + Math.cos(a) * r]; }
  private swipe(): string | null { const l = this.path; if (l.length < 3) return null; let t = 0; for (let i = 2; i < l.length; i++) { const [a, b, c] = [l[i - 2]!, l[i - 1]!, l[i]!]; const u = Math.atan2(b.y - a.y, b.x - a.x); const v = Math.atan2(c.y - b.y, c.x - b.x); if (Math.hypot(c.x - b.x, c.y - b.y) > 1 && Math.hypot(b.x - a.x, b.y - a.y) > 1) t += Math.atan2(Math.sin(v - u), Math.cos(v - u)); } const [a, b] = [l[0]!, l[l.length - 1]!]; return gesture(b.x - a.x, b.y - a.y, t); }
  private view(now = false): void {
    const { w } = this; const tall = w.stage.canvas.clientHeight > w.stage.canvas.clientWidth; const low = w.stage.canvas.clientHeight < 470; const m = w.me; const wide = this.mode === 'group' ? 1.5 : this.mode === 'duel' ? 1.08 : 1; const t = (tall ? 4.5 : low ? 3.0 : 3.5) * wide; const s = Math.sin(this.turn); const c = Math.cos(this.turn); const back = this.mode === 'group' ? -0.9 : 0; const side = low && !tall ? 0.5 : 0;
    const at = new THREE.Vector3(m.x + s * back + c * side, m.doll.group.position.y + (tall ? 0.86 : low ? 1.02 : 1.0) + (this.mode === 'group' ? 0.35 : 0), m.z + c * back - s * side); if (!this.to || now) this.to = at; else this.to.copy(at); w.focus = { at: this.to, tall: t, yaw: this.turn * 180 / Math.PI, pitch: this.mode === 'group' ? (tall ? 8 : 10) : tall ? 1 : 1.5, ease: 2.4, clear: 6 };
  }
  /** One more move. Every one counts; a new one makes the row longer. */
  do(id: string): void {
    if (!this.on) return; const m = move.get(id); if (!m) return; this.me.go(id); this.made++; if (this.made === 3) this.w.life.bump('club'); this.quiet = 0; sfx.tap(); if (this.row[this.row.length - 1] !== id) { this.row.push(id); if (this.row.length > GREAT) this.row.shift(); }
    const n = this.row.length; this.hud.mark(id, this.lit(), this.dim()); this.hud.chain(n, GREAT);
    if (this.mode === 'group') { this.mates.copy(id, true); this.room.crowd.lead(m.far, 1); } else if (n >= 3) { this.mates.copy(id); if (n >= 5) this.room.crowd.lead(m.far, n >= GREAT ? 1 : 0.22 + 0.06 * n); }
    if (n === 5) { this.room.clap(4); sfx.applause(); } if (n >= GREAT) this.wow();
  }
  /** Everybody joins in: confetti, hands, one big jump. The lights swell softly, as always. */
  private wow(): void { this.great++; this.row = []; const { room, w } = this; room.confetti(); room.hands(6); room.jump(6); sfx.sparkle(); sfx.applause(); this.close = 0; if (this.great <= 3) { store.earn(5, this.great === 1 ? 1 : 0); w.say(w.me, ['star', 'heart'], 2); } this.room.g.later(4, () => { if (this.mode !== 'group') room.crowd.lead(0, 0); this.hud.chain(0, GREAT); }); }
  private lit(): string[] { return this.mode === 'group' ? ['group'] : this.mode === 'duel' ? ['duo'] : []; } private dim(): string[] { return this.mode === 'duel' ? ['group'] : this.mode === 'group' ? ['duo'] : []; }
  /** The dance she leads: they stand behind her and do every step with her, and so does the hall. */
  lead(): void { if (!this.on || this.mode === 'duel') return; const { w } = this; const on = this.mode !== 'group'; this.mode = on ? 'group' : 'free'; this.mates.gather([w.me.x, w.me.z], this.turn, on ? 'wedge' : 'around'); if (on) { this.mates.copy(this.me.id, true); this.room.crowd.lead(move.get(this.me.id)?.far ?? 0, 1); sfx.applause(); } else { this.mates.free(); this.room.crowd.lead(0, 0); } this.view(); this.hud.mark(this.me.id, this.lit(), this.dim()); }
  /** Taking turns with somebody from the crowd. Both shine, nobody wins. */
  duel(): void {
    if (!this.on || this.mode === 'group') return; if (this.mode === 'duel') { this.endDuel(); return; } const l = this.mates.all.slice(0, this.mates.most); if (!l.length) return; const { w } = this; this.lastDuel = (this.lastDuel + 1) % l.length; const g = this.guest = l[this.lastDuel]!; this.mode = 'duel'; g.held = true; g.d.lag = 0; const c = Math.cos(this.turn); const s = Math.sin(this.turn); g.face = this.turn - 0.35; this.mates.send(g, [w.me.x + c * 1.35, w.me.z - s * 1.35]); g.d.go('step'); this.phase = -1; this.from = Math.ceil(this.beat / 4) * 4 + 4; w.say(w.me, ['cb-duo', 'heart'], 1.8); this.room.clap(5); this.view(); this.hud.mark(this.me.id, this.lit(), this.dim());
  }
  private endDuel(): void { const g = this.guest; this.mode = 'free'; this.guest = null; if (g) { g.held = false; this.mates.gather([this.w.me.x, this.w.me.z], this.turn, 'around'); g.d.lag = 0.04; } this.view(); this.hud.mark(this.me.id, this.lit(), this.dim()); }
  private turns(): void {
    const g = this.guest; if (!g) return; const n = Math.floor((this.beat - this.from) / 4); if (n === this.phase || n < 0) return; this.phase = n; const own = Math.floor(n / 2) % 2 === 1; const l = ['disco', 'robot', 'spin', 'wave', 'kick', 'star', 'roll', 'heart', 'twist', 'glide'];
    if (n >= 8) { if (n === 8) { g.d.go('jump'); this.me.go('jump'); this.room.jump(6); this.room.hands(6); this.room.confetti(); sfx.applause(); this.w.say(g.q, ['star', 'heart'], 2.4); this.w.say(this.w.me, ['star', 'heart'], 2.4); this.made += 4; } if (n === 10) this.endDuel(); return; }
    // Four beats of this, four of that; whoever waits claps for the other.
    if (own) { g.d.go('step'); if (n % 2 === 0) { this.w.say(this.w.me, ['star'], 1.4); this.me.go(l[(n * 3 + this.lastDuel) % l.length]!); } } else { g.d.go(l[(n * 3 + this.lastDuel * 2) % l.length]!); if (n % 2 === 0) { this.me.go('step'); this.w.say(g.q, ['star'], 1.4); this.room.clap(3); } } this.hud.mark(this.me.id, this.lit(), this.dim());
  }
  /** Leave the dance; the hall goes on. */
  stop(): void {
    if (!this.on) return; const { w } = this; this.on = false; if (this.guest) this.guest.held = false; this.guest = null; this.mode = 'free'; this.me.stop(); w.focus = null; w.grab = null; w.hidePins(false); this.hud.hide(); this.mates.free(); this.room.crowd.lead(0, 0); if (this.made >= 6) { store.earn(Math.min(20, 4 + this.made), 0); sfx.coin(); w.say(w.me, ['heart', 'music'], 2.2); }
  }
  private step(dt: number): void {
    const { w, room, me } = this; const q = room.sound.pulse(); this.beat = q.beat; const m = w.me; const y = m.doll.group.position.y; me.step(dt, q.beat);
    if (this.on) { m.ry = this.turn + me.turned * 6.28319; this.quiet += dt; if (this.quiet > 7 && this.row.length) { this.quiet = 5; this.row.shift(); this.hud.chain(this.row.length, GREAT); } if (this.mode === 'duel') this.turns(); this.view(); }
    else if (m.doll.tune === me.tune || !m.doll.tune) { // just standing there: she nods along
      const idle = this.party || !m.walking && !m.sitting && m.doll.pose === 'idle' && !w.focus; m.doll.tune = me.tune; me.size = 1; if (idle && !this.party && (!me.on || (me.id !== 'shoulder' && me.amount < 0.45))) me.go('shoulder'); me.want = this.party ? 1 : idle ? 0.42 : 0; }
    detail(m.doll.group, this.on, 0.78);
    const n = this.row.length; const big = 2.5; /* only real dancers are this near, the simple figures begin behind them */ room.star.r = this.on ? big : m.walking ? 1.05 : 0.8; const flat = w.cam.aspect > 1.2; room.star.side = this.on ? (this.mode === 'free' ? (flat ? 2.4 : 0.9) : flat ? 3.2 : 1.7) : 0.55; if (this.on) this.mates.keep(dt); const lone = this.on && this.mode === 'duel' && this.guest && Math.floor(Math.max(0, this.phase) / 2) % 2 === 0 && this.phase < 8 ? this.guest.q : m;
    room.high = this.party ? 13 : this.on ? 8.1 : 5.35; this.ring.step(dt, lone.x, y, lone.z, this.mode === 'duel' ? 0.95 : 1.0 + 0.07 * n, this.on ? (0.30 + 0.06 * n) * (this.mode === 'group' ? 0.8 : 1) : 0); this.trails.step(dt, m, w.cam, this.on && !calm() ? Math.min(1, 0.12 + n * 0.12 + (this.mode === 'group' ? 0.3 : 0)) : 0);
    const want = this.on || this.show > 0 ? 1 : 0; this.who += (want - this.who) * Math.min(1, dt * 1.5); room.hall.mat.uniforms.uWho!.value = this.who < 0.01 ? 0 : this.who; (room.hall.mat.uniforms.uWin!.value as THREE.Vector2).set(this.grand ? 1 : 0.52, this.grand ? 1 : 3); if (this.who > 0.01) this.live.step(dt, w.stage.renderer, lone === m || !this.on ? m : lone, this.on ? this.turn : m.ry, this.close);
  }
}
