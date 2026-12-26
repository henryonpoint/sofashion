import * as THREE from 'three';
import { sfx } from '../audio/sfx';
import { someGuy } from '../game/guys';
import { CLOTHES, garment, type Worn } from '../game/outfit';
import type { Part, Vec3 } from '../game/types';
import { store } from '../store';
import { admire, chatter, shop } from '../world/atelier';
import type { Person } from '../world/person';
import type { PlaceCode } from '../world/world';

export interface TryState { boxes: Worn[]; on: number; seen: number[]; walking: boolean }
export interface TryCtl { get(): TryState; sub(f: () => void): () => void; open(i: number): void; color(i: number): void; more(): void; walk(): void; buy(): void; stop(): void }
const SEAT: Vec3 = [1.0, 0.45, -0.42]; const RUN = -2.2; const LIDS = [['#ffc4d9', '#ff5a92'], ['#bfeee0', '#3fb596'], ['#ffe9a8', '#f0a830']] as const; const HOME: [number, number] = [-0.45, -0.75];
const box = (i: number): Part[] => [{ s: 'box', d: [0.36, 0.13, 0.24], c: LIDS[i]![0] }, { s: 'box', d: [0.32, 0.02, 0.2], p: [0, 0.12, 0], c: '#fff6f0' }, { s: 'ball', d: [0.07, 0.05, 0.06], p: [-0.06, 0.09, 0], c: '#fff6f0', n: 6 }, { s: 'ball', d: [0.08, 0.06, 0.06], p: [0.07, 0.09, 0.02], c: '#fffaf6', n: 6 }];
const lid = (i: number): Part[] => [{ s: 'box', d: [0.39, 0.05, 0.27], c: LIDS[i]![1] }, { s: 'flat', d: [0.18, 0.12, 0.03], p: [0, 0.1, 0], c: '#fff4f8', shape: 'bow', n: 2 }];

const code: PlaceCode = (w, p) => {
  const { fx, make, drop, later, play, join } = shop(w, p);
  p.ground((x, z) => (Math.abs(x - RUN) < 0.62 && z > -1.1 && z < 2.2 ? 0.14 * Math.min(1, (z + 1.1) * 6, (2.2 - z) * 6) : 0));

  // ---------- people ----------
  let maid: Person | null = null;
  void join({ skin: 9, hair: 5, tex: 2, hairCol: 1, fringe: 3, eyeCol: 1, liner: 1, blush: 2 }, { dress: { id: 'wrap-dress', col: 0 }, shoes: { id: 'pointed-boots', col: 0 }, jewelry: { id: 'pearl-necklace', col: 0 } }, HOME, 10, (q) => { maid = q; later(0.9, () => { if (w.busy) return; q.act('wave', 1.6); w.say(q, ['s-avbox', 'heart']); }); });
  const guest = Math.random() < 0.5 ? someGuy(store.get().season) : { look: { skin: 4, hair: 9, hairCol: 12, fringe: 1, eyeCol: 3, blush: 2 }, outfit: { top: { id: 'bow-blouse', col: 1 }, bottom: { id: 'pleated-skirt', col: 1 }, shoes: { id: 'mary-janes', col: 1 } } };
  void join(guest.look, guest.outfit, [-0.95, 1.35], -90, (q) => { q.sit([-0.95, 0.42, 1.35], -70); });
  chatter(w, p, 10, () => { const q = p.people[Math.floor(Math.random() * p.people.length)]; if (q) w.say(q, [['w-shoes', 'heart'], ['s-wow'], ['w-bag', 'star']][Math.floor(Math.random() * 3)]!); });

  // ---------- three boxes at her feet ----------
  const ALL = CLOTHES.filter((g) => g.slot === 'shoes'); let s: TryState = { boxes: [], on: -1, seen: [], walking: false }; const subs = new Set<() => void>(); const set = (n: Partial<TryState>): void => { s = { ...s, ...n }; for (const f of subs) f(); };
  let open = false; let last: string[] = []; const boxes: { b: THREE.Group; l: THREE.Group }[] = []; const at = (i: number): Vec3 => [0.5 + i * 0.5, 0.025, 0.62 + (i === 1 ? 0.06 : 0)];
  const clear = (): void => { for (const q of boxes.splice(0)) { drop(q.b); drop(q.l); } };
  const lay = (): void => {
    clear(); const cold = store.get().season === 'winter'; const pool = ALL.filter((g) => !last.includes(g.id) && g.id !== store.me.outfit.shoes?.id && (!g.beach || !cold)); const mix = [...pool].sort(() => Math.random() - 0.5); const dear = mix.find((g) => g.price > 0)!; const free = mix.filter((g) => !g.price).slice(0, 2);
    const three = [free[0]!, dear, free[1]!]; last = three.map((g) => g.id); set({ boxes: three.map((g) => ({ id: g.id, col: Math.floor(Math.random() * g.cols.length) })), on: -1, seen: [], walking: false }); sfx.shuffle();
    for (let i = 0; i < 3; i++) { const b = make(box(i), at(i)); const l = make(lid(i), [at(i)[0], 0.14, at(i)[2]]); boxes.push({ b, l }); b.visible = l.visible = false; later(0.12 + i * 0.16, () => { if (boxes[i]?.b !== b) return; b.visible = l.visible = true; sfx.drop(); fx.jump(b, 0.2); fx.jump(l, 0.2); }); }
  };
  const near = (): void => { w.focus = { at: new THREE.Vector3(1.0, 0.44, 0.1), tall: 1.36, wide: 1.5, pitch: 17 }; };
  const sit = (): void => { w.me.sit(SEAT, 0); near(); };
  const trial = (): void => { const o = s.boxes[s.on]; void w.me.doll.dress(store.me.look, o ? { ...store.me.outfit, shoes: o } : store.me.outfit); };
  const shine = (): void => { const c = garment.get(s.boxes[s.on]!.id)!.cols[s.boxes[s.on]!.col]!; fx.burst([1.0, 0.16, 0.12], { n: 14, up: 1.3, out: 0.7, fall: 1.5, size: 0.045, secs: 0.9, cols: ['#ffffff', '#ffe9a8', c[0]!] }); };
  const ctl: TryCtl = {
    get: () => s, sub: (f) => { subs.add(f); return () => subs.delete(f); },
    open: (i) => {
      if (s.walking) return; const fresh = !s.seen.includes(i); set({ on: i, seen: fresh ? [...s.seen, i] : s.seen }); trial(); const q = boxes[i];
      if (fresh && q) { const [x, , z] = at(i); sfx.pop(); play(0.55, (k) => { q.l.position.set(x + (i - 1) * 0.05 * k, 0.14 + Math.sin(k * Math.PI) * 0.34 - k * 0.12, z + 0.3 * k); q.l.rotation.x = k * 0.5; }); fx.burst([x, 0.25, z], { n: 16, up: 1.5, out: 0.5, fall: 2.4, size: 0.05, secs: 0.9, cols: [LIDS[i]![1], '#fff6f0', '#ffd95e'] }); } else sfx.tap();
      later(0.25, () => { if (open && s.on === i) { shine(); sfx.sparkle(); } }); if (maid && fresh) { maid.act('cheer', 1.4); w.say(maid, [['s-wow'], ['heart'], ['star', 'heart']][i]!, 1.8); }
    },
    color: (i) => { const o = s.boxes[s.on]; if (!o) return; sfx.pop(); set({ boxes: s.boxes.map((q, k) => (k === s.on ? { ...q, col: i } : q)) }); trial(); shine(); },
    more: () => { trial(); lay(); trial(); if (maid) { maid.act('hold', 1.5); w.say(maid, ['s-avbox'], 1.6); } },
    walk: () => { if (s.walking || !s.boxes[s.on]) return; set({ walking: true }); strut(() => { if (!open) return; sit(); set({ walking: false }); }); },
    buy: () => { const o = s.boxes[s.on]; const g = o && garment.get(o.id); if (!g) return; if (!store.buy(g.id, g.price)) { sfx.nope(); w.say(w.me, ['coin', '?'], 1.8); return; } store.dress('shoes', o); sfx.coin(); shine(); w.say(w.me, ['w-shoes', 'heart']); set({}); },
    stop: () => {
      if (!open) return; open = false; const o = s.boxes[s.on]; const g = o && garment.get(o.id); if (g && store.has(g.id, g.price)) store.dress('shoes', o); else { void w.dress(); if (g) w.say(w.me, ['w-shoes', 'Put back'], 2.2); }
      clear(); w.focus = null; w.hidePins(false); if (s.walking) { s.walking = false; run = -1; } if (w.me.sitting) { w.me.stand(); w.me.put([1.0, 0.25], 0); } maid?.go(p.grid, HOME, () => maid?.faceAngle(10));
    },
  };
  p.on('try', () => { open = true; sit(); w.hidePins(true); lay(); w.sheet('tryshoes', ctl); if (maid) { maid.pace = 2.8; maid.go(p.grid, [-0.2, 0.05], () => { maid?.faceAngle(60); maid?.act('hold', 1.4); }); } });

  // ---------- the runway ----------
  let run = -1; let after: (() => void) | null = null; let flash = 0; const eye = new THREE.Vector3(); let stage = 0;
  const strut = (end: () => void): void => { run = 0; stage = 0; after = end; w.me.stand(); w.me.put([RUN, -1.0], 0); sfx.applause(); w.focus = { at: eye.set(RUN, 0.4, -0.9), tall: 1.5, wide: 1.1, pitch: 9, ease: 4 }; w.hidePins(true); w.me.go(p.grid, [RUN, 1.5]); };
  p.each((dt) => {
    if (run < 0) return; run += dt; const f = w.focus; if (!f) return;
    if (stage === 0) { eye.set(RUN, 0.38, w.me.z); f.tall = 1.35; if (w.me.z > 0.5) { stage = 1; } if (run > 6) w.me.put([RUN, 1.5], 0); }
    if (stage === 1) { eye.set(RUN, 1.0, w.me.z); f.tall = 2.7; f.wide = 1.6; if (w.me.z > 1.45 && !w.me.walking) { stage = 2; run = 10; w.me.faceAngle(0); w.me.act('model', 1.5); } }
    if (stage === 2) { if ((flash -= dt) < 0) { flash = 0.28; sfx.camera(); fx.burst([RUN + (Math.random() < 0.5 ? -1 : 1) * (0.5 + Math.random() * 0.5), 0.5 + Math.random() * 1.2, 1.9], { n: 2, up: 0.1, out: 0.1, fall: 0, size: 0.26, secs: 0.25, cols: ['#ffffff'] }); } if (run > 11.5) { stage = 3; const r = w.me.ry; play(0.8, (k) => { w.me.ry = r + k * k * (3 - 2 * k) * Math.PI * 2; }); sfx.sparkle(); } }
    if (stage === 3 && run > 12.4) { stage = 4; w.me.act('cheer', 1.6); fx.burst([RUN, 1.7, 1.5], { n: 40, up: 3, out: 1.8 }); sfx.applause(); admire(w, p, ['s-wow', 'w-shoes', 'star'], 6); store.earn(8, store.once('shoes:runway') ? 1 : 0); w.say(w.me, ['coin', 'w-shoes'], 2); }
    if (stage === 4 && run > 14.3) { run = -1; w.focus = null; const g = after; after = null; g?.(); }
  });
  p.on('strut', () => { w.busy = true; strut(() => { w.busy = false; w.hidePins(false); }); });

  // ---------- small things ----------
  p.on('wall', () => w.sheet('shop', { slot: 'shoes' })); p.on('bags', () => w.sheet('shop', { slot: 'bag' })); p.on('bench', () => w.sheet('design', { slot: 'shoes' }));
  p.on('mirror', () => { sfx.sparkle(); w.busy = true; const r = w.me.ry; play(1.2, (k) => { w.me.ry = r + k * k * (3 - 2 * k) * Math.PI * 4; }, () => { w.busy = false; w.me.act('model', 1.8); w.say(w.me, ['heart'], 1.6); fx.burst([w.me.x, 1.6, w.me.z], { n: 16, cols: ['#ffffff', '#ffd95e', '#ff8fb8'] }); }); });
  const ladder = p.built.props.get('ladder')!; let where = 0; const STOPS = [-2.42, -0.58, -4.0]; p.on('ladder', () => { const a = ladder.position.x; where = (where + 1) % 3; const b = STOPS[where]!; sfx.whoosh(); p.untap('ladder'); play(1.1, (k) => { const e = k * k * (3 - 2 * k); ladder.position.x = a + (b - a) * e; ladder.rotation.z = Math.sin(k * Math.PI) * (a - b) * 0.025; }, () => { sfx.drop(); p.tap({ id: 'ladder', label: 'Slide the ladder', at: [b, 0.2, -2.1], box: [0.6, 3, 0.5], stand: [Math.max(-3.9, b), -1.6], act: 'ladder' }); }); if (where === 2) fx.secret('shoes-ladder', [b, 2.6, -2.2]); });
  const lamp = p.built.props.get('lamp')!; p.on('lamp', () => { sfx.sparkle(); fx.jump(lamp, 0.14); fx.burst([-0.4, 2.9, -0.2], { n: 34, up: 0.4, out: 1.5, fall: 1.6, secs: 1.8, size: 0.07, cols: ['#fff1b8', '#ffffff', '#ffd6e6'] }); });
  const cover = p.built.props.get('lid')!; const base = cover.position.clone(); let up = false; p.on('boxes', () => { if (up) return; up = true; sfx.pop(); play(1.5, (k) => { const h = Math.sin(k * Math.PI); cover.position.set(base.x, base.y + h * 0.5, base.z); cover.rotation.x = -h * 0.7; }, () => { up = false; sfx.drop(); }); fx.burst([-4, 0.95, 0], { n: 28, up: 2.4, out: 0.8, fall: 1.2, secs: 1.8, size: 0.11, cols: ['#ff8fb8', '#ffd95e', '#8fe0ff', '#cdb1ff'] }); });
  let sweet = 0; const SWEETS = ['#ff5a92', '#ffd95e', '#7fd6c8', '#c58bff']; p.on('candy', () => { const c = SWEETS[sweet++ % 4]!; sfx.pick(); fx.hold({ parts: [{ s: 'ball', d: [0.045, 0.04, 0.045], c, n: 10 }, { s: 'cone', d: [0.03, 0.05], p: [0.06, 0.04, 0], e: [0, 0, 90], c, n: 6 }, { s: 'cone', d: [0.03, 0.05], p: [-0.06, 0.04, 0], e: [0, 0, -90], c, n: 6 }] }, 5); });
};
export default code;
