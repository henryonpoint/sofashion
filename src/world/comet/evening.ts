import * as THREE from 'three';
import { music } from '../../audio/music';
import { sfx, tone } from '../../audio/sfx';
import { starsOf } from '../../game/restaurant';
import type { Part, Spot2 } from '../../game/types';
import { store } from '../../store';
import { art } from '../../ui/art';
import { cutout } from '../../view/cutout';
import { near } from '../bits';
import type { Person } from '../person';
import { newStar } from '../served';
import { DOME, type Crowd } from './crowd';
import { bow, type Dinner } from './dinner';
import { GOLD, VELVET } from './furnish';
import { Ride } from './ride';
import { BENCH, PIANO, type Hall } from './room';

const V = (x: number, y: number, z: number): THREE.Vector3 => new THREE.Vector3(x, y, z); const { sin, cos, PI, min, max } = Math; const ease = (k: number): number => k * k * (3 - 2 * k);
/** A golden chair on two poles: the team carries her in it. */
const THRONE: Part[] = [{ s: 'box', d: [0.62, 0.1, 0.54], p: [0, 0.36, 0], c: VELVET, r: 0.04, f: 'velvet' }, { s: 'box', d: [0.6, 0.72, 0.09], p: [0, 0.42, -0.27], c: VELVET, r: 0.04, f: 'velvet' }, { s: 'box', d: [0.68, 0.05, 0.6], p: [0, 0.32, 0], c: GOLD, f: 'metal', r: 0.01 }, { s: 'tube', d: [0.028], pts: [[-0.33, 0.34, -0.29], [-0.33, 1.1, -0.3], [-0.2, 1.24, -0.3], [0, 1.3, -0.3], [0.2, 1.24, -0.3], [0.33, 1.1, -0.3], [0.33, 0.34, -0.29]], c: GOLD, n: 16, f: 'metal' }, { s: 'flat', shape: 'star', d: [0.26, 0.26, 0.06], p: [0, 1.42, -0.3], c: '#ffe3a0', g: 'glow', n: 2 }, { s: 'tube', d: [0.024], pts: [[-1.25, 0.34, 0.3], [1.25, 0.34, 0.3]], c: GOLD, n: 2, f: 'metal' }, { s: 'tube', d: [0.024], pts: [[-1.25, 0.34, -0.3], [1.25, 0.34, -0.3]], c: GOLD, n: 2, f: 'metal' }, { s: 'cyl', d: [0.03, 0.32], p: [0.27, 0, 0.22], c: GOLD, n: 8, mir: 'xz', f: 'metal' }];
/** The smallest dinner in the world. */
const PEA: Part[] = [{ s: 'cyl', d: [0.12, 0.012], c: '#fffaf4', n: 28 }, { s: 'torus', d: [0.118, 0.004], p: [0, 0.013, 0], e: [90, 0, 0], c: GOLD, n: 28, f: 'metal' }, { s: 'ball', d: [0.016, 0.016, 0.016], p: [0, 0.028, 0], c: '#7fc957', n: 14, f: 'gloss' }, { s: 'ball', d: [0.012, 0.003, 0.006], p: [0.014, 0.043, 0], e: [0, 20, 18], c: '#4f9f3f', n: 8 }];
/** Eight keys that always sound well together, and a small waltz about a star. */
const KEYS = [60, 62, 64, 67, 69, 72, 74, 76]; const HUES = ['#ff8fa8', '#ffb07a', '#ffe08a', '#a8e0a0', '#8fd8e8', '#9fb4ff', '#c9a4ff', '#ff9fd8']; const NOTES = ['C', 'D', 'E', 'G', 'A', 'High C', 'High D', 'High E'];
const SONG: [number, number][] = [[2, 2], [3, 1], [5, 2], [4, 1], [3, 2], [2, 1], [1, 3], [2, 2], [3, 1], [6, 2], [5, 1], [7, 3], [5, 3], [4, 2], [5, 1], [3, 2], [2, 1], [1, 2], [2, 1], [0, 4]];

/** Everything between the dinners: hello and goodbye, the piano, the wall of stars, small wonders and the great party. */
export class Evening {
  /** What each thing in the room does. */ readonly taps: Record<'out' | 'kitchen' | 'stars' | 'guide' | 'piano' | 'pea' | 'wish' | 'pond', () => void>; private n = 0; private coat = false;
  constructor(readonly hall: Hall, readonly crowd: Crowd, readonly dinner: Dinner) {
    const { p, w, g } = hall; this.wall(this.stars); const from = (d: string): boolean => { const a = p.def.arrive[d]!.at; return Math.hypot(w.me.x - a[0], w.me.z - a[1]) < 0.3; }; const boat = from('boat'); const chef = from('kitchen'); const star = newStar(); if (star) this.wall(star.stars - 1);
    this.dome = g.make(DOME); this.dome.position.copy(PLACE); this.dome.scale.setScalar(1.05); g.make(PEA).position.copy(PLACE);
    if (boat) new Ride(hall, false, () => { w.me.put([-8.9, -1.1], 70); for (const [i, m] of w.life.meeting.mates.entries()) m.n.p.put(near(p.grid, [-9.5 - i * 0.2, -1.9 + i * 1.5]), 60); void this.hello(); });
    p.each(() => { if (w.busy || this.begun) return; this.begun = true; if (star) g.later(1.6, () => { void this.party(star.stars); }); else if (chef && store.get().chef > 0) g.later(1.4, () => this.clap()); else if (!boat && !chef) g.later(0.7, () => { void this.hello(); }); });
    this.taps = { out: () => { this.stop(); void w.blink(() => { new Ride(hall, true, () => { void w.go('park.comet'); }); }); },
      kitchen: () => { sfx.whoosh(); const [l, r] = ['swingl', 'swingr'].map((k) => p.built.props.get(k)!); void this.over(0.45, (k) => { l!.rotation.y = ease(k) * 1.2; r!.rotation.y = -ease(k) * 1.2; }).then(() => { void w.go('chefkitchen').catch(() => { l!.rotation.y = r!.rotation.y = 0; }); }); },
      stars: () => { void this.mine(); }, guide: () => { void this.guide(); }, piano: () => { void this.play(); }, pea: () => { void this.pea(); }, wish: () => this.wish(),
      pond: () => { sfx.sparkle(); w.me.act('wave', 1.4); [0, 4, 7, 11, 14, 19].forEach((s, i) => tone(392 * 2 ** (s / 12), 392 * 2 ** (s / 12), 1.4, 0.035, 'sine', i * 0.13)); void this.over(3, (k) => hall.stars.shine(8 - k * 22)).then(() => hall.stars.shine(-99)); g.fx.burst([0, 0.15, -1.6], { n: 40, cols: ['#ffe9a8', '#ffffff', '#ffb7c9'], up: 2.6, out: 0.9, fall: 1.4, size: 0.06, secs: 1.8 }); g.later(0.8, () => w.life.speak(w.me, ['wow', 'cm-comet'], 2)); } };
    p.leave(() => { this.n++; document.querySelectorAll('.cm-cover,.cm-keys').forEach((e) => e.remove()); if (this.coat) void w.dress().catch(() => { /* as she is */ }); });
  }
  private begun = false; private dome: THREE.Group;
  private get stars(): number { const s = store.get(); return starsOf(s.chef, s.free); }
  private wall(n: number): void { for (let i = 0; i < 3; i++) { const p = this.hall.p.built.props; const o = p.get(`star${i}`); const d = p.get(`dim${i}`); if (o) o.visible = [1, 0, 2].indexOf(i) < n; if (d) d.visible = !o?.visible; } }
  private wait(s: number): Promise<void> { const n = this.n; return new Promise((r) => this.hall.g.later(s, () => { if (n === this.n) r(); })); }
  private over(secs: number, f: (k: number) => void): Promise<void> { const n = this.n; return new Promise((r) => { let t = 0; const { beats } = this.hall; const step = (dt: number): void => { if (n !== this.n) { beats.delete(step); return; } t += dt; const k = min(1, t / secs); f(k); if (k === 1) { beats.delete(step); r(); } }; beats.add(step); }); }
  private tidy: (() => void) | null = null;
  /** The tray and the picture are for this now; the X puts everything back. */
  private begin(at: THREE.Vector3, tall: number, wide: number, pitch: number, tidy: () => void = () => {}, clear = 9): void {
    const { w, g } = this.hall; const c = w.stage.canvas; const flat = c.clientWidth > c.clientHeight; const a = c.clientWidth / c.clientHeight; const tray = flat ? min(0.36, 320 / c.clientWidth) : 0; const span = max(tall, wide / (a * (1 - tray))); const to = at.clone(); to.x += span * a * tray / 2; if (!flat) to.y -= span * 0.1; g.begin({ at: to, tall: span, pitch, ease: 3.4, clear }); this.dinner.quit = () => this.stop(); this.dinner.deck.on(); w.grab = { down: () => true, drag: () => {}, up: () => {}, tap: () => true }; this.tidy = tidy;
  }
  stop(): void { this.n++; const { g } = this.hall; document.querySelectorAll('.cm-cover,.cm-keys').forEach((e) => e.remove()); const t = this.tidy; this.tidy = null; if (this.dinner.quit) { this.dinner.quit = null; this.dinner.deck.off(); g.end(); } t?.(); }

  /** A bow, a warm word, and her coat gets a hanger. */
  async hello(): Promise<void> {
    const { w } = this.hall; const { host } = this.crowd; const { me } = w; if (!host || this.dinner.on) return; host.face(me.x, me.z); bow(this.hall, host); this.crowd.hall.w.life.speak(host, ['hello', 'cm-comet', 'heart'], 2.4); [0, 7, 12].forEach((s, i) => tone(523 * 2 ** (s / 12), 523 * 2 ** (s / 12), 0.8, 0.04, 'sine', i * 0.1));
    const o = store.me.outfit; if (!o.coat || this.coat) return; await this.wait(1.3); const { coat: _, ...rest } = o; void _; this.coat = true; await me.doll.dress(store.me.look, rest).catch(() => { /* she keeps it on */ }); sfx.shuffle(); this.crowd.sparkle(me.x, 1.1, me.z, 10); if (!me.walking) me.act('wave', 1.2);
  }
  /** The head chef comes through the doors: everybody claps. */
  private clap(): void { const { w } = this.hall; sfx.applause(); this.crowd.cheer(3.4); w.me.act('wave', 2.2); w.life.speak(w.me, ['cm-chef', 'heart'], 2.2); const { host } = this.crowd; if (host) this.hall.g.later(1.2, () => w.life.speak(host, ['star', 'yum', 'heart'], 2)); }

  private async mine(): Promise<void> {
    const { w } = this.hall; const n = this.stars; this.begin(V(-8.75, 2.2, -3.4), 3.5, 3.5, 3); this.dinner.deck.hint('star', n ? ['One star', 'Two stars', 'Three stars'][n - 1]! : 'Your first star waits'); for (let i = 0; i < n; i++) { await this.wait(0.4); this.ping([1, 0, 2][i]!, i); } if (!n) { await this.wait(0.6); w.life.speak(w.me, ['cm-chef', 'star', 'question'], 2.4); } await this.wait(0.4); await this.dinner.deck.ok('Lovely', 'heart'); this.stop();
  }
  private ping(i: number, k: number): void { const o = this.hall.p.built.props.get(`star${i}`); const at = V(-8.75 + (i - 1) * 0.98, i === 1 ? 2.42 : 2.1, -3.4); if (o) this.hall.g.fx.jump(o, 0.12); this.crowd.sparkle(at.x, at.y, at.z, 22); tone(784 * 2 ** (k * 4 / 12), 784 * 2 ** (k * 4 / 12), 1.2, 0.08, 'sine'); }
  /** The cover of the little golden book: a portrait of her, the comet and her stars. */
  private cover(n: number): void {
    const { w } = this.hall; const c = cutout(w.stage, w.me.doll, { pose: 'cheer', turn: 8, w: 300, h: 330, tall: 1.12, mid: 1.24 }); const e = document.createElement('div'); e.className = 'cm-cover'; e.innerHTML = `<h3>The Star Guide</h3><i class="cm-ring">${art['cm-comet'] ?? ''}</i><p>${[1, 2, 3].map((i) => `<i class="${i <= n ? 'on' : ''}">${art.star ?? ''}</i>`).join('')}</p><b>Comet</b>`; e.querySelector('h3')!.after(c); c.setAttribute('aria-hidden', 'true'); w.pins.root.parentElement!.append(e);
  }
  private async guide(): Promise<void> { const { w } = this.hall; const { me } = w; this.begin(V(-10.3, 1.2, -2.5), 2.6, 2.2, 8, () => me.act('idle', 0.1)); this.dinner.deck.hint('cm-guide', 'Star Guide'); sfx.shuffle(); this.crowd.sparkle(-10.45, 1.2, -2.6, 20); await this.wait(0.5); this.cover(this.stars); await this.dinner.deck.ok('Lovely', 'heart'); this.stop(); }

  // ---------- the grand piano ----------
  private async play(): Promise<void> {
    const { w, g, p } = this.hall; const { me } = w; const { pianist } = this.crowd; const band = music.band(); band?.hush.add('piano');
    const strike = (k: number, v = 0.5): void => { const b = music.band(); b?.hush.add('piano'); const n = KEYS[k]!; if (b) { b.strike('piano', n, b.c.currentTime + 0.01, v); if (k % 2 === 0) b.strike('piano', n - 12, b.c.currentTime + 0.012, v * 0.5); } const a = PIANO.ry * PI / 180; const x = PIANO.x + sin(a) * 0.55 + cos(a) * (k - 3.5) * 0.11; const z = PIANO.z + cos(a) * 0.55 - sin(a) * (k - 3.5) * 0.11; g.fx.burst([x, 1.05, z], { n: 7, cols: [HUES[k]!, '#ffffff'], up: 1.5, out: 0.35, fall: 0.2, size: 0.07, secs: 1.3 }); };
    const c0 = w.stage.canvas; this.begin(V(PIANO.x - 0.05, c0.clientWidth > c0.clientHeight ? 0.62 : 1.05, PIANO.z + 0.3), 3.3, 3.3, 24, () => { music.band()?.hush.delete('piano'); me.put(near(p.grid, [-2.9, -2.6]), 30); if (pianist) pianist.sit(BENCH.p, BENCH.ry, 'work'); });
    await w.blink(() => { if (pianist) { pianist.put(near(p.grid, [-2.7, -3.1]), -60); pianist.act('cheer', 1.6); } me.sit(BENCH.p, BENCH.ry, 'work'); }); const n = this.n; this.dinner.deck.hint('cm-piano', 'Play'); let song = 0; let played = 0;
    const press = (i: number): void => { if (n !== this.n) return; const mine = ++song; if (i < 8) { hit(i, 0.5); if (++played % 12 === 0) this.bravo(); return; } let t = 0.1; SONG.forEach(([k, len], q) => { g.later(t, () => { if (mine !== song || n !== this.n) return; hit(k, 0.55); if (q === SONG.length - 1) g.later(1.4, () => { if (n === this.n && mine === song) this.bravo(); }); }); t += len * 0.24; }); };
    // A small keyboard under her fingers, and one key that plays a waltz.
    const board = document.createElement('div'); board.className = 'cm-keys'; const keys = NOTES.map((name, i) => { const b = document.createElement('button'); b.setAttribute('aria-label', name); b.style.setProperty('--hue', HUES[i]!); b.onpointerdown = () => press(i); b.onclick = (e) => { if (e.detail === 0) press(i); }; return b; }); const hit = (k: number, v: number): void => { strike(k, v); const b = keys[k]!; b.classList.add('on'); setTimeout(() => b.classList.remove('on'), 180); };
    const tune = document.createElement('button'); tune.className = 'tune'; tune.innerHTML = `${art.music ?? ''}<em>Tune</em>`; tune.onclick = () => press(8); board.append(tune, ...keys); w.pins.root.parentElement!.append(board);
  }
  private bravo(): void { const { w } = this.hall; sfx.applause(); this.crowd.cheer(2.4); w.life.speak(w.me, ['music', 'heart'], 1.8); const { pianist } = this.crowd; if (pianist) { pianist.act('cheer', 2); w.life.speak(pianist, ['wow', 'music'], 1.8); } }

  // ---------- two small secrets ----------
  /** The grandest dome of all, and under it one pea. */
  private async pea(): Promise<void> {
    const { w, g } = this.hall; const { me } = w; const { dome } = this; const back = (): void => { dome.position.copy(PLACE); dome.rotation.z = 0; }; this.begin(V(12.86, 1.12, -0.4), 1.05, 0.95, 26, back); [0, 0.14, 0.26, 0.36, 0.44, 0.5].forEach((s) => tone(180, 170, 0.09, 0.07, 'triangle', s)); await this.over(0.7, (k) => { dome.rotation.z = sin(k * 40) * 0.02; }); sfx.sparkle();
    await this.over(1, (k) => { dome.position.set(PLACE.x - 0.05, PLACE.y + ease(k) * 0.42, PLACE.z - ease(k) * 0.12); dome.rotation.z = ease(k) * 0.3; }); g.fx.burst([PLACE.x, PLACE.y + 0.08, PLACE.z], { n: 26, cols: ['#ffffff', '#fff0c0'], up: 0.7, out: 0.3, fall: 0, size: 0.05, secs: 1.4 }); w.life.speak(me, ['laugh', 'heart'], 2.2); sfx.giggle(); me.act('laugh', 2); g.fx.secret('comet-pea', V(PLACE.x, PLACE.y + 0.1, PLACE.z)); await this.wait(2.4); await this.over(0.7, (k) => { const q = 1 - ease(k); dome.position.set(PLACE.x - 0.05 * q, PLACE.y + q * 0.42, PLACE.z - q * 0.12); dome.rotation.z = q * 0.3; }); sfx.drop(); this.stop();
  }
  private flying = false;
  /** A real comet over the city. Whoever sees it may wish for something. */
  private wish(): void {
    if (this.flying) return; this.flying = true; const { w, g, hall } = { ...this.hall, hall: this.hall }; const { me } = w; const o = g.make([{ s: 'flat', shape: 'star', d: [1.5, 1.5, 0.2], c: '#fffbe6', g: 'glow', n: 1 }, ...[0, 1, 2].map((i): Part => ({ s: 'tube', d: [0.2 - i * 0.05, 0.004], pts: [[0.3, 0.05, 0], [2.4 + i * 1.6, 0.6 + i * 0.36, 0], [4.8 + i * 2.6, 1.3 + i * 0.7, 0]], c: ['#fff0b8', '#ffd08a', '#ff9fc0'][i]!, g: 'glow', n: 4 }))]); w.focus = { at: V(2.2, 3.3, -4), tall: 6, wide: 4.4, pitch: 2, ease: 2.6, far: 90 }; w.hidePins(true); sfx.star();
    void this.over(3.4, (k) => { o.position.set(15 - k * 27, 8.9 - k * 4.4, -32.5); hall.stars.shine(12 - k * 26); if (Math.floor(k * 34) !== Math.floor((k - 0.004) * 34)) g.fx.burst([15 - k * 27, 8.9 - k * 4.4, -32], { n: 2, cols: ['#ffe9a8', '#ffb7d0'], up: 0.2, out: 0.8, fall: 0.6, size: 0.26, secs: 1.3 }); }).then(() => { hall.stars.shine(-99); g.drop(o); this.flying = false; if (!this.dinner.on && !this.dinner.quit) { w.focus = null; w.hidePins(false); } g.fx.secret('comet-wish', V(me.x, 1.9, me.z)); }); g.later(0.8, () => { w.life.speak(me, ['star', 'heart', 'wow'], 2.4); me.act('cheer', 1.8); });
  }

  // ---------- a new star ----------
  /** The team carries her in, the stars come down like snow, and one more star lights up on the wall. */
  private async party(n: number): Promise<void> {
    const { hall, crowd } = this; const { w, g, p } = hall; const { me } = w; const team = crowd.waiters.slice(0, 2); const chair = g.make(THRONE); const seat: [number, number, number] = [12, 1.1, -1.6]; for (const q of team) { crowd.mine.add(q); q.doll.give(null); } crowd.still = true;
    const put = (x: number, z: number, y: number, t: number): void => { chair.position.set(x, y, z); chair.rotation.z = sin(t * 5) * 0.012; seat[0] = x; seat[1] = y + 0.47; seat[2] = z + 0.05; };
    this.begin(V(11.4, 1.5, -1), 4.2, 3.4, 8, () => { hall.stars.fall(0); hall.stars.shine(-99); crowd.still = false; g.drop(chair); const at = near(p.grid, [me.x, max(me.z, 0.6)]); me.put(at, 0); for (const q of team) { crowd.mine.delete(q); q.put(near(p.grid, [q.x, q.z]), 0); } this.wall(this.stars); });
    const walk = (l: Person[], on: boolean): void => l.forEach((q) => { q.doll.pose = on ? 'walk' : 'idle'; }); await w.blink(() => { me.sit(seat, 0); put(11.6, 0.9, 0.52, 0); team.forEach((q, i) => q.put([11.6 + (i ? 1.05 : -1.05), 0.9] as Spot2, -90)); }); this.dinner.deck.hint('star', 'A new star'); sfx.applause(); crowd.cheer(7); me.doll.pose = 'cheer'; let t = 0; const c = w.stage.canvas; const a = c.clientWidth / c.clientHeight;
    // Along the front of the room, where everybody sees her.
    walk(team, true); await this.over(5.2, (k) => { t += 0.016; const x = 11.6 - ease(k) * 11.6; put(x, 0.9, 0.52 + Math.abs(sin(k * 26)) * 0.025, k * 5); team.forEach((q, i) => { q.x = x + (i ? 1.05 : -1.05); q.z = 0.9; q.doll.pose = k < 1 ? 'walk' : 'idle'; }); if (w.focus) { w.focus.at.set(x + (k - 1) * 0.4, 1.7, 0); w.focus.tall = max(4.2, 3.2 / a); } if (Math.floor(k * 9) !== Math.floor((k - 0.004) * 9)) { crowd.sparkle(x, 2.3, 0.9, 16); } }); walk(team, false); team.forEach((q) => { q.faceAngle(0); q.act('cheer', 3); });
    if (w.focus) { w.focus.at.set(0, 2.9, -0.8); w.focus.tall = max(6.6, 4.6 / a); w.focus.pitch = 6; } sfx.star(); [0, 4, 7, 12, 16, 19, 24].forEach((s, i) => tone(523 * 2 ** (s / 12), 523 * 2 ** (s / 12), 1.6, 0.05, 'sine', i * 0.12)); crowd.cheer(4); me.doll.pose = 'cheer'; await this.over(3.4, (k) => { hall.stars.fall(k); if (Math.floor(k * 16) !== Math.floor((k - 0.006) * 16)) g.fx.burst([(Math.random() - 0.5) * 7, 3.6, -1 + Math.random() * 1.6], { n: 9, cols: ['#ffe9a8', '#ffffff', '#ffb7c9', '#a8d8ff'], up: 0.4, out: 1.2, fall: 1.4, size: 0.09, secs: 2.2 }); });
    // The wall: one more of them is hers.
    if (w.focus) { w.focus.at.set(-8.75, 2.2, -3.4); w.focus.tall = max(3.6, 3.5 / a); w.focus.pitch = 3; } void this.over(1.4, (k) => hall.stars.fall(1 - ease(k))); await this.wait(1.2); this.wall(n); this.ping([1, 0, 2][n - 1]!, n - 1); sfx.applause(); await this.wait(1.6);
    if (w.focus) { w.focus.at.set(0, 1.7, 0); w.focus.tall = max(4.2, 3.2 / a); } this.dinner.deck.hint('cm-guide', 'On the cover'); this.cover(n); sfx.camera(); await this.dinner.deck.ok('Thank you', 'heart'); w.life.bump('restaurantstar'); this.stop(); w.life.speak(me, ['star', 'heart', 'crown'], 2.4); sfx.applause();
  }
}
/** Where the big dome with the secret stands. */
const PLACE = V(12.95, 0.935, -0.4);
