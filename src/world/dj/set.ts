import * as THREE from 'three';
import type { Floor } from '../../game/club';
import { recordOf } from '../../audio/club-mix';
import type { Track } from '../../audio/club-synth';
import { sfx } from '../../audio/sfx';
import { store } from '../../store';
import { calm } from '../../view/calm';
import { drawWith } from '../../view/wearpic';
import { Play } from '../play';
import type { Place, World } from '../world';
import { setPlayed } from '../setplayed';
import type { Booth } from './booth';
import { discTexture } from './covers';
import { crateSheet } from './crate';
import { button, Desk, el, PADS, pic, type Fx } from './desk';
import { lookOf } from './mine';
import { NIGHTS, type Night } from './nights';
import type { ClubSound } from './sound';
import { Star } from './star';
import { dressUp, Wear } from './wear';

/** Seconds until "Encore" and "Finish" come by themselves. Before that she can leave through the corner as well. */
const LONG = 60;
/** Small wishes from the crowd. Each is a joy, none has to be. */
type Wish = { pics: string[]; ok: string };
const WISHES: readonly Wish[] = [...PADS.map((q) => ({ pics: [q.pic], ok: q.id })), { pics: ['x-dj-hands'], ok: 'hands' }, { pics: ['x-dj-phone'], ok: 'phone' }, { pics: ['x-dj-party'], ok: 'party' }, { pics: ['x-dj-smoke'], ok: 'smoke' }, { pics: ['x-dj-beams'], ok: 'beams' }, { pics: ['x-dj-crate'], ok: 'crate' }, { pics: ['x-dj-drums', 'x-dj-x'], ok: '-drums' }];
const HER: [number, number, number] = [0, 1.35, -2.01];

/** One evening at the desk, from the steps of the stage to the last bow. */
export class Set_ {
  readonly star = new Star(); readonly desk: Desk; readonly g: Play; readonly wear: Wear; readonly bar = el('dj-bar'); private sheet: HTMLElement | null = null; private wishEl: HTMLElement | null = null; private wish: (Wish & { t: number }) | null = null; private endEl: HTMLElement | null = null; private view: 'desk' | 'star' = 'desk'; private swing = 0; private t = 0; private more = 0; private lastWish = 9; private stage: 'walk' | 'dress' | 'play' | 'bow' | 'over' = 'walk'; private look = { beams: 0, screen: 0, phone: false }; private booth: Booth | null; private ids = ['', '']; private night: Night | null = null; private offs: (() => void)[] = []; private viewB: HTMLButtonElement; private wandB: HTMLButtonElement; private smoked = 0;
  /** Who works the desk when it plays by itself. */ hero = this.star; /** How far she stands to the side: with a guest she makes room. */ shift = 0; /** Somebody else belongs in the picture from the front. */ pair = false; get front(): boolean { return this.view === 'star'; } readonly tools = el('', '', 'span'); private hand: HTMLElement | null = null; readonly at = new THREE.Vector3(...HER);
  constructor(readonly w: World, readonly p: Place, readonly floor: Floor, readonly snd: ClubSound, private done: () => void) {
    this.g = new Play(w, p); this.g.fx.small(0.09); this.booth = p.built.root.getObjectByName('booth') as Booth | undefined ?? null; this.wear = new Wear(w, p); drawWith(w.stage.renderer);
    this.desk = new Desk(w, snd, { touch: () => { this.shown(); this.mine(); }, pad: (k) => { snd.club.hit(k); this.desk.flash(k); this.star.tap(); this.night?.pad?.(k); this.got(k); }, fx: (k) => this.fx(k), hold: (v) => { this.star.tap(); const m = store.get().mixes.find((q) => q.star); const own = m ? recordOf(m) : undefined; if (v) { this.star.act = 'mix'; if (own) void snd.club.fetch(own); snd.club.hold(true); } else snd.club.hold(false, snd.club.build > 0.95 ? own : undefined); }, scratch: (s) => { this.star.scratch = s; if (s === null) this.night?.scratch?.(); }, crate: (s) => this.crate(s), mix: () => { this.star.tap(); this.got('mix'); } });
    const root = this.desk.root; root.classList.add('away'); this.viewB = button('dj-o', pic('x-dj-view'), 'Look from the other side', () => this.turn()); this.wandB = button('dj-o', pic('x-dj-wand'), 'Play by itself', () => this.auto(!snd.auto)); this.wandB.setAttribute('aria-pressed', 'false'); const l = el('', '', 'span'); l.append(button('dj-o', pic('x-dj-x'), 'Leave the stage', () => this.leave())); this.tools.append(this.wandB, this.viewB); this.bar.append(l, this.tools); root.classList.toggle('first', !store.get().sets); root.append(this.bar); this.viewB.hidden = this.wandB.hidden = true;
    w.hidePins(true); w.grab = { down: () => true, drag: (_q, dx) => { this.swing = Math.max(-46, Math.min(46, this.swing - dx * 0.22)); }, up: () => {}, tap: () => { if (this.stage === 'walk') this.arrive(); else if (this.stage === 'play') { this.star.do(this.star.act === 'jump' ? 'up' : 'jump', 2); this.floor.jump(2); } return true; } };
    p.each((dt) => this.step(dt)); p.leave(() => this.end(false, true)); this.offs.push(snd.onDrop(() => this.dropped())); snd.hands(false); this.auto(true); this.climb();
  }
  private get on(): boolean { return this.stage !== 'over'; }

  // ---------- coming up ----------
  private climb(): void {
    const { me } = this.w; this.floor.clap(6); this.snd.club.cheer(0.5); sfx.applause(); me.stand(); me.put([-4.95, -1.5], 90); this.w.focus = { at: new THREE.Vector3(-1.4, 1.9, -1.5), tall: 5.4, yaw: -14, pitch: 9, ease: 3, clear: 7 }; me.go(this.p.grid, [-2.75, -1.7], () => { me.act('wave', 1.3); this.g.later(1.25, () => { if (this.stage === 'walk') me.go(this.p.grid, [-0.9, -2.15], () => this.arrive()); }); }); this.g.later(7, () => this.arrive());
  }
  private arrive(): void {
    if (this.stage !== 'walk') return; this.stage = 'dress'; const { me } = this.w; me.sit([this.at.x, this.at.y, this.at.z], 0, 'idle'); me.doll.seated = false; me.doll.tune = this.star.tune; this.star.do('rest', 999); this.wear.put(); const s = store.get(); const f = s.free ? 99 : s.sets; const nights = NIGHTS.filter((n) => f >= n.need); this.sheet = dressUp(this.wear, nights.length ? [{ id: '', pic: 'cb-club', name: 'Club night' }, ...nights] : [], (id) => this.start(id)); this.desk.root.append(this.sheet);
  }
  private start(night: string): void {
    this.sheet?.remove(); this.sheet = null; this.stage = 'play'; sfx.sparkle(); this.desk.root.classList.remove('away'); this.viewB.hidden = this.wandB.hidden = false; this.auto(false); this.star.do('wave', 1.8); this.floor.hands(3); this.snd.club.cheer(0.55); this.snd.club.through('open'); const n = NIGHTS.find((q) => q.id === night); this.night = n ? n.make(this) : null;
    // A second record waits on the other deck, so the slider has somewhere to go.
    const c = this.snd.club; const o = c.front ? 0 : 1; if (!c.decks[o].track) void c.load(o, this.snd.next()); this.g.later(6, () => { if (this.stage === 'play' && !this.snd.auto) this.desk.hint(true); }); this.g.later(22, () => this.desk.hint(false));
  }

  // ---------- playing ----------
  /** She took something in her own hands: the helper steps back. */
  private mine(): void { this.desk.hint(false); if (this.stage === 'play' && this.snd.auto) this.auto(false); this.star.tap(); }
  auto(v: boolean): void { this.snd.hands(v); this.wandB.setAttribute('aria-pressed', String(v)); if (v && this.snd.auto) this.snd.auto.onMove = (m, hit) => { if (this.stage !== 'play') return; this.hero.tap(); if (hit) { this.desk.flash(hit); this.got(hit); this.hero.do('point', 1.8); } if (m === 'fade') { this.fx('beams'); this.fx('screen'); } if (m === 'off' && Math.random() < 0.5) this.floor.clap(5); if (m === 'clean' && Math.random() < 0.5) this.floor.wave(); }; }
  fx(k: Fx): void {
    const L = this.look; const F = this.floor; if (k === 'beams') { L.beams = (L.beams + 1) % 6; F.beams(L.beams); } if (k === 'screen') { L.screen = (L.screen + 1) % 6; F.screen(L.screen); } if (k === 'phone') { L.phone = !L.phone; F.lights(L.phone); this.desk.lit('phone', L.phone); } if (k === 'smoke') { const n = performance.now(); if (n - this.smoked > 900) { this.smoked = n; F.smoke(); sfx.steam(); } } if (k === 'party') { F.confetti(); sfx.sparkle(); } if (k === 'hands') { F.hands(6); this.star.do('up', 3); }
    if (k !== 'hands') { this.star.tap(); sfx.tap(); } this.got(k);
  }
  /** The great moment. The room jumps by itself. */
  private dropped(): void { if (!this.on) return; this.floor.confetti(); if (this.stage !== 'play') return; this.star.do('jump', 7); this.snd.club.cheer(0.5); this.desk.flash('drop'); this.night?.drop?.(); this.got('drop'); this.g.later(2.5, () => { if (this.stage === 'play') this.unfold(); }); try { if (!calm()) navigator.vibrate?.(40); } catch { /* fine */ } }
  private crate(side: 0 | 1): void {
    if (this.sheet) return; sfx.pick(); this.sheet = crateSheet(this.w, this.snd, side, (t: Track | null) => { this.sheet?.remove(); this.sheet = null; if (!t) return; if (t.id === 'meow') this.secret('dj-meow'); this.mine(); void this.snd.club.load(side, t); sfx.pop(); this.got('crate'); if (this.snd.club.front !== side) this.desk.hint(true); }); this.desk.root.append(this.sheet);
  }
  /** A soft curtain in between: the camera never rushes through the crowd. */
  private turn(): void { sfx.whoosh(); void this.w.blink(() => { if (this.stage !== 'play') return; this.view = this.view === 'desk' ? 'star' : 'desk'; this.swing = 0; this.desk.root.classList.toggle('star', this.view === 'star'); this.aim(); if (this.view === 'star') this.star.do('point', 2.4); }); }

  secret(id: string): void { this.g.fx.secret(id, [this.at.x, 3.1, 0]); }
  /** On her very first evening the desk begins small: records, the big button and the pads. The rest slides in when she has the feeling for it. */
  private unfold(): void { const r = this.desk.root; if (!r.classList.contains('first')) return; r.classList.remove('first'); r.classList.add('fresh'); sfx.sparkle(); const b = this.desk.box.querySelector('.dj-stems button'); if (!b) return; const h = el('dj-hand', pic('x-cl-hand')); b.append(h); this.hand = h; this.g.later(7, () => this.shown()); }
  private shown(): void { this.hand?.remove(); this.hand = null; }

  // ---------- wishes ----------
  private ask(): void { const l = this.desk.root.classList.contains('first') ? WISHES.slice(0, PADS.length) : WISHES; const q = l[Math.floor(Math.random() * l.length)]!; this.wish = { ...q, t: 16 }; const e = el('dj-wish', q.pics.map(pic).join('')); e.setAttribute('role', 'status'); e.setAttribute('aria-label', 'A wish from the crowd'); this.wishEl?.remove(); this.wishEl = e; this.desk.root.append(e); }
  private got(k: string): void { const q = this.wish; if (!q || (q.ok !== k)) return; this.wish = null; this.lastWish = this.t; const e = this.wishEl!; e.innerHTML = pic('heart'); e.classList.add('yes'); sfx.star(); this.floor.wave(); this.snd.club.cheer(0.4); this.g.fx.burst([this.at.x, 3.2, 0.3], { n: 18, up: 2, out: 1.6, size: 0.06, soft: true, cols: ['#ff8fb8', '#ffd45e', '#c79bff'] }); store.earn(2, 0); this.fade(e); }
  private fade(e: HTMLElement): void { setTimeout(() => { e.classList.add('bye'); setTimeout(() => e.remove(), 500); }, 1100); }

  // ---------- the end ----------
  private offer(): void { if (this.endEl) return; const box = el('dj-end'); box.append(button('dj-pill', `${pic('x-dj-more')}<span>Encore</span>`, 'Encore', () => { box.remove(); this.endEl = null; this.more = this.t + LONG; this.floor.hands(8); this.floor.confetti(); this.snd.club.cheer(0.6); this.star.do('up', 4); sfx.star(); }), button('dj-pill go', `${pic('x-dj-bow')}<span>Finish</span>`, 'Finish', () => this.finish())); this.endEl = box; this.desk.root.append(box); }
  private leave(): void { if (this.stage === 'play' && this.t >= LONG) this.finish(); else this.end(false); }
  private finish(): void {
    if (this.stage !== 'play') return; this.stage = 'bow'; this.endEl?.remove(); this.wishEl?.remove(); this.sheet?.remove(); this.sheet = null; this.desk.root.classList.add('away'); this.viewB.hidden = this.wandB.hidden = true; this.bar.hidden = true; this.view = 'star'; this.swing = 0; if (this.look.phone) this.fx('phone'); this.snd.hands(true); this.floor.clap(9); this.floor.confetti(); this.snd.club.cheer(0.7); sfx.applause(); this.night?.end?.();
    // Out from behind the desk, to the edge of the stage.
    void this.w.blink(() => { if (this.on) { this.at.y = 1.1; this.at.z = 0.1; } });
    this.star.do('up', 2.4); this.g.later(2.4, () => { this.star.do('bow', 2.2); }); this.g.later(4.6, () => { this.star.do('wave', 2.4); sfx.applause(); this.floor.confetti(); }); this.g.later(7.2, () => this.end(true));
  }
  private end(won: boolean, gone = false): void {
    if (!this.on) return; this.stage = 'over'; const { w } = this; for (const f of this.offs) f(); this.g.calm(); this.night?.end?.(); this.desk.gone(); this.wear.off(); w.me.doll.tune = null; w.focus = null; w.grab = null; w.hidePins(false); if (this.look.phone) this.floor.lights(false); if (this.booth) { this.booth.spin = [0.556, 0.556]; } if (!gone) { this.snd.club.through('open'); this.snd.hands(true); w.me.stand(); w.me.put([-1.9, -1.9], 60); } if (won) { setPlayed(); w.life.bump('djset'); } this.done();
  }

  private step(dt: number): void {
    if (!this.on) return; const { w, snd, desk, star } = this; this.at.x += (this.shift - this.at.x) * (1 - Math.exp(-dt * 4)); const q = snd.pulse(); const c = snd.club; star.turn = desk.turns[star.scratch ?? 0]; star.step(dt, q, c.fade); desk.step(dt); this.night?.step?.(dt);
    if (this.stage !== 'walk') { const m = w.me; m.sit([this.at.x, this.at.y, this.at.z], 0, 'idle'); m.doll.seated = false; }
    const B = this.booth; if (B) { B.fade = -c.fade; for (const side of [0, 1] as const) { const t = c.decks[side].track; const o = side ? 0 : 1; if (t && this.ids[side] !== t.id + t.cols[0]) { this.ids[side] = t.id + t.cols[0]; B.record(o, discTexture(t, lookOf(t.id))); } B.spin[o] = 0; B.discs[o].rotation.y = -desk.turns[side] * Math.PI * 2; } }
    if (this.stage === 'play') { this.t += dt; if (this.t > 20) this.unfold(); if (this.t > Math.max(LONG, this.more) && !this.endEl) this.offer(); if (this.wish) { if ((this.wish.t -= dt) <= 0) { this.wish = null; this.lastWish = this.t; const e = this.wishEl; e?.classList.add('bye'); setTimeout(() => e?.remove(), 500); } else if (this.wish.ok === '-drums' && !c.decks[c.front].on.drums) this.got('-drums'); } else if (this.t - this.lastWish > 12 && !this.sheet && !c.holding) this.ask(); }
    this.aim();
  }
  /** The desk covers the lower part of the screen: what matters stands in the middle of the rest. */
  private aim(): void {
    if (this.stage === 'walk') return; const [W, H] = [this.w.stage.canvas.clientWidth, this.w.stage.canvas.clientHeight]; const tall = H > W; const s = this.sheet?.classList.contains('dj-dress') ? this.sheet : null; const cut = this.stage === 'bow' ? 0 : s ? (tall ? s.offsetHeight / H : 0) : Math.min(0.66, this.desk.share); const open = Math.max(0.3, 1 - cut); const x = this.at.x;
    let at: [number, number, number]; let high: number; let wide: number; let yaw: number; let pitch: number; if (s) { at = [x, 2.42, -2]; high = 1.35; wide = tall ? 1 : 3; yaw = 12; pitch = 2; } else if (this.stage === 'bow') { at = [x * 0.5, 1.85, 0]; high = 2.3; wide = 2.2; yaw = 10; pitch = 6; } else if (this.view === 'star') { at = [this.pair ? (this.shift ? 0 : 0.42) : x * 0.5, 2.46, -2]; high = 1.72; wide = this.pair ? 2.05 : 1.05; yaw = 12; pitch = 19; } else { at = [this.shift ? 0 : x * 0.6, 2.2, -0.35]; high = 2.9; wide = 2.75; yaw = tall ? 164 : 158; pitch = 29; }
    yaw += this.swing; const v = Math.max(high, wide / (W / (H * open))) / open; const a = pitch * Math.PI / 180; const b = yaw * Math.PI / 180; const d = v * cut / 2; const side = s && !tall ? v * W / H * 0.2 : 0; const F = (this.w.focus ??= { at: new THREE.Vector3(), tall: v }); F.at.set(at[0] + Math.sin(b) * Math.sin(a) * d + Math.cos(b) * side, at[1] - Math.cos(a) * d, at[2] + Math.cos(b) * Math.sin(a) * d - Math.sin(b) * side); Object.assign(F, { tall: v, wide: 0, yaw, pitch, ease: 3.4, clear: this.view === 'star' || s || this.stage === 'bow' ? 4.4 : 3.2, far: 70 });
  }
}
