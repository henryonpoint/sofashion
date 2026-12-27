import * as THREE from 'three';
import { sfx, tone } from '../audio/sfx';
import { ART_COST, artItem, freeSlot, withPainting } from '../game/painting';
import type { Part } from '../game/types';
import { store } from '../store';
import { EH, EW, INKS, keepable, pour, stamp, stroke, SIZES, type Brush, type Stamp } from '../view/easel';
import { sendHome } from './deliver';
import type { Person } from './person';
import { Ctl, type shopkit } from './shopkit';
import type { Place, World } from './world';

export type Tool = { k: 'brush'; b: Brush } | { k: 'stamp'; s: Stamp } | { k: 'pour' };
export interface ArtState { phase: 'paint' | 'frame' | 'over' | 'done'; tool: Tool; ink: string; size: number; undo: number; frame: number; full: boolean; home: boolean }
export interface ArtCtl { s: Ctl<ArtState>; pick(p: Partial<Pick<ArtState, 'tool' | 'ink' | 'size'>>): void; undo(): void; blank(): void; cost(): number; toFrame(on: boolean): void; frame(n: number): void; take(slot?: number): boolean; again(): void; stop(): void }
/** What is on the canvas before she begins: a picture to change, or outlines that stay on top of her colors. */
export interface Start { under?: HTMLCanvasElement; lines?: HTMLCanvasElement }
const W = 0.8; const H = 1.0; const FRAME = [['#c99a62', '#e2bd8a'], ['#d9a33f', '#f4d27c'], ['#fbf7ef', '#e2d8c6'], ['#2c2833', '#5a5466'], ['#e9849c', '#f7bcc8'], ['#2f6fb8', '#7fb0e4']] as const;

/** An easel she can paint at, in the art shop and in the museum: brushes, a frame, and home it goes. `at` is the middle of the canvas. Returns what begins it. */
export function paintAt(w: World, p: Place, k: ReturnType<typeof shopkit>, AT: { x: number; y: number; z: number }, o: { /** Who is happy about a finished picture. */ crowd: () => Person[] }): (on?: Start) => void {
  const { fx, root } = k;
  const s = new Ctl<ArtState>({ phase: 'paint', tool: { k: 'brush', b: 'paint' }, ink: INKS[2], size: 1, undo: 0, frame: 1, full: false, home: false }); const cv = k.canvas(EW, EH); const x = cv.x; let start: Start | undefined; const lines = (): void => { if (!start?.lines) return; x.save(); x.globalCompositeOperation = 'multiply'; x.drawImage(start.lines, 0, 0); x.restore(); }; const white = (): void => { x.fillStyle = '#fffdf6'; x.fillRect(0, 0, EW, EH); if (start?.under) x.drawImage(start.under, 0, 0); lines(); cv.redraw(); }; white(); const sheet = k.sheet(cv, W, H); sheet.position.set(AT.x, AT.y, AT.z); root.add(sheet); k.keep(sheet);
  const back: HTMLCanvasElement[] = []; const mark = (): void => { let c = back.length >= 8 ? back.shift()! : document.createElement('canvas'); c.width = EW; c.height = EH; c.getContext('2d')!.drawImage(cv.c, 0, 0); back.push(c); s.set({ undo: back.length }); }; const forget = (): void => { for (const c of back.splice(0)) c.width = c.height = 1; s.set({ undo: 0 }); }; p.leave(forget);
  let wet = false; let last: [number, number] | null = null; let hiss = 0;
  /** Where on the canvas a finger is, also a little outside of it. */
  const where = (q: Parameters<typeof w.aim>[0]): [number, number] | null => { const r = w.aim(q).ray; const t = (AT.z - r.origin.z) / r.direction.z; if (!(t > 0)) return null; const a = r.origin.clone().addScaledVector(r.direction, t); return [(a.x - AT.x + W / 2) / W * EW, (AT.y + H / 2 - a.y) / H * EH]; }; const inside = (a: readonly [number, number]): boolean => a[0] > -24 && a[1] > -24 && a[0] < EW + 24 && a[1] < EH + 24;
  const drop = (at: [number, number]): void => { const { tool, ink, size } = s.get(); if (tool.k === 'pour') { pour(x, ink, at); sfx.splash(); } else if (tool.k === 'stamp') { stamp(x, tool.s, ink, SIZES[size]! * 1.9 + 6, at, tool.s === 'square' || tool.s === 'moon' ? 0 : (Math.random() - 0.5) * 0.3); sfx.pop(); } lines(); cv.redraw(); };
  const tip = k.make([{ s: 'cyl', d: [0.012, 0.34], p: [0, 0.07, 0], c: '#d3a067', n: 8 }, { s: 'cyl', d: [0.016, 0.05], p: [0, 0.04, 0], c: '#c9c2d6', n: 10 }, { s: 'cone', d: [0.018, 0.06], p: [0, -0.01, 0], c: '#5a4a3a', n: 10, e: [180, 0, 0] }]); tip.visible = false; tip.rotation.set(0.75, 0, -0.5);
  p.each((dt) => { if (wet) { lines(); cv.redraw(); wet = false; } if (last && k.busy() === 'paint') { tip.visible = s.get().tool.k === 'brush'; tip.position.set(AT.x - W / 2 + last[0] / EW * W, AT.y + H / 2 - last[1] / EH * H, AT.z + 0.01); hiss -= dt; if (hiss < 0) { hiss = 0.13; tone(320 + Math.random() * 160, 260, 0.09, 0.018, 'triangle'); } if (w.me.doll.pose === 'idle') w.me.act('work', 0.6); } else tip.visible = false; });
  const near = (): void => { w.me.put([AT.x - 0.86, AT.z + 0.274], 52); w.focus = { at: new THREE.Vector3(AT.x - 0.06, AT.y + 0.075, AT.z), tall: 1.3, wide: 1.02, pitch: 2 }; };
  let frame: THREE.Group | null = null; const border = (n: number): void => { k.drop(frame); const [a, b] = FRAME[n]!; const t = 0.07; const parts: Part[] = [...([-1, 1] as const).flatMap((q): Part[] => [{ s: 'box', d: [t, H + t * 2, 0.05], p: [q * (W + t) / 2, -(H + t * 2) / 2, 0], c: a, r: 0.01, f: 'woody' }, { s: 'box', d: [0.012, H, 0.01], p: [q * (W / 2 - 0.002), -H / 2, 0.026], c: b }]), ...([-1, 1] as const).flatMap((q): Part[] => [{ s: 'box', d: [W, t, 0.05], p: [0, q * (H + t) / 2 - t / 2, 0], c: a, r: 0.01, f: 'woody' }, { s: 'box', d: [W, 0.012, 0.01], p: [0, q * (H / 2 - 0.002) - 0.006, 0.026], c: b }])]; frame = k.make(parts); frame.position.set(AT.x, AT.y, AT.z + 0.012); grow = 0; }; let grow = 1; p.each((dt) => { if (grow < 1 && frame) { grow = Math.min(1, grow + dt * 3.4); frame.scale.setScalar(1 + (1 - grow) ** 2 * 0.35); } });
  const cost = (): number => (store.get().free || !store.get().done.includes('art:first') ? 0 : ART_COST);
  const hung = (item: string): boolean => Object.values(store.get().rooms).some((r) => r.items.some((i) => i.item === item || i.pack?.some((q) => q.item === item)));
  const ctl: ArtCtl = {
    s, cost, pick: (q) => { s.set(q); sfx.tap(); }, undo: () => { const c = back.pop(); if (!c) return; x.drawImage(c, 0, 0); c.width = c.height = 1; cv.redraw(); s.set({ undo: back.length }); sfx.undo(); }, blank: () => { mark(); white(); sfx.whoosh(); },
    toFrame: (on) => { if (on) { border(s.get().frame); s.set({ phase: 'frame', full: false }); sfx.snap(); w.focus = { at: new THREE.Vector3(AT.x - 0.1, AT.y + 0.05, AT.z), tall: 1.55, wide: 1.25, pitch: 3, ease: 4 }; } else { k.drop(frame); frame = null; s.set({ phase: 'paint' }); near(); sfx.tap(); } }, frame: (n) => { s.set({ frame: n }); border(n); sfx.snap(); fx.burst([AT.x, AT.y + 0.4, AT.z + 0.1], { n: 10, up: 1, out: 1, size: 0.05, cols: [...FRAME[n]!] }); },
    take: (over) => {
      const c = cost(); if (store.get().coins < c) { sfx.nope(); return false; } const slot = over ?? freeSlot(store.get().paintings); if (slot < 0) { s.set({ phase: 'over' }); sfx.tap(); return true; } const pic = keepable(cv.c); if (!pic) { sfx.nope(); return false; }
      if (c) store.set({ coins: store.get().coins - c }); store.set({ paintings: withPainting(store.get().paintings, slot, pic) }); if (store.once('art:first')) store.earn(0, 1); const item = artItem(slot); const there = hung(item); s.set({ phase: 'done', home: there }); if (!there) void sendHome(item, s.get().frame).then((ok) => { if (!ok) s.set({ full: true }); });
      forget(); sfx.star(); sfx.applause(); fx.burst([AT.x, 1.9, AT.z + 0.2], { n: 44, up: 2.8, out: 1.8, secs: 1.8 }); w.me.put([AT.x - 0.82, AT.z + 0.354], 18); w.me.act('cheer', 2.4); w.focus = { at: new THREE.Vector3(AT.x - 0.32, 1.22, AT.z), tall: 1.95, wide: 1.6, pitch: 5, ease: 4 }; for (const q of o.crowd()) { q.act('cheer', 2.2); w.say(q, ['s-wow', 's-mx-frame', 'heart']); } return true;
    },
    again: () => { k.drop(frame); frame = null; white(); forget(); s.set({ phase: 'paint', full: false }); near(); }, stop: () => { if (!k.end('paint')) return; last = null; if (s.get().phase === 'done') white(); k.drop(frame); frame = null; s.set({ phase: 'paint', full: false }); if (start) { start = undefined; forget(); white(); } },
  };
  /** Sit down to paint, on a white canvas or on something that is there already. */
  const begin = (on?: Start): void => {
    if (on || start) { start = on; forget(); white(); } k.begin('paint'); near(); w.sheet('artshop', ctl); w.grab = {
      down: (q) => { const a = where(q); const st = s.get(); if (st.phase !== 'paint' || !a || !inside(a)) { last = null; return true; } if (st.tool.k !== 'brush') { last = null; return true; } mark(); last = a; hiss = 0; stroke(x, st.tool.b, st.ink, SIZES[st.size]!, a, a); wet = true; return true; },
      drag: (q) => { const st = s.get(); if (!last || st.tool.k !== 'brush') return; const a = where(q); if (!a) return; stroke(x, st.tool.b, st.ink, SIZES[st.size]!, last, a); last = a; wet = true; }, up: () => { last = null; },
      tap: (q) => { const st = s.get(); const a = where(q); if (st.phase === 'paint' && st.tool.k !== 'brush' && a && inside(a)) { mark(); drop(a); } last = null; return true; },
    };
  };
  return begin;
}
