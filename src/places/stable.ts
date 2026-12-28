import * as THREE from 'three';
import { crunch, hoof, nicker, snort, whinny } from '../audio/horse';
import { sfx, tone } from '../audio/sfx';
import { befriended, CARE, COATS, fitLook, GENTLE, HORSE_LOOKS, MAX_HORSES, PLAIN, RIBBONS, type Care, type Horse, type HorseLook } from '../game/horses';
import { History } from '../game/commands';
import { store } from '../store';
import { HorseView } from '../view/horse';
import { shop } from '../world/atelier';
import { Ctl, Play } from '../world/play';
import { CareHand, TREATS, type CareStep, type Treat } from '../world/ride/care';
import { HONEY, first, saddleUp, stabled, type Mount } from '../world/ride/mount';
import type { PlaceCode } from '../world/world';

export type HorseSee = 'all' | 'mane' | 'tail' | 'saddle' | 'head' | 'legs';
export interface BarnState {
  phase: 'home' | 'dress' | 'care' | 'new' | 'friend'; who: Mount; /** Hers, when it is hers. */ horse: Horse | null; look: HorseLook; undo: boolean; step: CareStep; share: number; what: Care; treat: Treat; /** What the mane is turned into. */ plan: Pick<HorseLook, 'mane' | 'touch' | 'ribbon'>; /** What the gentle one still likes to do before it is her friend. */ left: number; ready: boolean;
}
/** The horse in the middle of the stable, as the panel sees it. */
export interface Barn {
  get(): BarnState; sub(f: () => void): () => void; stable(): Mount[]; lead(id: string): void; care(c: Care, t?: Treat): void; finish(): void; home(): void; dress(): void; see(at: HorseSee): void; turn(): void; pat(): void;
  set(k: Partial<HorseLook>, live?: boolean): void; keep(): void; undo(): void; surprise(): void; name(n: string): void; braid(k: Partial<BarnState['plan']>): void;
  fresh(): void; pick(k: Partial<HorseLook>): void; buy(): boolean; yes(name: string): void; ride(): void; stop(): void;
}
const SPOT = new THREE.Vector3(3.35, 0, -0.55); const REST = 1.30; const STALLS = [-5.75, -3.35, -0.95] as const;
const r = <T,>(l: readonly T[]): T => l[Math.floor(Math.random() * l.length)]!;

const code: PlaceCode = async (w, p) => {
  const s = shop(w, p); const g = new Play(w, p); const { fx } = s; let gone = false; p.leave(() => { gone = true; }); const hist = new History<HorseLook>(); let before: HorseLook | null = null; let on = false; let bench: Barn;
  // ---------- who stands where ----------
  let hub: HorseView | null = null; let hubKey = ''; let want = REST; let drag = false; let spin = 0; const others: { v: HorseView; m: Mount; i: number; peek: number }[] = [];
  let turnNo = 0; const show = async (m: Mount, look = m.look): Promise<void> => {
    const key = `${m.id}|${look.breed}`; if (hub && hubKey === key) { hub.dress(look); return; } const n = ++turnNo; const v = await HorseView.make(look).catch(() => null); if (!v) return; if (gone || n !== turnNo) { v.dispose(); return; }
    hub?.dispose(); hub = v; hubKey = key; v.group.position.copy(SPOT); v.group.rotation.y = want; const h = store.get().horses.find((q) => q.id === m.id); v.dirty = h ? h.dust * 0.8 : 0; v.shine = 0.55; p.built.root.add(v.group); v.snap(); v.update(0, 0);
  };
  const free = (): void => { for (const o of others) o.v.dispose(); others.length = 0; STALLS.forEach((_, i) => p.untap(`stall${i}`)); };
  let fillNo = 0; const fill = async (now: string): Promise<void> => {
    const n = ++fillNo; const l = stabled().filter((m) => m.id !== now).slice(0, 3); const made = await Promise.all(l.map((m) => HorseView.make(m.look, true).catch(() => null))); if (gone || n !== fillNo) { for (const v of made) v?.dispose(); return; } free();
    l.forEach((m, i) => { const v = made[i]; if (!v) return; const x = STALLS[i]!; v.group.position.set(x + (i - 1) * 0.06, 0, -1.50 - v.size * 0.46); const deep = 0.05 + Math.max(0, 1.02 - v.size) * 0.9; v.ground = () => deep; v.group.rotation.y = (i - 1) * -0.10; v.pose = 'over'; p.built.root.add(v.group); v.snap(); others.push({ v, m, i, peek: 2 + i * 1.7 }); p.tap({ id: `stall${i}`, label: m.name, icon: 'h-horse', at: [x, 0.9, -1.5], box: [1.9, 1.35, 0.9], stand: [x + 0.35, -0.65], face: 190, act: 'stall' }); });
  };
  const now = first(); const none: BarnState = { phase: 'home', who: now, horse: null, look: now.look, undo: false, step: 'done', share: 0, what: 'brush', treat: 'carrot', plan: { mane: 'plaits', touch: 'none', ribbon: now.look.ribbon }, left: 0, ready: false }; const ctl = new Ctl<BarnState>(none);
  const facts = (m: Mount): Partial<BarnState> => { const h = store.get().horses.find((q) => q.id === m.id) ?? null; return { who: h ? { ...m, look: h.look, name: h.name || m.name } : m, horse: h, look: h?.look ?? m.look, left: m.id === HONEY.id ? CARE.length - befriended(store.get().done) : 0 }; };
  ctl.set(facts(now)); await Promise.all([show(now), fill(now.id)]); p.leave(() => { hub?.dispose(); hub = null; free(); });
  p.grid.block(3.4, -0.55, 2.7, 0.9);

  // ---------- every frame: it steps round when she turns it, and looks at whoever comes near ----------
  const V = new THREE.Vector3(); let foot = [false, false, false, false]; let idle = 3; let nibble = 0; const tame = (v: HorseView): void => { V.copy(w.me.doll.group.position); V.y = 1.45; v.lookAt(V); };
  p.each((dt, t) => {
    const h = hub; if (h) {
      if (!drag) { want += spin * dt; spin *= Math.exp(-dt * 4); } const d = Math.atan2(Math.sin(want - h.group.rotation.y), Math.cos(want - h.group.rotation.y)); h.turn = Math.abs(d) < 0.02 ? 0 : Math.max(-1.9, Math.min(1.9, d * 3.2)); h.group.rotation.y += h.turn * dt; h.update(dt, t);
      h.steps.foot.forEach((f, i) => { if (f.hit && !foot[i]) hoof('stone', 0.15); foot[i] = !!f.hit; });
      if (!hand.on && !on) { idle -= dt; const close = Math.hypot(w.me.doll.group.position.x - SPOT.x - 1.2, w.me.doll.group.position.z - SPOT.z) < 2.4; if (close && h.pose === 'idle') tame(h); else h.lookAt(null); if (idle < 0) { idle = 5 + Math.random() * 6; const q = Math.random(); if (q < 0.3) { h.swishTail(); } else if (q < 0.5) { h.shakeHead(); snort(0.4); } else if (q < 0.75) h.pose = h.pose === 'doze' ? 'idle' : 'doze'; else h.pose = 'idle'; } }
      if (nibble > 0 && (nibble -= dt) <= 0 && !hand.on) h.pose = 'idle';
    }
    for (const o of others) { o.v.update(dt, t); o.peek -= dt; const near = Math.hypot(w.me.doll.group.position.x - o.v.group.position.x, w.me.doll.group.position.z + 1) < 3.4 && !on; if (near && o.v.pose !== 'nuzzle') { if (o.v.pose !== 'over') o.v.pose = 'over'; w.me.doll.group.getWorldPosition(V3); V3.y += 1.2; o.v.lookAt(V3); } else if (!near) o.v.lookAt(null); if (o.peek < 0) { o.peek = 4 + Math.random() * 7; const q = Math.random(); o.v.pose = near ? 'over' : q < 0.25 ? 'eat' : 'over'; if (q > 0.85) o.v.shakeHead(); } }
  });

  // ---------- the panel ----------
  const hand = new CareHand(g, (step, share) => {
    ctl.set({ step, share }); if (step !== 'done') return; const { what, who, horse, plan } = ctl.get(); w.me.act('cheer', 1.8); store.once(`horse:${what}`); if (what === 'wash') fx.burst([SPOT.x + 0.3, 1.8, 0.2], { n: 12, up: 1.2, out: 1.2, fall: -0.2, secs: 2, size: 0.10, cols: ['#ffffff', '#dff5ff', '#ffe3ee'], ring: true });
    if (horse) { store.tuneHorse(horse.id, { love: Math.min(5, horse.love + (loved.has(horse.id + what) ? 0 : 1)), ...(what === 'brush' || what === 'wash' ? { dust: 0 } : {}), ...(what === 'braid' ? { look: plan } : {}) }); loved.add(horse.id + what); hearts(); ctl.set(facts(who)); } else { hearts(); ctl.set(facts(who)); }
    if (what === 'braid') hub?.dress({ ...ctl.get().look, ...plan });
  }, () => V2.set(4.72, 1.12, 0.35)); const V2 = new THREE.Vector3(); const V3 = new THREE.Vector3(); const loved = new Set<string>();
  const hearts = (): void => { if (!hub) return; hub.nose(V); for (let i = 0; i < 3; i++) s.later(0.2 + i * 0.22, () => fx.burst([V.x - 0.1 + i * 0.1, V.y + 0.25, V.z + 0.15], { n: 3, up: 1.2, out: 0.35, fall: -0.1, secs: 1.3, size: 0.10, cols: ['#ff7fa8', '#ff5f8f', '#ffb3cd'] })); };
  const near = (): void => { w.me.put([5.12, -0.55], 262); }; const VIEW: Record<HorseSee, { p: [number, number, number]; tall: number; yaw?: number }> = { all: { p: [0, 1.16, 0.10], tall: 2.95 }, mane: { p: [0, 1.50, 0.62], tall: 1.55 }, head: { p: [0, 1.60, 0.92], tall: 1.25, yaw: 0.75 }, saddle: { p: [0, 1.12, 0.0], tall: 1.75 }, tail: { p: [0, 0.98, -0.8], tall: 1.9, yaw: 2.15 }, legs: { p: [0, 0.55, 0.1], tall: 1.9, yaw: 0.95 } };
  const see = (k: HorseSee): void => { const v = VIEW[k]; want = v.yaw ?? REST; spin = 0; const size = hub?.size ?? 1.1; const [, y, z] = v.p; w.focus = { at: new THREE.Vector3(SPOT.x + Math.sin(want) * z * size + (k === 'all' ? 0.32 : 0), y * size, SPOT.z + Math.cos(want) * z * size), tall: v.tall * (0.5 + size * 0.5), wide: k === 'all' ? 3.3 : v.tall * 0.95, pitch: 9, ease: 5 }; };
  const freeHand = (): void => { w.grab = { down: () => { drag = true; spin = 0; return true; }, drag: (_q, dx) => { want += dx * 0.011; spin = dx * 0.25; }, up: () => { drag = false; }, tap: (q) => { const hit = hub?.touch(w.aim(q)); if (hit) bench.pat(); return true; } }; };
  const workHand = (): void => { w.grab = { down: (q) => { hand.press(q); return true; }, drag: (q) => hand.move(q), up: () => hand.lift(), tap: () => { hand.lift(); return true; } }; };
  const put = (look: HorseLook): void => { ctl.set({ look }); hub?.dress(look); }; const save = (): void => { const { horse, look } = ctl.get(); if (horse) { store.tuneHorse(horse.id, { look }); ctl.set(facts(ctl.get().who)); } };
  const open = (phase: BarnState['phase'] = 'home'): void => { if (on) return; on = true; hist.clear(); before = null; w.hidePins(true); near(); ctl.set({ ...facts(ctl.get().who), phase, undo: false, step: 'done', share: 0, ready: false }); hub?.lookAt(null); see('all'); freeHand(); w.sheet('horseshop', bench); if (phase === 'new') bench.fresh(); };
  const settle = (): void => { hand.stop(); const { look } = ctl.get(); hub?.dress(look); freeHand(); see('all'); };
  let old: Mount | null = null;
  bench = {
    get: ctl.get, sub: ctl.sub, stable: stabled,
    lead: (id) => { const m = stabled().find((q) => q.id === id); if (!m || m.id === ctl.get().who.id) return; sfx.whoosh(); [0, 0.14, 0.34, 0.48].forEach((q) => s.later(q, () => hoof('stone', 0.4))); if (m.id.startsWith('horse:')) store.rideHorse(m.id); void w.blink(() => { hist.clear(); want = REST; ctl.set({ ...facts(m), undo: false }); void show(m).then(() => { nicker(); if (on) see('all'); }); void fill(m.id); }); },
    care: (c, t) => {
      const h = hub; if (!h) return; if (hand.on && ctl.get().what !== c) hand.stop(); const { look } = ctl.get(); ctl.set({ phase: 'care', what: c, share: 0, ...(t ? { treat: t } : {}) }); workHand(); near();
      if (c === 'brush') { h.dress({ ...look, saddle: 'none', over: 'none' }); see('all'); hand.brush(h); } else if (c === 'wash') { h.dress({ ...look, saddle: 'none', bridle: 'none', over: 'none', boots: '', bonnet: '' }); see('all'); hand.wash(h); }
      else if (c === 'treat') { h.dress(look); const f = h.size; w.focus = { at: new THREE.Vector3(SPOT.x + 1.0 * f, 1.36 * f, SPOT.z + 0.35), tall: 1.95, wide: 1.8, pitch: 8, ease: 5 }; want = REST; hand.feed(h, t ?? ctl.get().treat); }
      else { see('mane'); bench.braid({ mane: look.mane === 'plaits' ? 'braid' : 'plaits', touch: 'none', ribbon: look.ribbon }); }
    },
    braid: (k) => { const h = hub; if (!h) return; const { look } = ctl.get(); const base = { ...look, over: look.over === 'garland' ? 'none' : look.over, bonnet: '' } as HorseLook; const plan = { ...ctl.get().plan, ...k }; ctl.set({ plan }); hand.braid(h, base, { ...base, ...plan }); },
    finish: () => { hand.finish(); }, home: () => { bench.keep(); settle(); if (ctl.get().phase === 'new' && old) { const m = old; old = null; void show(m); ctl.set(facts(m)); } ctl.set({ phase: ctl.get().who.id === HONEY.id && befriended(store.get().done) >= CARE.length && store.get().horses.length < MAX_HORSES ? 'friend' : 'home', step: 'done', share: 0 }); if (ctl.get().phase === 'friend') friendly(); },
    dress: () => { sfx.pop(); ctl.set({ phase: 'dress' }); }, see, turn: () => { sfx.whoosh(); want += Math.PI * 0.62; }, pat: () => { const h = hub; if (!h) return; h.pose = 'nuzzle'; h.joy(1.6); nibble = 1.8; nicker(); hearts(); },
    set: (k, live = false) => { const { look } = ctl.get(); before ??= look; put({ ...look, ...k }); if (!live) bench.keep(); },
    keep: () => { const { look } = ctl.get(); if (before && JSON.stringify(before) !== JSON.stringify(look)) { hist.push(before); save(); } before = null; ctl.set({ undo: hist.canUndo }); },
    undo: () => { bench.keep(); const k = hist.undo(ctl.get().look); if (!k) return; sfx.undo(); put(k); save(); ctl.set({ undo: hist.canUndo }); },
    surprise: () => { bench.keep(); const { look } = ctl.get(); hist.push(look); sfx.shuffle(); const q = r(HORSE_LOOKS.filter((l) => l.look.saddle !== look.saddle || l.look.padA !== look.padA)); put(fitLook({ ...look, ...q.look, ribbon: q.look.ribbon ?? r(RIBBONS) })); save(); ctl.set({ undo: true }); see('all'); hub?.shakeHead(); s.later(0.25, () => { sfx.sparkle(); fx.burst([SPOT.x, 2.0, 0.1], { n: 22, up: 2, out: 1.8 }); }); },
    name: (n) => { const { horse } = ctl.get(); if (!horse) return; store.tuneHorse(horse.id, { name: n }); ctl.set(facts(ctl.get().who)); },
    // ---- a new horse
    fresh: () => { hand.stop(); old = ctl.get().who; const look: HorseLook = { ...PLAIN, coat: r(COATS).id, bridle: 'halter' }; ctl.set({ phase: 'new', horse: null, look, who: { id: 'new', name: 'New horse', look } }); freeHand(); see('all'); void show(ctl.get().who, look).then(() => see('all')); },
    pick: (k) => { sfx.pop(); const look = { ...ctl.get().look, ...k }; const b = k.breed; ctl.set({ look, who: { id: 'new', name: 'New horse', look } }); void show(ctl.get().who, look).then(() => { if (b && on) { see('all'); nicker(); } }); },
    buy: () => { const { look } = ctl.get(); const h = store.addHorse({ ...look, bridle: 'halter' }); if (!h) { sfx.nope(); return false; } old = null; sfx.coin(); s.later(0.2, whinny); store.rideHorse(h.id); store.once('horse:first'); joy(); const m = stabled().find((q) => q.id === h.id)!; hubKey = `${h.id}|${look.breed}`; ctl.set({ ...facts(m), phase: 'friend', ready: true }); void fill(h.id); return true; },
    yes: (n) => { const st = ctl.get(); if (!st.ready) { const h = store.addHorse({ ...GENTLE, ...(({ mane, touch, ribbon }) => ({ mane, touch, ribbon }))(st.look) }, true, n || HONEY.name); if (!h) { bench.home(); return; } store.once('horse:friend'); store.rideHorse(h.id); hubKey = `${h.id}|${h.look.breed}`; const m = stabled().find((q) => q.id === h.id)!; ctl.set({ ...facts(m), phase: 'home', ready: false }); fx.secret('first-horse', [SPOT.x, 1.9, 0.2]); whinny(); joy(); void fill(h.id); } else { if (n && st.horse) store.tuneHorse(st.horse.id, { name: n }); ctl.set({ ...facts(st.who), phase: 'home', ready: false }); sfx.sparkle(); } },
    ride: () => { bench.keep(); const { who } = ctl.get(); sfx.whoosh(); w.me.act('cheer', 0.8); bench.stop(); saddleUp(w, who.id); },
    stop: () => { if (!on) return; bench.keep(); on = false; hand.stop(); if (ctl.get().phase === 'new') { const m = old ?? first(); old = null; ctl.set(facts(m)); void show(m); } hub?.dress(ctl.get().look); want = REST; w.focus = null; w.grab = null; w.hidePins(false); w.me.put([4.4, 0.75], 215); }
  };
  const joy = (): void => { hub?.joy(3); if (hub) hub.pose = 'happy'; nibble = 3; for (let i = 0; i < 4; i++) s.later(i * 0.2, () => fx.burst([SPOT.x - 1 + i * 0.7, 2.1, 0.2], { n: 14, up: 2.4, out: 1.5, cols: ['#ff8fb8', '#ffd95e', '#fff6ec', '#8fc7a4'] })); w.me.act('cheer', 2.4); };
  const friendly = (): void => { see('all'); s.later(0.3, () => { whinny(); joy(); hearts(); }); };
  p.on('horse', () => open()); p.on('new', () => { if (store.get().horses.length >= MAX_HORSES) { sfx.pop(); w.say(w.me, ['h-horse', 'h-horse', 'h-horse', 'h-horse', 'heart'], 2.6); w.me.act('laugh', 1.4); return; } open('new'); }); p.on('trail', () => { const { who } = ctl.get(); w.me.act('cheer', 0.7); sfx.whoosh(); saddleUp(w, who.id); });
  p.on('stall', (t) => { const o = others.find((q) => `stall${q.i}` === t.id); if (!o) return; o.v.pose = 'nuzzle'; o.v.joy(1.8); o.peek = 2.4; nicker(); o.v.nose(V); fx.burst([V.x, V.y + 0.2, V.z + 0.2], { n: 6, up: 1.1, out: 0.5, fall: -0.1, secs: 1.2, size: 0.10, cols: ['#ff7fa8', '#ffb3cd'] }); w.me.act('hold', 1.2); s.later(1.25, () => { if (on || w.busy) return; bench.lead(o.m.id); s.later(0.55, () => open()); }); });

  // ---------- little things ----------
  const prop = (id: string): THREE.Object3D | undefined => p.built.props.get(id);
  p.on('hay', () => { fx.jump(prop('hay'), 0.12); sfx.shuffle(); fx.burst([0.95, 0.9, -2.7], { n: 18, up: 2.2, out: 1.2, cols: ['#ecc570', '#f6d995', '#d3a552'], size: 0.05 }); w.me.act('laugh', 1.4); });
  p.on('snacks', () => { sfx.pop(); const k = r(TREATS); fx.burst([3.35, 0.6, -3.2], { n: 8, up: 1.6, out: 0.8, cols: ['#ff9540', '#f0574f', '#6fbf5f'] }); s.later(0.4, () => { crunch(); w.say(w.me, [`h-${k}`, 'heart', 'h-horse'], 2.2); if (hub && !hand.on) { hub.pose = 'eat'; nibble = 2; } }); });
  let luck = 0; p.on('shoe', () => { const o = prop('shoe'); luck++; [880, 1108, 1318].forEach((f, i) => tone(f, f, 0.5, 0.05, 'sine', i * 0.09)); if (o) { o.rotation.z = luck % 2 ? Math.PI : 0; fx.jump(o, 0.3); } fx.burst([3.5, 3.3, -3.5], { n: 12, up: 0.6, out: 0.8, fall: 0.8, cols: ['#ffffff', '#fff1b8', '#ffd95e'] }); w.me.act('wave', 1); if (luck === 3) fx.secret('horse-shoe', [3.5, 2.8, -2.4]); });
  p.on('wear', () => { sfx.pop(); w.sheet('shop', { style: 'riding' }); });
};
export default code;
