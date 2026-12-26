import * as THREE from 'three';
import { sfx, tone } from '../audio/sfx';
import { someGuy } from '../game/guys';
import { ART_COST, artItem, freeSlot, withPainting } from '../game/painting';
import type { Part } from '../game/types';
import { store } from '../store';
import { EH, EW, INKS, keepable, pour, stamp, stroke, SIZES, type Brush, type Stamp } from '../view/easel';
import { paintingsFrom } from '../view/paintings';
import { sendHome } from '../world/deliver';
import type { Person } from '../world/person';
import { Ctl, shopkit } from '../world/shopkit';
import type { PlaceCode } from '../world/world';

export type Tool = { k: 'brush'; b: Brush } | { k: 'stamp'; s: Stamp } | { k: 'pour' };
export interface ArtState { phase: 'paint' | 'frame' | 'over' | 'done'; tool: Tool; ink: string; size: number; undo: number; frame: number; full: boolean; home: boolean }
export interface ArtCtl { s: Ctl<ArtState>; pick(p: Partial<Pick<ArtState, 'tool' | 'ink' | 'size'>>): void; undo(): void; blank(): void; cost(): number; toFrame(on: boolean): void; frame(n: number): void; take(slot?: number): boolean; again(): void; stop(): void }
const AT = { x: 1.1, y: 1.43, z: 0.446 }; const W = 0.8; const H = 1.0; const FRAME = [['#c99a62', '#e2bd8a'], ['#d9a33f', '#f4d27c'], ['#fbf7ef', '#e2d8c6'], ['#2c2833', '#5a5466'], ['#e9849c', '#f7bcc8'], ['#2f6fb8', '#7fb0e4']] as const;

paintingsFrom(() => store.get().paintings);

const code: PlaceCode = (w, p) => {
  const k = shopkit(w, p); const { fx, root } = k; let keeper: Person | null = null; const crowd: Person[] = [];
  // ---------- the canvas on the easel ----------
  const s = new Ctl<ArtState>({ phase: 'paint', tool: { k: 'brush', b: 'paint' }, ink: INKS[2], size: 1, undo: 0, frame: 1, full: false, home: false }); const cv = k.canvas(EW, EH); const x = cv.x; const white = (): void => { x.fillStyle = '#fffdf6'; x.fillRect(0, 0, EW, EH); cv.redraw(); }; white(); const sheet = k.sheet(cv, W, H); sheet.position.set(AT.x, AT.y, AT.z); root.add(sheet); k.keep(sheet);
  const back: HTMLCanvasElement[] = []; const mark = (): void => { let c = back.length >= 8 ? back.shift()! : document.createElement('canvas'); c.width = EW; c.height = EH; c.getContext('2d')!.drawImage(cv.c, 0, 0); back.push(c); s.set({ undo: back.length }); }; const forget = (): void => { for (const c of back.splice(0)) c.width = c.height = 1; s.set({ undo: 0 }); }; p.leave(forget);
  let wet = false; let last: [number, number] | null = null; let hiss = 0;
  /** Where on the canvas a finger is, also a little outside of it. */
  const where = (q: Parameters<typeof w.aim>[0]): [number, number] | null => { const r = w.aim(q).ray; const t = (AT.z - r.origin.z) / r.direction.z; if (!(t > 0)) return null; const a = r.origin.clone().addScaledVector(r.direction, t); return [(a.x - AT.x + W / 2) / W * EW, (AT.y + H / 2 - a.y) / H * EH]; }; const inside = (a: readonly [number, number]): boolean => a[0] > -24 && a[1] > -24 && a[0] < EW + 24 && a[1] < EH + 24;
  const drop = (at: [number, number]): void => { const { tool, ink, size } = s.get(); if (tool.k === 'pour') { pour(x, ink, at); sfx.splash(); } else if (tool.k === 'stamp') { stamp(x, tool.s, ink, SIZES[size]! * 1.9 + 6, at, tool.s === 'square' || tool.s === 'moon' ? 0 : (Math.random() - 0.5) * 0.3); sfx.pop(); } cv.redraw(); };
  const tip = k.make([{ s: 'cyl', d: [0.012, 0.34], p: [0, 0.07, 0], c: '#d3a067', n: 8 }, { s: 'cyl', d: [0.016, 0.05], p: [0, 0.04, 0], c: '#c9c2d6', n: 10 }, { s: 'cone', d: [0.018, 0.06], p: [0, -0.01, 0], c: '#5a4a3a', n: 10, e: [180, 0, 0] }]); tip.visible = false; tip.rotation.set(0.75, 0, -0.5);
  p.each((dt) => { if (wet) { cv.redraw(); wet = false; } if (last && k.busy() === 'paint') { tip.visible = s.get().tool.k === 'brush'; tip.position.set(AT.x - W / 2 + last[0] / EW * W, AT.y + H / 2 - last[1] / EH * H, AT.z + 0.01); hiss -= dt; if (hiss < 0) { hiss = 0.13; tone(320 + Math.random() * 160, 260, 0.09, 0.018, 'triangle'); } if (w.me.doll.pose === 'idle') w.me.act('work', 0.6); } else tip.visible = false; });
  const near = (): void => { w.me.put([AT.x - 0.86, 0.72], 52); w.focus = { at: new THREE.Vector3(AT.x - 0.06, AT.y + 0.075, AT.z), tall: 1.3, wide: 1.02, pitch: 2 }; };
  let frame: THREE.Group | null = null; const border = (n: number): void => { k.drop(frame); const [a, b] = FRAME[n]!; const t = 0.07; const parts: Part[] = [...([-1, 1] as const).flatMap((q): Part[] => [{ s: 'box', d: [t, H + t * 2, 0.05], p: [q * (W + t) / 2, -(H + t * 2) / 2, 0], c: a, r: 0.01, f: 'woody' }, { s: 'box', d: [0.012, H, 0.01], p: [q * (W / 2 - 0.002), -H / 2, 0.026], c: b }]), ...([-1, 1] as const).flatMap((q): Part[] => [{ s: 'box', d: [W, t, 0.05], p: [0, q * (H + t) / 2 - t / 2, 0], c: a, r: 0.01, f: 'woody' }, { s: 'box', d: [W, 0.012, 0.01], p: [0, q * (H / 2 - 0.002) - 0.006, 0.026], c: b }])]; frame = k.make(parts); frame.position.set(AT.x, AT.y, AT.z + 0.012); grow = 0; }; let grow = 1; p.each((dt) => { if (grow < 1 && frame) { grow = Math.min(1, grow + dt * 3.4); frame.scale.setScalar(1 + (1 - grow) ** 2 * 0.35); } });
  const cost = (): number => (store.get().free || !store.get().done.includes('art:first') ? 0 : ART_COST);
  const hung = (item: string): boolean => Object.values(store.get().rooms).some((r) => r.items.some((i) => i.item === item || i.pack?.some((q) => q.item === item)));
  const ctl: ArtCtl = {
    s, cost, pick: (q) => { s.set(q); sfx.tap(); }, undo: () => { const c = back.pop(); if (!c) return; x.drawImage(c, 0, 0); c.width = c.height = 1; cv.redraw(); s.set({ undo: back.length }); sfx.undo(); }, blank: () => { mark(); white(); sfx.whoosh(); },
    toFrame: (on) => { if (on) { border(s.get().frame); s.set({ phase: 'frame', full: false }); sfx.snap(); w.focus = { at: new THREE.Vector3(AT.x - 0.1, AT.y + 0.05, AT.z), tall: 1.55, wide: 1.25, pitch: 3, ease: 4 }; } else { k.drop(frame); frame = null; s.set({ phase: 'paint' }); near(); sfx.tap(); } }, frame: (n) => { s.set({ frame: n }); border(n); sfx.snap(); fx.burst([AT.x, AT.y + 0.4, AT.z + 0.1], { n: 10, up: 1, out: 1, size: 0.05, cols: [...FRAME[n]!] }); },
    take: (over) => {
      const c = cost(); if (store.get().coins < c) { sfx.nope(); return false; } const slot = over ?? freeSlot(store.get().paintings); if (slot < 0) { s.set({ phase: 'over' }); sfx.tap(); return true; } const pic = keepable(cv.c); if (!pic) { sfx.nope(); return false; }
      if (c) store.set({ coins: store.get().coins - c }); store.set({ paintings: withPainting(store.get().paintings, slot, pic) }); if (store.once('art:first')) store.earn(0, 1); const item = artItem(slot); const there = hung(item); s.set({ phase: 'done', home: there }); if (!there) void sendHome(item, s.get().frame).then((ok) => { if (!ok) s.set({ full: true }); });
      forget(); sfx.star(); sfx.applause(); fx.burst([AT.x, 1.9, AT.z + 0.2], { n: 44, up: 2.8, out: 1.8, secs: 1.8 }); w.me.put([AT.x - 0.82, 0.8], 18); w.me.act('cheer', 2.4); w.focus = { at: new THREE.Vector3(AT.x - 0.32, 1.22, AT.z), tall: 1.95, wide: 1.6, pitch: 5, ease: 4 }; for (const q of [keeper, ...crowd]) if (q) { q.act('cheer', 2.2); w.say(q, ['s-wow', 's-mx-frame', 'heart']); } return true;
    },
    again: () => { k.drop(frame); frame = null; white(); forget(); s.set({ phase: 'paint', full: false }); near(); }, stop: () => { if (!k.end('paint')) return; last = null; if (s.get().phase === 'done') white(); k.drop(frame); frame = null; s.set({ phase: 'paint', full: false }); },
  };
  p.on('paint', () => {
    k.begin('paint'); near(); w.sheet('artshop', ctl); w.grab = {
      down: (q) => { const a = where(q); const st = s.get(); if (st.phase !== 'paint' || !a || !inside(a)) { last = null; return true; } if (st.tool.k !== 'brush') { last = null; return true; } mark(); last = a; hiss = 0; stroke(x, st.tool.b, st.ink, SIZES[st.size]!, a, a); wet = true; return true; },
      drag: (q) => { const st = s.get(); if (!last || st.tool.k !== 'brush') return; const a = where(q); if (!a) return; stroke(x, st.tool.b, st.ink, SIZES[st.size]!, last, a); last = a; wet = true; }, up: () => { last = null; },
      tap: (q) => { const st = s.get(); const a = where(q); if (st.phase === 'paint' && st.tool.k !== 'brush' && a && inside(a)) { mark(); drop(a); } last = null; return true; },
    };
  });

  // ---------- things that answer ----------
  p.on('salon', () => { const q = crowd[Math.floor(Math.random() * crowd.length)] ?? keeper; sfx.sparkle(); w.say(w.me, ['s-mx-frame', 'heart']); if (q) k.later(1, () => w.say(q, ['s-wow'])); fx.burst([-3.25, 2, -2.8], { n: 16, up: 1, out: 1.4, cols: ['#ffd23f', '#f0523c', '#ff9db8'] }); });
  p.on('gallery', () => { const l = store.get().paintings; const n = l.filter(Boolean).length; l.forEach((q, i) => { if (q) k.later(i * 0.12, () => { fx.jump(p.built.props.get(`gal${i}`), 0.05); tone(440 + i * 90, 660 + i * 90, 0.12, 0.06, 'triangle'); }); }); if (n) { w.say(w.me, ['s-mx-frame', 'star']); w.me.act('cheer', 1.6); } else w.say(w.me, ['s-mx-brush', 'question']); });
  const hues = ['#e23b3b', '#ff7f3f', '#ffcf33', '#7cc04f', '#3f8fe0', '#8a5bd0', '#e86fc0']; let puffs = 0; p.on('pigments', () => { const i = puffs++; sfx.whoosh(); tone(300 + i % 7 * 70, 500 + i % 7 * 70, 0.25, 0.06, 'sine'); for (let n = 0; n < 3; n++) k.later(n * 0.12, () => fx.burst([2.0 + n * 0.45, 1.4 + n * 0.3, -2.6], { n: 14, up: 1.1, out: 0.9, fall: 0.5, secs: 1.6, size: 0.16, cols: [hues[(i + n) % 7]!] })); if (puffs === 5) fx.secret('art-rainbow', [2.45, 1.9, -2.5]); });
  let squash = 0; p.on('tube', () => { squash = 1; sfx.splash(); tone(180, 70, 0.35, 0.1, 'sine'); fx.burst([-4.0, 0.4, -0.6], { n: 26, up: 1.8, out: 1.5, size: 0.11, cols: ['#f0523c', '#ff7a66'] }); w.me.act('laugh', 1.6); }); p.each((dt, t) => { const o = p.built.props.get('tube'); if (!o) return; squash *= Math.exp(-dt * 3); const j = Math.sin(t * 22) * squash * 0.07; o.scale.set(1 + squash * 0.12 - j, 1 - squash * 0.12 + j, 1 + squash * 0.12 - j); });
  const POTS: number[][][] = [[[0.001, 0], [0.1, 0], [0.15, 0.08], [0.14, 0.17], [0.07, 0.26], [0.06, 0.32], [0.085, 0.36]], [[0.001, 0], [0.09, 0], [0.17, 0.05], [0.2, 0.12], [0.19, 0.13]], [[0.001, 0], [0.13, 0], [0.15, 0.1], [0.11, 0.2], [0.14, 0.3], [0.12, 0.38]], [[0.001, 0], [0.12, 0], [0.13, 0.03], [0.12, 0.22], [0.125, 0.24]]]; let pot: THREE.Group; let at = 0; let whirl = 0.4; let rise = 1;
  const mould = (): void => { k.drop(pot); pot = k.make([{ s: 'lathe', d: [26], p: [0, 0, 0], pts: POTS[at % POTS.length]!, c: ['#d98a62', '#c9b6e6', '#8fc9b6', '#f2c14f'][at % 4]! }, { s: 'torus', d: [POTS[at % 4]!.at(-1)![0]! - 0.008, 0.012], p: [0, POTS[at % 4]!.at(-1)![1]!, 0], c: '#fff5e4', n: 24, e: [90, 0, 0] }]); pot.position.set(-3.7, 0.56, 0.85); rise = 0; }; mould(); rise = 1;
  p.on('clay', () => { at++; whirl = 14; mould(); tone(110, 220, 0.9, 0.07, 'triangle'); sfx.brush(); w.me.act('work', 1.4); k.later(1.1, () => { sfx.sparkle(); fx.burst([-3.7, 1.1, 0.85], { n: 10, up: 1, out: 0.6, size: 0.05 }); }); }); p.each((dt) => { whirl += (0.4 - whirl) * (1 - Math.exp(-dt * 1.5)); rise = Math.min(1, rise + dt * 1.1); const e = rise * rise * (3 - 2 * rise); pot.rotation.y += whirl * dt; pot.scale.set(1.5 - e * 0.5, 0.25 + e * 0.75, 1.5 - e * 0.5); });

  // ---------- people ----------
  void k.join({ skin: 6, hair: 7, hairCol: 5, fringe: 0, eyeCol: 3 }, { top: { id: 'stripe-tee', col: 0 }, bottom: { id: 'wide-trousers', col: 3 }, shoes: { id: 'ballet-flats', col: 1 }, glasses: { id: 'round-shades', col: 1 } }, [2.75, -0.75], -20, (q) => { keeper = q; k.later(0.9, () => { q.act('wave', 1.6); w.say(q, ['s-mx-brush', 'heart']); }); });
  const guy = someGuy(store.get().season); void k.join(guy.look, guy.outfit, [-2.6, -1.35], 170, (q) => { crowd.push(q); });
  let chat = 8; p.each((dt) => { if (k.busy() || (chat -= dt) > 0) return; chat = 10 + Math.random() * 8; const q = crowd[0]; if (q) w.say(q, [['s-mx-frame', 'heart'], ['s-mx-brush', 's-wow'], ['s-mx-vase']][Math.floor(Math.random() * 3)]!); });
};
export default code;
