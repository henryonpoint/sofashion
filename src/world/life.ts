import * as THREE from 'three';
import { sfx } from '../audio/sfx';
import { art } from '../ui/art';
import { store } from '../store';
import { myCar } from '../game/cars';
import { bitesize, CHATS, VIBE, colours, dateOf, dressFor, hash, hearts, line, lookOf, met, town, type Who, WISH_COINS, WISHES, wishesFor, type Now } from '../game/friends';
import { giftOf, matching } from '../game/calls';
import { kit } from '../game/guys';
import type { Outfit } from '../game/outfit';
import type { Beat, Spot2, Whereabouts } from '../game/types';
import type { Look } from '../game/look';
import type { Pose } from '../view/doll';
import { bit, drop, near, reach } from './bits';
import { detail } from './lod';
import { Errands } from './errands';
import { LifeUi } from './life-ui';
import { Meet } from './meet';
import { Neighbour, neighbour } from './neighbours';
import { Person } from './person';
import { Secrets } from './secrets';
import { Welcome } from './welcome';
import type { Place, World } from './world';

const OUT_LOUD = 7; // metres
const seg = new THREE.Vector3(); const seg2 = new THREE.Vector3();
const wait = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));

/** Everything alive in a place: neighbours, chats, favours, wishes, secrets. The world owns one and calls enter, hit and mood. */
export class Life {
  readonly ui = new LifeUi(); here: Neighbour[] = []; place!: Place;
  readonly errands = new Errands(this); readonly secrets = new Secrets(this); readonly meeting = new Meet(this); private welcome = new Welcome(this);
  /** Seconds left in which a shy dancer counts as caught. */
  caught = 0;
  private poll = 0; private mumble = 0; private chatting = false; private skip: (() => void) | null = null; private time = ''; private lastPose = ''; private n = 0;
  constructor(readonly w: World) {
    addEventListener('keydown', (e) => { if (this.skip && !this.ui.get().choices && (e.code === 'Enter' || e.code === 'Space') && !(e.target instanceof HTMLButtonElement)) { e.preventDefault(); this.skip(); } });
  }

  /* ---------- Coming and going ---------- */
  async enter(p: Place): Promise<void> {
    this.place = p; this.here = []; this.worn.clear(); this.chatting = false; this.caught = 0; const s = store.get(); this.time = s.time; this.ui.set({ talk: null, choices: null, offer: null, moods: null, photo: null, map: false });
    p.leave(() => { this.n++; this.skip?.(); for (const n of this.here) n.leave(); this.here = []; this.meeting.leave(); this.errands.leave(); this.secrets.leave(); this.welcome.leave(); this.ui.set({ talk: null, choices: null, offer: null, moods: null, photo: null }); });
    p.each((dt, t) => this.tick(dt, t));
    // Somewhere to sit in the park, if the park itself has none.
    if (p.def.id === 'park' && !p.def.taps.some((t) => t.act === 'sit')) { const [x, z] = near(p.grid, [-1.6, -0.6]); const o = bit('bench'); o.position.set(x, 0, z); this.w.scene.add(o); p.leave(() => drop(o)); p.grid.block(x, z, 1.5, 0.45); p.tap({ id: 'bench', label: 'Sit', icon: 'seat', at: [x, 0, z], box: [1.5, 0.9, 0.5], act: 'sit', seat: { p: [x - 0.35, 0.48, z + 0.04] } }); }
    this.today(); if (!s.today.n[`place:${p.def.id}`]) { this.bump(`place:${p.def.id}`); this.bump('places'); }
    this.secrets.enter(p); this.errands.enter(p); this.welcome.enter(p); this.meeting.enter(p);
    await Promise.race([this.gather(), wait(900)]);
  }
  /** Who should be in this place now, from the shared list and the place's own file. */
  private due(): Whereabouts[] {
    const s = store.get(); const id = this.place.def.id; const all = town(s); const most = 5 - this.meeting.with.length; const l = [...all.values()].filter((x) => x.place === id && !this.meeting.away(x.who)).slice(0, most);
    for (const q of this.place.def.people ?? []) if (l.length < most && !this.meeting.away(q.who) && !l.some((x) => x.who === q.who) && (!q.time || q.time.includes(s.time)) && (!q.season || q.season.includes(s.season))) l.push({ ...q, place: id });
    return l;
  }
  private async gather(): Promise<void> {
    const p = this.place; const n = this.n; const due = this.due(); const s = store.get();
    for (const x of [...this.here]) if (!due.some((d) => d.who === x.id) && !x.held && !x.led) this.drop(x);
    await Promise.all(due.filter((d) => !this.here.some((x) => x.id === d.who)).map(async (d) => { try { await this.spawn(d, p, n, s.season); } catch (e) { console.error(e); } }));
  }
  private async spawn(d: Whereabouts, p: Place, n: number, season = store.get().season): Promise<Neighbour | null> {
    const def = await neighbour(d.who); const body = d.body ? p.people.find((x) => x.id === d.body) : undefined;
    if (body) { if (this.w.place !== p || n !== this.n || this.here.some((x) => x.id === d.who)) return null; const x = new Neighbour(def, body, d, this, true); this.here.push(x); this.errands.mark(x); await body.doll.dress(lookOf(def, dateOf()), this.clothes(def, season)); return x; }
    const q = await Person.make(lookOf(def, dateOf()), this.clothes(def, season), def.id);
    if (this.w.place !== p || n !== this.n || this.here.some((x) => x.id === d.who)) { q.doll.dispose(); return null; }
    const x = new Neighbour(def, this.w.add(q), d, this); this.here.push(x); this.errands.mark(x); return x;
  }
  /** Bring someone here who would normally be elsewhere, for a hello. */
  async invite(who: string, at: Spot2): Promise<Neighbour | null> { return this.here.find((x) => x.id === who) ?? this.spawn({ who, place: this.place.def.id, at, roam: 0.6 }, this.place, this.n); }
  drop(x: Neighbour): void { x.leave(); this.errands.unmark(x); this.here.splice(this.here.indexOf(x), 1); if (!x.staff) this.w.remove(x.p); }

  /* ---------- Small helpers ---------- */
  heartsOf(id: string): number { return hearts(store.get().friends[id]); }
  outfitOf(n: Neighbour): Outfit { return this.worn.get(n.id) ?? this.clothes(n.def); }
  /** What someone wears here today: their own clothes, or the same as hers when they agreed on that. */
  private clothes(def: Who, season = store.get().season): Outfit { return store.get().today.n[`match:${def.id}`] ? matching(def.kits ? def.kits.any.map(kit) : null, store.me.outfit) : dressFor(def, season, this.place.def.id); }
  /** What someone wears for a video call: what she has on if she is here, or something for home or for outdoors. */
  wears(def: Who, out: boolean): Outfit { return this.worn.get(def.id) ?? (store.get().today.n[`match:${def.id}`] ? this.clothes(def) : dressFor(def, store.get().season, out ? 'park' : 'home')); }
  /** Dress only their figure for a while; without clothes given they put their own on again. */
  async wear(n: Neighbour, o: ((look: Look, own: Outfit) => Outfit) | null): Promise<void> { const look = lookOf(n.def, dateOf()); const own = this.outfitOf(n); await n.p.doll.dress(look, o ? o(look, own) : own); }
  /** Someone changed what they wear or how they look. */
  async redress(id: string): Promise<void> { const n = this.find(id); if (!n) return; const def = await neighbour(id); await n.p.doll.dress(lookOf(def, dateOf()), this.clothes(def)); }
  private worn = new Map<string, Outfit>();
  /** Two people trade clothes. */
  async swap(a: Neighbour, b: Neighbour): Promise<void> { const [x, y] = [this.outfitOf(a), this.outfitOf(b)]; this.worn.set(a.id, y); this.worn.set(b.id, x); const d = dateOf(); await Promise.all([a.p.doll.dress(lookOf(a.def, d), y), b.p.doll.dress(lookOf(b.def, d), x)]); }
  find(id: string): Neighbour | undefined { return this.here.find((x) => x.id === id); }
  other(n: Neighbour): Neighbour | undefined { return this.here.filter((x) => x !== n && !x.held).sort((a, b) => n.far(a.p.x, a.p.z) - n.far(b.p.x, b.p.z))[0]; }
  critter(x: number, z: number): { x: number; z: number } | null { return this.secrets.pigeon(x, z); }
  /** Not in front of a door or something to tap. */
  clearOf(x: number, z: number): boolean { const d = this.place.def; return !Object.values(d.arrive).some((a) => Math.hypot(a.at[0] - x, a.at[1] - z) < 0.75) && !d.taps.some((t) => { const s = t.stand ?? [t.at[0], t.at[2] + t.box[2] / 2 + 0.4]; return Math.hypot(s[0] - x, s[1] - z) < 0.6; }); }
  /** A bubble; "coffee?" becomes a cup and a question mark. */
  speak(who: Person | THREE.Vector3, pics: string[], secs = 2.4): void { this.w.say(who, bitesize(pics, (k) => !!art[k]), secs); }
  /** A thought on their own. Quiet when there is already enough going on. */
  mutter(n: Neighbour, pics: string[]): void { if (this.w.busy || this.mumble > 0 || n.far(this.w.me.x, this.w.me.z) > OUT_LOUD) return; this.mumble = 1.1; this.errands.hush(n, 2.4); this.speak(n.p, pics, 2.2); }
  /** Little pictures that float up from someone or somewhere. */
  fx(name: string, who: Person | THREE.Vector3, secs = 1.6, near = 8): void {
    if (!art[name]) return; const el = document.createElement('div'); el.className = 'fx'; el.innerHTML = [0, 1, 2, 3].map((i) => `<i style="--x:${(i % 2 ? 1 : -1) * (10 + i * 7)}px;animation-delay:${i * secs / 5}s">${art[name]}</i>`).join('');
    const v = new THREE.Vector3(); this.w.pins.add(el, () => (who instanceof Person ? v.set(who.x + Math.sin(who.ry) * 0.25, name === 'drop' ? 0.9 : 1.55, who.z + Math.cos(who.ry) * 0.25) : who), near, secs + 1.4);
  }

  /* ---------- Today ---------- */
  private today(): void {
    const s = store.get(); const date = dateOf(); if (s.today.date === date && s.today.wishes.length) return;
    const now = { ...this.now(), n: {} }; store.set({ today: { date, wishes: wishesFor(date, (w) => met(w.when, now), !!myCar(store.get())), done: [], n: s.today.date === date ? s.today.n : {} } });
  }
  bump(k: string): number { const t = store.get().today; const n = (t.n[k] ?? 0) + 1; store.set({ today: { ...t, n: { ...t.n, [k]: n } } }); return n; }
  now(): Now {
    const s = store.get(); const { me } = this.w; const d = this.place.def;
    return { place: d.id, kind: d.kind, time: s.time, season: s.season, pose: me.doll.pose, sitting: me.sitting, wear: colours(store.me.outfit), n: s.today.n };
  }
  private wishes(): void {
    this.today(); const { today: t } = store.get(); const now = this.now();
    for (const id of t.wishes) if (!t.done.includes(id)) {
      const w = WISHES.find((x) => x.id === id); if (!w || !met(w.when, now)) continue;
      const done = [...store.get().today.done, id]; const all = done.length >= t.wishes.length; store.set({ today: { ...store.get().today, done } }); store.earn(WISH_COINS, all ? 1 : 0); sfx.sparkle(); this.ui.toast([...w.pics, 'check'], WISH_COINS, all ? 1 : 0, all); this.fx('star', this.w.me);
    }
  }
  /** A secret found, once ever. */
  secret(id: string, pic: string): boolean { if (!store.once(`secret:${id}`)) return false; sfx.star(); store.earn(15); this.ui.toast([pic, 'star'], 15, 0, true); this.fx('star', this.w.me); return true; }
  /** Friend points. Hearts at 3 and 5 come with a present. */
  befriend(n: Neighbour, points: number): void {
    const s = store.get(); const had = this.heartsOf(n.id); const fresh = s.friends[n.id] === undefined; if (fresh) this.met(n.id); store.set({ friends: { ...s.friends, [n.id]: (s.friends[n.id] ?? 0) + points } }); const now = this.heartsOf(n.id); const talk = this.ui.get().talk; if (talk) this.ui.set({ talk: { ...talk, hearts: now, up: now > had } });
    this.present(n.id, now); if (now <= had) return; this.fx('heart', n.p); sfx.sparkle();
    for (const [h, c, st] of [[3, 30, 0], [5, 60, 1]] as const) if (now >= h && store.once(`gift:${n.id}:${h}`)) { store.earn(c, st); this.ui.toast(['gift', 'heart'], c, st, true); }
  }

  /** A new number in her phone. */
  met(id: string): void { setTimeout(() => { sfx.star(); this.ui.show({ who: id }); }, 900); }
  /** At 3 hearts a friend gives her something to wear, once. */
  present(id: string, h: number): void {
    if (h < 3 || store.did(`wear:${id}`)) return; store.once(`wear:${id}`); void neighbour(id).then((d) => { const s = store.get(); const g = giftOf(d, s.owned); if (!g) return; store.set({ owned: [...s.owned, g.id] }); setTimeout(() => { sfx.sparkle(); this.ui.show({ who: id, gift: g }); }, 1500); }).catch(() => { /* not on this device: next time */ });
  }

  /* ---------- What the player does ---------- */
  /** A tap in the world: true if it was on someone or on a pigeon. */
  hit(r: THREE.Ray, before: number): boolean {
    let best: Neighbour | null = null; let q = before;
    for (const n of this.here) { const g = n.p.doll.group.position; const y = n.p.sitting ? -0.35 : 0.15; const d = r.distanceSqToSegment(seg.set(g.x, g.y + y, g.z), seg2.set(g.x, g.y + y + 1.3, g.z)); const far = r.origin.distanceTo(g) - 0.3; if (d < 0.1 && far < q) { q = far; best = n; } }
    if (best) { this.meet(best); return true; }
    if (this.secrets.hit(r, q)) return true;
    // Anyone else here gives a little wave.
    for (const p of this.place.people) { const g = p.doll.group.position; const y = p.sitting ? -0.3 : 0.15; if (r.distanceSqToSegment(seg.set(g.x, g.y + y, g.z), seg2.set(g.x, g.y + y + 1.2, g.z)) < 0.08 && r.origin.distanceTo(g) - 0.3 < q && !this.here.some((n) => n.p === p)) { sfx.tap(); if (!p.sitting && !p.walking) { p.face(this.w.me.x, this.w.me.z); p.act('wave', 1.6); } this.speak(p, [['hand'], ['sun', 'heart'], ['laugh']][hash(p.id + Math.floor(g.x * 3)) % 3]!, 1.6); return true; } }
    return false;
  }
  /** Tapping herself: things to do on the spot. */
  mood(): void { const on = !this.ui.get().moods; sfx.pop(); if (on) this.w.me.face(this.w.me.x, this.w.me.z + 1); this.ui.set({ moods: on ? { want: '' } : null }); this.secrets.poke(); }
  act(pose: Pose): void {
    const { me } = this.w; if (this.w.busy) return; me.stand(); me.faceAngle(0); me.act(pose, pose === 'dance' ? 4 : 2.6); ({ wave: sfx.tap, dance: sfx.shuffle, cheer: sfx.sparkle, laugh: sfx.giggle } as Record<string, () => void>)[pose]?.();
    if (pose === 'dance') this.fx('music', me, 3); if (pose === 'laugh') this.fx('laugh', me, 1.4); if (pose === 'cheer') this.fx('star', me, 1.4); if (pose === 'wave') this.speak(me, ['hand'], 1.6);
  }
  /** People close by join in. */
  private echo(pose: string): void {
    const { me } = this.w; const l = this.here.filter((n) => !n.held && !n.asleep && n.far(me.x, me.z) < (pose === 'dance' ? 3.2 : 4)); let joined = 0;
    l.forEach((n, i) => setTimeout(() => {
      if (!this.here.includes(n)) return; if (pose === 'wave') { n.join('wave', 1.6); this.speak(n.p, ['hand'], 1.6); }
      if (pose === 'dance' && (this.heartsOf(n.id) || n.def.habit.shy)) { n.join('dance', 3.6); this.fx('music', n.p, 2.5); if (!joined++) this.bump('duo'); } else if (pose === 'dance') n.join('laugh', 1.8);
      if (pose === 'cheer') { n.join('cheer', 1.6); } if (pose === 'laugh') n.join('laugh', 1.6);
    }, 350 + i * 220));
  }

  /* ---------- Chats ---------- */
  /** Close to someone, with nothing between there and the camera. */
  private open(n: Neighbour): (x: number, z: number) => boolean { return (x, z) => Math.hypot(x - n.p.x, z - n.p.z) < 3 && !this.place.built.blocks.some((b) => b.z > z && b.z < z + 5 && Math.abs(b.x - x) < 1.05 + Math.max(b.w / 2, this.place.def.kind === 'street' ? 0.75 : 0)); }
  /** Walk up to someone and talk. */
  meet(n: Neighbour): void {
    if (this.w.busy || this.chatting) return; sfx.tap(); this.ui.set({ moods: null }); const { me } = this.w; const g = this.place.grid; for (const x of this.here) if (x !== n && x.held) x.hold(false); n.hold(true); n.p.face(me.x, me.z);
    if (n.staff) {
      // Across the counter: the closest spot on her side of it.
      const from: Spot2 = [me.x, me.z]; const to = near(g, [n.p.x, n.p.z + 0.9], (x, z) => z > n.p.z + 0.5 && Math.hypot(x - n.p.x, z - n.p.z) > 0.8 && reach(g, from, [x, z]));
      // Already behind the counter, after a shift there: chat right where she is.
      me.go(g, reach(g, from, to) ? to : from, () => { me.face(n.p.x, n.p.z); n.p.face(me.x, me.z); void this.talk(n); }); return;
    }
    // Meet somewhere open, so no tree or shelf stands between them and the camera.
    const open = this.open(n); const s = me.x <= n.p.x ? -1 : 1; const both = (x: number, z: number): boolean => g.free(x, z) && [s, -s].some((k) => g.free(x + k * 0.86, z)); const [cx, cz] = n.p.sitting ? [n.p.x, n.p.z] : near(g, [n.p.x, n.p.z], (x, z) => open(x, z) && both(x, z)); const move = !n.p.sitting && open(cx, cz) && Math.hypot(cx - n.p.x, cz - n.p.z) > 0.3; const [px, pz] = move ? [cx, cz] : [n.p.x, n.p.z];
    if (move) { n.p.pace = 1.7; n.p.go(g, [px, pz], () => n.p.face(me.x, me.z)); } let to = near(g, [px + s * 0.86, pz + 0.02]); if (Math.hypot(to[0] - px, to[1] - pz) > 1.2) to = near(g, [px - s * 0.86, pz + 0.02]);
    me.go(g, to, () => { const go = (): void => { me.face(px, pz); n.p.face(me.x, me.z); void this.talk(n); }; if (n.p.walking) n.p.go(g, [px, pz], go); else go(); });
  }
  private async talk(n: Neighbour): Promise<void> {
    const s = store.get(); const t0 = s.today.n[`talk:${n.id}`] ?? 0; const first = t0 === 0;
    const run = this.errands.with(n);
    let beats: Beat[]; let after: (() => void | Promise<void>) | null = null;
    if (run) { beats = run.beats; after = run.after; if (run.instead) { n.hold(false); run.after?.(); return; } } else {
      const offer = this.errands.offers(n.id); if (s.friends[n.id] === undefined) {
        // The first time: hello, what they are like, and trading numbers.
        beats = [`t ${n.def.vibe ? VIBE[n.def.vibe].hello : 'wave'} hello!`, 'm wave hello! heart', `t cheer ${n.def.habit.pic} heart`, { or: [[`m cheer ${n.def.habit.pic} wow`, 't laugh star heart'], ['m wave me! heart', 't cheer you! thumbs']] }, 't phone fr-number question', 'm phone fr-number thumbs'];
      } else if (offer) { beats = offer.ask; after = () => this.errands.offer(offer, n); }
      else { const l = this.heartsOf(n.id) >= 3 ? [...n.def.close, ...n.def.talks] : n.def.talks; beats = l[(hash(s.today.date + n.id) + t0) % l.length]!; }
    }
    const p = this.place; if (!await this.chat(n, beats, async () => {
      if (first) this.bump('met'); if (t0 < CHATS) this.befriend(n, 1); this.bump(`talk:${n.id}`); if (after) await after(); else if (t0 < CHATS) { this.fx('heart', n.p, 1); await this.pause(0.7); }
    })) return; if (this.w.place === p) this.secrets.chatted(n);
  }
  /** Play a chat. `last` runs before the camera lets go. False if she left. */
  async chat(n: Neighbour, beats: Beat[], last?: () => void | Promise<void>): Promise<boolean> {
    const { w } = this; const { me } = w; const p = this.place; this.chatting = true; w.busy = true; n.hold(true); const deep = Math.abs(n.p.z - me.z) > Math.abs(n.p.x - me.x);
    const view = { clear: deep ? 1.7 : 0.7, at: new THREE.Vector3((n.p.x + me.x) / 2, 1.12, (n.p.z + me.z) / 2), tall: 3, wide: 1.95, pitch: deep ? 13 : 9, yaw: deep ? (n.p.x < 0 ? 38 : -38) : 0 }; w.focus = view; w.hidePins(true);
    this.space(n);
    const grab = { down: () => false, drag: () => {}, up: () => {}, tap: () => { if (!this.ui.get().choices) this.skip?.(); return true; } }; w.grab = grab;
    this.ui.set({ talk: { id: n.id, name: n.def.name, hearts: this.heartsOf(n.id), up: false }, moods: null });
    const on = (): boolean => w.place === p; await this.pause(0.55);
    const say = async (b: Beat[]): Promise<void> => {
      for (const x of b) {
        if (!on()) return;
        if (typeof x !== 'string') { const rest = await this.choose(x.or); if (on()) await say(rest); continue; }
        const l = line(x); const who = l.me ? me : n.p; const secs = 1.25 + l.pics.length * 0.38; (l.me ? sfx.pop : sfx.tap)(); if (l.me) { if (l.pose && !me.sitting) me.act(l.pose as Pose, secs); } else n.pose(l.pose || 'idle', secs);
        this.speak(who, l.pics, secs); if (l.pose === 'laugh') sfx.giggle(); if (l.pose === 'dance') this.fx('music', who, 1.2); if (l.pose === 'doze') this.fx('sleep', who, 1.2); await this.pause(secs + 0.12);
      }
    };
    await say(beats); if (on()) await last?.(); this.chatting = false; if (!on()) return false;
    n.asleep = false; w.busy = false; w.focus = null; if (w.grab === grab) w.grab = null; w.hidePins(false); this.ui.set({ talk: null, choices: null }); n.hold(false); return true;
  }
  /** Ask everyone else to step out of the picture. */
  space(n: Neighbour): void { const keep = !!this.ui.get().photo; const { me } = this.w; const x = (n.p.x + me.x) / 2; const z = Math.min(n.p.z, me.z); for (const o of this.here) if (o !== n && !(keep && o.led) && Math.abs(o.p.x - x) < 1.7 && o.p.z > z - 0.5 && o.p.z < z + 6) o.aside(x); }
  private choose(or: string[][]): Promise<string[]> {
    return new Promise((r) => { const done = (l: string[]): void => { this.skip = null; this.ui.set({ choices: null }); r(l); }; this.skip = () => done([]); this.ui.set({ choices: or.map((l) => ({ pics: bitesize(line(l[0]!).pics, (k) => !!art[k]), pick: () => done(l) })) }); });
  }
  /** Wait a moment; a tap or leaving ends it early. */
  pause(secs: number): Promise<void> { return new Promise((r) => { const end = (): void => { clearTimeout(h); if (this.skip === end) this.skip = null; r(); }; const h = setTimeout(end, secs * 1000); this.skip = end; }); }
  /** Wait for a yes or no on the favour card. */
  ask(id: string): Promise<boolean> { return new Promise((r) => { const end = (v: boolean) => (): void => { this.skip = null; this.ui.set({ offer: null }); r(v); }; this.skip = null; this.ui.set({ offer: { id, yes: end(true), no: end(false) } }); }); }

  /* ---------- Photos ---------- */
  camera(who = ''): void {
    if (this.w.busy) return; const { me } = this.w; const g = this.place.grid; const n = this.find(who);
    // Move both out from behind a tree or a lamp first.
    if (n && !n.p.sitting && !n.staff && !me.sitting && !n.p.walking && !me.walking) { const ok = this.open(n); const s = me.x <= n.p.x ? -1 : 1; if (!ok(n.p.x, n.p.z)) { const [x, z] = near(g, [n.p.x, n.p.z], (a, b) => ok(a, b) && g.free(a + s * 0.86, b)); if (ok(x, z)) { n.p.put([x, z]); me.put([x + s * 0.86, z + 0.02]); } } }
    this.ui.set({ photo: { who }, moods: null }); }
  /** A photo was taken with these people in it. */
  shot(who: string[]): void { this.bump('photo'); if (who.length) this.bump('photo-with'); this.errands.shot(who); }

  private tick(dt: number, t: number): void {
    const s = store.get(); const { me } = this.w; this.mumble = Math.max(0, this.mumble - dt); this.caught = Math.max(0, this.caught - dt);
    if (s.time !== this.time) { this.time = s.time; void this.gather(); }
    for (const n of this.here) { n.tick(dt, t); const o = n.p.doll.group; /* Aboard something that moves, they are where it is. */ if (o.parent && o.parent !== this.w.scene) o.getWorldPosition(seg).setY(1); else seg.set(n.p.x, 1, n.p.z); const seen = Math.abs(seg.project(this.w.cam).x) < 1.6; o.visible = !n.away && seen; if (seen) detail(n.p.doll.group, !!n.held || (!!this.ui.get().photo && n.far(me.x, me.z) < 1.6)); if (n.held && !this.chatting && !me.walking && !n.p.walking) n.hold(false); }
    for (const n of this.here) { if (!me.walking && !n.held) n.nudge(me.x, me.z, dt, true); for (const o of this.here) if (o !== n) n.nudge(o.p.x, o.p.z, dt); }
    const pose = me.doll.pose; if (pose !== this.lastPose) { this.lastPose = pose; if (!this.w.busy && ['wave', 'dance', 'cheer', 'laugh'].includes(pose)) { this.echo(pose); this.secrets.posed(pose); } if (pose === 'walk') this.ui.set({ moods: null }); }
    this.meeting.tick(dt); this.errands.tick(dt, t); this.secrets.tick(dt, t); this.welcome.tick(dt);
    if ((this.poll -= dt) <= 0) { this.poll = 0.3; this.wishes(); }
  }
}
