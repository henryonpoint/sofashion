import * as THREE from 'three';
import { sfx, tone } from '../audio/sfx';
import { History } from '../game/commands';
import { kit, someGuy } from '../game/guys';
import { perch } from '../game/holidays';
import type { Look } from '../game/look';
import type { Outfit } from '../game/outfit';
import { colorsOf, fitDraft, herPieces, materials, MAX_PIECES, toItem, type Piece, type PieceDraft, type PieceKind } from '../game/pieces';
import { FEELS, judge, served, showKey, useOf, wishOf, type Wish } from '../game/pieces-clients';
import '../game/pieces-build';
import { STARTERS, surprisePiece } from '../game/pieces-ideas';
import { stepsFor, type Step } from '../game/pieces-make';
import type { ItemDef, Part } from '../game/types';
import { MAX_PHOTOS } from '../game/save';
import { store } from '../store';
import { buildProp, ITEMS } from '../view/build';
import { calm } from '../view/calm';
import { drawPiecesWith } from '../view/piecepic';
import { chatter, shop } from '../world/atelier';
import { detail } from '../world/lod';
import { sendHome } from '../world/parcel';
import type { Person } from '../world/person';
import type { PlaceCode } from '../world/world';

export type Phase = 'start' | 'edit' | 'make' | 'done' | 'client' | 'loved' | 'pick' | 'show';
export const SETS = [{ id: 'studio', name: 'Studio' }, { id: 'sunny', name: 'Sunny room', wall: '#f3cda0', low: '#fff6e8', floor: '#d9a873', cloth: '#fff3dc' }, { id: 'green', name: 'Green room', wall: '#8fa88c', low: '#7d977b', floor: '#b67f4e', cloth: '#f7ead2' }, { id: 'dusk', name: 'Evening room', wall: '#5d3a4e', low: '#4d2f42', floor: '#8a5a3a', cloth: '#d98c7a' }] as const;
export interface StudioState {
  phase: Phase; draft: PieceDraft; /** The design she is changing, or null for a new one. */ id: string | null; made: Piece | null; undo: boolean; redo: boolean; view: number;
  brief: Wish | null; steps: Step[]; step: number; sent: string; trying: boolean; love: { hearts: number; coins: number; tint: boolean; feel: boolean } | null; photo: string; full: boolean; launched: { name: string; coins: number } | null; need: number;
}
/** Where the piece is in the picture, in pixels of the canvas, and how many pixels a meter is. */
export interface Edges { l: number; r: number; t: number; b: number; m: number }
export interface Studio {
  get(): StudioState; sub(f: () => void): () => void; track: ((e: Edges | null) => void) | null;
  begin(d: PieceDraft, id?: string | null): void; blank(k: PieceKind): void; change(d: PieceDraft, live?: boolean): void; keep(): void; undo(): void; redo(): void; view(): void; phase(p: Phase): void;
  make(): void; stepDone(): void; working(k: number): void; skip(): void; save(): void; home(): void; sit(): void; fits(): number; price(): number;
  accept(): void; other(): void; present(p: Piece): void; launch(ids: string[], name: string): void; album(): void; stop(): void;
}
const HUB = new THREE.Vector3(-0.6, 0.15, 0.15); const SET = new THREE.Vector3(0, 0, -40);
const GIRLS: [Partial<Look>, string[]][] = [[{ skin: 3, hair: 6, hairCol: 5, fringe: 2, eyeCol: 3 }, ['cozy-sweater:1', 'wide-trousers:0', 'ballet-flats:0']], [{ skin: 9, hair: 8, hairCol: 1, fringe: 0, eyeCol: 1 }, ['party-dress:1', 'ankle-boots:0']], [{ skin: 6, hair: 3, hairCol: 2, fringe: 1, eyeCol: 2 }, ['stripe-tee:1', 'wide-trousers:1', 'high-tops:0']], [{ skin: 1, hair: 11, hairCol: 12, fringe: 0, eyeCol: 4 }, ['puff-top:1', 'leggings:0', 'ballet-flats:0', 'round-shades:0']], [{ skin: 12, hair: 5, hairCol: 1, fringe: 3, eyeCol: 1 }, ['puff-top:0', 'wide-trousers:0', 'ballet-flats:0', 'hoop-earrings:0']]];
const RAW = { soft: { c: '#f3ead8', f: 'linen' as const }, hard: { c: '#e6cda4', f: 'wood' as const } };
const BOX = (w: number, h: number, d: number, x: number, y: number, z: number, c: string, more: Partial<Part> = {}): Part => ({ s: 'box', d: [w, h, d], p: [x, y, z], c, r: 0, ...more } as Part);
let lastKind = 0;

const code: PlaceCode = (w, p) => {
  const s = shop(w, p); const { fx, root } = s; drawPiecesWith(w.stage.renderer); const prop = (id: string): THREE.Object3D | undefined => p.built.props.get(id); const hub = new THREE.Group(); root.add(hub); let thing: THREE.Group | null = null; let stand: THREE.Group | null = null; let glow: THREE.Group | null = null; let def: ItemDef | null = null; const box = new THREE.Box3(); const size = new THREE.Vector3(1, 1, 1);
  const first = STARTERS[lastKind++ % STARTERS.length]!; const none = (): StudioState => ({ phase: 'start', draft: fitDraft(first)!, id: null, made: null, undo: false, redo: false, view: 0, brief: null, steps: [], step: 0, sent: '', trying: false, love: null, photo: '', full: false, launched: null, need: 0 });
  let st = none(); const subs = new Set<() => void>(); const hist = new History<PieceDraft>(); let before: PieceDraft | null = null; let on = false; let turn = -0.45; let vel = 0; let grow = 1; let still = 0; let weave = 1; const set = (n: Partial<StudioState>): void => { st = { ...st, ...n }; for (const f of [...subs]) f(); };

  // ---- the piece on the turntable, or in a room ----
  const free = (o: THREE.Object3D | null): void => { o?.traverse((m) => { if (m instanceof THREE.Mesh) m.geometry.dispose(); }); o?.removeFromParent(); };
  const put = (d: PieceDraft, quiet = false): void => {
    free(thing); free(stand); free(glow); stand = glow = null; def = toItem({ ...d, id: 'pc-draft', name: '' }); const o = buildProp({ parts: def.parts, col: colorsOf(d) }); box.setFromObject(o); box.getSize(size); const inRoom = st.view > 0; const extra: Part[] = []; let y = 0; let z = 0; const H = 2.8; const Zw = -1.9;
    if (def.place === 'small') { const c = inRoom ? '#8a5a36' : '#fff6e8'; extra.push({ s: 'cyl', d: [0.3, 0.04], p: [0, 0.48, 0], c, n: 28, ...(inRoom ? { f: 'woodx' } : {}) } as Part, { s: 'cyl', d: [inRoom ? 0.03 : 0.24, 0.48], p: [0, 0, 0], c, n: 24 } as Part, { s: 'cyl', d: [0.2, 0.02], p: [0, 0, 0], c, n: 24 } as Part); y = 0.52; }
    else if (def.place === 'hang') { y = inRoom ? H : Math.max(1.9, 0.35 - box.min.y); if (!inRoom) extra.push({ s: 'cyl', d: [0.3, 0.03], p: [-0.62, 0, -0.1], c: '#d9b36a', n: 24, f: 'metal' } as Part, { s: 'tube', d: [0.022], pts: [[-0.62, 0.02, -0.1], [-0.62, y - 0.22, -0.1], [-0.45, y + 0.02, -0.06], [0, y + 0.02, 0]], c: '#d9b36a', n: 14, f: 'metal' } as Part); else extra.push(BOX(9, 0.2, 0.22, 0, H, 0, '#8a5a36', { f: 'woodx' }), { s: 'cyl', d: [0.5, 0.05], p: [0, 0.7, 0], c: '#fff6e8', n: 32 } as Part, { s: 'cyl', d: [0.05, 0.7], p: [0, 0, 0], c: '#d9b36a', n: 12 } as Part, { s: 'cyl', d: [0.3, 0.03], p: [0, 0, 0], c: '#d9b36a', n: 24 } as Part); }
    else if (def.place === 'wall') { const mid = (box.min.y + box.max.y) / 2; if (inRoom) { y = 1.62 - mid; z = Zw - box.min.z; extra.push(BOX(1.3, 0.05, 0.36, 0, 0.78, Zw + 0.2, '#8a5a36', { f: 'woodx' }), BOX(0.05, 0.78, 0.3, -0.58, 0, Zw + 0.2, '#8a5a36'), BOX(0.05, 0.78, 0.3, 0.58, 0, Zw + 0.2, '#8a5a36')); } else { y = 0.36 - box.min.y; const bw = Math.max(1.0, size.x + 0.3); const bh = size.y + 0.66; z = -box.min.z + 0.03; extra.push(BOX(bw, bh, 0.05, 0, 0.08, 0, '#f3e3cf'), BOX(bw + 0.1, 0.05, 0.09, 0, bh + 0.06, 0, '#c98f5a', { f: 'woodx' }), BOX(0.05, bh + 0.1, 0.09, -bw / 2 - 0.02, 0, 0, '#c98f5a'), BOX(0.05, bh + 0.1, 0.09, bw / 2 + 0.02, 0, 0, '#c98f5a'), BOX(bw + 0.1, 0.05, 0.6, 0, 0, 0, '#c98f5a')); } }
    else if (inRoom && ['sofa', 'bed', 'cabinet', 'shelf'].includes(d.kind)) z = Zw + 0.1 - box.min.z; else if (inRoom && d.kind === 'mirror') z = Zw + 0.3 - box.min.z;
    const g = new THREE.Group(); o.position.set(0, y, z); g.add(o); hub.position.copy(inRoom ? SET : HUB); hub.add(g); thing = g; if (extra.length) { stand = buildProp({ parts: extra }); g.add(stand); } box.translate(new THREE.Vector3(0, y, z)); if (!quiet) grow = 0;
  };
  /** Twice round on her heels, skirt or no skirt. */
  const twirl = (q: Person): void => { const from = q.ry * 180 / Math.PI; q.put([q.x, q.z], from); q.act('model', 2.2); s.play(1.7, (k) => { if (!q.sitting) q.ry = (from + 720 * (k * k * (3 - 2 * k))) * Math.PI / 180; }); };
  /** What a client does with a piece they love: sit in the chair, try the bed, switch the lamp on, twirl for the mirror. */
  const enjoy = (q: Person, piece: Piece): void => {
    const here = (): boolean => on && st.phase === 'loved' && st.made?.id === piece.id && client === q; if (!here() || !def) return; const r = def.seats?.[0]; const k = piece.kind; const to = (o: Person): void => { o.face(HUB.x, HUB.z + 0.2); };
    if (r) {
      lead = 0; if (size.x > 1.6) w.me.put([HUB.x - size.x / 2 - 0.22, HUB.z + 0.35], 40); to(w.me); s.later(0.7, () => { if (!here() || !def) return; turn = 0; const a = perch(def, r); q.sit([HUB.x + a[0], HUB.y + a[1], HUB.z + a[2]], r.ry ?? 0, r.pose ?? 'sit'); grow = 0; sfx.pop(); fx.burst([HUB.x + a[0], HUB.y + a[1] + 0.9, HUB.z + a[2] + 0.5], { n: 18, up: 1.6, out: 1, cols: ['#ff8fb8', '#ffd0e2', '#ffd95e'] }); w.say(q, r.pose === 'lie' ? ['ws-nap', 'heart'] : ['heart', 'heart', 'heart'], 4); w.me.act('cheer', 3); sfx.giggle(); });
    } else if (k === 'lamp') {
      to(q); q.act('hold', 1); s.later(0.8, () => { if (!here()) return; sfx.ding(); free(glow); const c = box.getCenter(new THREE.Vector3()); glow = buildProp({ parts: [{ s: 'halo', d: [1.5, 1.5], p: [0, 0, 0.35], c: '#ffdf9a', g: 'halo', n: 20 } as Part] }); glow.position.set(HUB.x, HUB.y + box.max.y - Math.min(0.2, c.y * 0.2), HUB.z); root.add(glow); w.say(q, ['s-wow', 'heart'], 3.4); q.act('cheer', 3); w.me.act('cheer', 3); });
    } else if (k === 'mirror' || k === 'rug') {
      if (k === 'rug') q.put([HUB.x + 0.25, HUB.z + 0.1], 0); twirl(q); sfx.whoosh(); w.me.act('cheer', 3); s.later(2.6, () => { if (here()) { q.act('cheer', 2); w.say(q, ['s-wow', 'heart'], 3); } });
    } else { lead = 0; to(q); q.act('hold', 1.6); s.later(1.6, () => { if (!here()) return; twirl(q); w.me.act('cheer', 3); w.say(q, ['heart', 's-wow'], 3.4); sfx.giggle(); }); }
  };
  let sets: { i: number; o: THREE.Group } | null = null;
  // The floor goes on toward her while she looks from close by, so there is no edge in the picture.
  const more = ((): THREE.Object3D | null => { const f = root.children.find((o) => o instanceof THREE.Mesh && Math.abs(o.rotation.x + Math.PI / 2) < 0.01); if (!f || !p.def.room) return null; const c = f.clone(); c.position.z += p.def.room.d; c.position.y += 0.002; c.visible = false; root.add(c); return c; })();
  const dress = (): void => {
    const v = SETS[st.view]!; if (sets && sets.i !== st.view) { free(sets.o); sets = null; } if (!('wall' in v) || sets) return; const k = st.draft.kind; const g = new THREE.Group(); g.position.copy(SET);
    const shell = buildProp({ parts: [BOX(9, 0.06, 6, 0, -0.06, 0.6, v.floor, { f: 'woodx' }), BOX(9, 3.4, 0.1, 0, 0, -1.95, v.wall), BOX(9, 0.82, 0.04, 0, 0, -1.89, v.low), BOX(9, 0.06, 0.08, 0, 0.8, -1.88, v.low), BOX(9, 0.14, 0.07, 0, 0, -1.87, '#fff6e8'), BOX(9, 0.16, 0.16, 0, 2.78, -1.84, '#fff6e8'), ...[-1, 1].flatMap((q) => [BOX(1.1, 1.6, 0.05, q * 2.9, 0.92, -1.88, '#fff6e8'), BOX(0.96, 1.46, 0.03, q * 2.9, 0.99, -1.85, i3(st.view), { g: 'glow' }), BOX(0.03, 1.46, 0.05, q * 2.9, 0.99, -1.83, '#fff6e8'), BOX(0.96, 0.03, 0.05, q * 2.9, 1.7, -1.83, '#fff6e8'), ...[-1, 1].map((e) => BOX(0.24, 2.35, 0.1, q * 2.9 + e * 0.68, 0.08, -1.78, v.cloth, { r: 0.04, f: 'linen' })), { s: 'cyl', d: [0.015, 1.8], p: [q * 2.9 - 0.9, 2.45, -1.76], e: [0, 0, -90], c: '#d9b36a', n: 6 } as Part])] }); g.add(shell);
    const near = (use: string, x: number, z: number, y = 0, ry = 0): void => { if (!ITEMS[use]) return; const o = buildProp({ use, col: 0 }); o.position.set(x, y, z); o.rotation.y = ry; g.add(o); }; const half = st.draft.w / 200; const V = st.view; const back = ['sofa', 'bed', 'cabinet'].includes(k); const seat = k === 'armchair' || k === 'chair' || k === 'stool';
    if (k !== 'rug') near(V === 2 ? 'quiet-rug' : V === 3 ? 'persian-rug' : 'coast-rug', 0, back ? 0.55 : 0.1); if (V === 3) near('mid-floor-lamp', half + 0.42, back ? -1.45 : -1.2); else near(V === 2 ? 'sc-rubber-plant' : 'monstera', half + 0.45, back ? -1.4 : -1.15);
    if (back && st.draft.h < 150) near(V === 1 ? 'dune-sea-canvas' : V === 2 ? 'quiet-art' : 'mid-art', 0, -1.86, Math.max(1.05, st.draft.h / 100 + 0.22)); if (seat) { near('side-table', -half - 0.34, -0.25); near(V === 1 ? 'poster-riviera' : V === 2 ? 'dune-arch-print' : 'mid-art', 0, -1.86, 1.15); } if (['table', 'coffee', 'rug', 'lamp'].includes(k)) near('quiet-sofa', 0, -1.35);
    root.add(g); sets = { i: st.view, o: g };
  };
  const i3 = (v: number): string => ['', '#d4efff', '#e4f6e0', '#8a7fc4'][v]!;
  const look = (): void => {
    const room = st.view > 0; const o = room ? SET : HUB; const c = box.getCenter(new THREE.Vector3()); const edit = st.phase === 'edit'; const k = edit ? 1.36 : 1.3; const h = Math.max(size.y * k * 1.08 + (st.draft.kind === 'rug' ? size.z * 0.62 : size.z * 0.22), 0.95) + (st.trying ? 0.5 : 0); const across = Math.max(1.15, Math.hypot(size.x, size.z * 0.5) * k + (edit ? 0.2 : 0));
    w.focus = { at: new THREE.Vector3(o.x + (room ? c.x : 0), o.y + c.y + (st.trying ? 0.2 : 0), o.z + (room ? c.z : 0)), tall: room ? h * 1.18 : h, wide: room ? across * 1.12 : across, pitch: st.draft.kind === 'rug' ? 36 : 14, ease: 6 };
  };
  const show = (quiet = false): void => { dress(); put(st.draft, quiet); look(); };
  const raw = (): PieceDraft => { const d = st.draft; const done = new Set(st.steps.slice(0, st.step).flatMap((q) => q.show)); return { ...d, dye: d.dye.map((q, i) => (done.has(i) || st.step >= st.steps.length ? q : ['velvet', 'linen', 'boucle', 'plush', 'leather', 'floral', 'stripe', 'gingham', 'cabana', 'plaid'].includes(q.f ?? '') || q.f?.startsWith('mine-') ? { ...RAW.soft } : { ...RAW.hard })) }; };
  const corner = new THREE.Vector3(); const track = (): void => {
    if (!ctl.track) return; if (!thing || st.phase !== 'edit') { ctl.track(null); return; } const c = w.stage.canvas; const W = c.clientWidth; const H = c.clientHeight; const e: Edges = { l: 1e9, r: -1e9, t: 1e9, b: -1e9, m: 0 }; hub.updateMatrixWorld(true);
    for (let i = 0; i < 8; i++) { corner.set(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).applyMatrix4(thing.matrixWorld).project(w.cam); const x = (corner.x + 1) / 2 * W; const y = (1 - corner.y) / 2 * H; e.l = Math.min(e.l, x); e.r = Math.max(e.r, x); e.t = Math.min(e.t, y); e.b = Math.max(e.b, y); }
    const a = corner.set(hub.position.x, hub.position.y, hub.position.z).project(w.cam).y; const b = corner.set(hub.position.x, hub.position.y + 1, hub.position.z).project(w.cam).y; e.m = Math.max(20, (b - a) / 2 * H); ctl.track(e);
  };
  let small: boolean | null = null;
  p.each((dt, t) => {
    // On a phone held sideways she is small in this wide room, and everybody is in the picture: then her simpler shape is enough.
    const low = !on && w.stage.canvas.clientHeight < 500 && w.stage.canvas.clientWidth > w.stage.canvas.clientHeight; if (low !== small) { small = low; detail(w.me.doll.group, !low, 0.6); }
    grow = Math.min(1, grow + dt * 3); if (thing) { const e = 1 + Math.sin(grow * 9) * (1 - grow) * 0.12; thing.scale.set((2 - e) * weave, e, 2 - e); } if (more) more.visible = on; const away = on && st.view > 0; for (const q of p.people) q.doll.group.visible = !away && !(on && st.phase === 'show'); w.me.doll.group.visible = !away || st.trying; vel *= Math.exp(-dt * 3); still += dt; const front = on && (st.trying || st.view > 0);
    if (on && st.phase === 'loved') { turn += (lead - turn) * Math.min(1, dt * 5); } else if (on && st.phase === 'make') { turn += vel * dt; if (still > 2) turn += (-0.4 + Math.sin(t * 0.5) * 0.25 - turn) * Math.min(1, dt * 2); } else if (front && vel < 0.01 && st.trying) turn += -Math.atan2(Math.sin(turn), Math.cos(turn)) * Math.min(1, dt * 9); else turn += vel * dt + (calm() || (on && (st.phase === 'edit' ? still < 5 || st.view > 0 : st.view > 0)) ? 0 : dt * 0.2); hub.rotation.y = turn; const tb = prop('table'); if (tb && st.view === 0) tb.rotation.y = turn; track();
    for (const [id, a] of [['radio', 0]] as const) { const o = prop(id); if (o && radio > 0) { radio -= dt; o.scale.set(1 + Math.sin(t * 14) * 0.03, 1 - Math.sin(t * 14) * 0.04 + a, 1); } }
  });
  let radio = 0; let lead = -0.3;
  // The turntable is a step: whoever stands on it stands higher.
  p.ground((x, z) => (Math.hypot(x - HUB.x, z - HUB.z) < 1.7 ? HUB.y : 0)); p.leave(() => { w.me.doll.group.visible = true; detail(w.me.doll.group, true); free(thing); free(glow); free(sets?.o ?? null); freeShow(); w.hidePins(false); });

  // ---- what the panel can do ----
  const start = (phase: Phase): void => { on = true; still = 9; w.hidePins(true); w.me.put([1.55, 1.75], 215); set({ ...none(), phase, brief: st.brief }); show(true); w.sheet('workshop', ctl); w.grab = { down: () => true, drag: (_q, dx) => { if (st.trying || st.phase === 'loved' || st.phase === 'show' || st.phase === 'client') return; still = 0; turn += dx * 0.012; vel = dx * 0.25; }, up: () => {}, tap: () => { if (thing && st.phase !== 'client') { grow = 0; sfx.tap(); } return true; } }; };
  const up = (): void => { if (!st.trying && st.phase !== 'loved') return; w.me.stand(); if (client && st.phase === 'loved') seat(client); w.me.put([1.55, 1.75], 215); set({ trying: false }); look(); };
  const finish = (): void => {
    weave = 1; turn = -0.45; vel = 0; still = 0; const piece = store.piece(st.draft, st.id ?? ''); if (!piece) { set({ phase: 'edit', full: true }); return; } store.once('ws:first'); set({ phase: 'done', made: piece, draft: fitDraft(piece)!, id: piece.id, step: st.steps.length, sent: '' }); put(st.draft); look(); sfx.star(); sfx.sparkle(); fx.burst([hub.position.x, hub.position.y + box.max.y * 0.8, hub.position.z + 0.6], { n: 40, up: 3, out: 1.6, secs: 1.6 }); w.me.act('cheer', 2.2); for (const q of crew) if (!q.sitting) q.act('cheer', 2);
  };
  const ctl: Studio = {
    get: () => st, sub: (f) => { subs.add(f); return () => { subs.delete(f); }; }, track: null,
    begin: (d, id = null) => { const n = fitDraft(d)!; hist.clear(); before = null; turn = -0.45; still = 0; set({ phase: 'edit', draft: n, id, made: null, undo: false, redo: false, view: 0, full: false, need: 0 }); show(); sfx.pop(); },
    blank: (k) => { const s0 = STARTERS.find((q) => q.kind === k); let d = s0 && !st.brief ? s0 : surprisePiece(k); for (let i = 0; st.brief && i < 12 && judge(fitDraft(d)! as Piece, st.brief).hearts > 1; i++) d = surprisePiece(k); ctl.begin(d); }, // for a client the first idea is never quite right yet
    change: (d, live = false) => { if (d.kind === 'shelf' && d.o.n !== st.draft.o.n) d = { ...d, h: Math.max(d.h, +d.o.n! * 27) }; /* more shelves need a taller frame */ const n = fitDraft(d); if (!n || JSON.stringify(n) === JSON.stringify(st.draft)) return; before ??= st.draft; const re = sets && n.kind !== st.draft.kind; if (re) { free(sets!.o); sets = null; } set({ draft: n, need: 0 }); show(live); if (!live) ctl.keep(); },
    keep: () => { if (before && JSON.stringify(before) !== JSON.stringify(st.draft)) hist.push(before); before = null; set({ undo: hist.canUndo, redo: hist.canRedo }); },
    undo: () => { ctl.keep(); const d = hist.undo(st.draft); if (!d) return; sfx.undo(); set({ draft: d, undo: hist.canUndo, redo: hist.canRedo }); show(); }, redo: () => { const d = hist.redo(st.draft); if (!d) return; sfx.pop(); set({ draft: d, undo: hist.canUndo, redo: hist.canRedo }); show(); },
    view: () => { sfx.whoosh(); set({ view: (st.view + 1) % SETS.length }); turn = st.view ? 0 : -0.45; vel = 0; show(true); w.focus!.ease = 40; s.later(0.3, () => { if (w.focus) w.focus.ease = 6; }); },
    phase: (q) => { up(); freeShow(); if (q === 'start') st = { ...st, view: 0, brief: null }; set({ phase: q, photo: '', launched: null, love: null, id: null, made: null }); if (q === 'start') { show(true); } else if (q === 'client') seeClient(); else look(); },
    price: () => (st.brief || store.get().free ? 0 : materials(st.draft, !store.did('ws:first'))), fits: () => MAX_PIECES - herPieces(store.get().pieces).length,
    make: () => { if (st.phase !== 'edit') return; ctl.keep(); if (!st.id && ctl.fits() < 1) { set({ full: true }); sfx.nope(); return; } const cost = ctl.price(); if (store.get().coins < cost) { set({ need: cost - store.get().coins }); sfx.nope(); return; } if (cost) { store.earn(-cost); sfx.coin(); } turn = -0.45; vel = 0; set({ phase: 'make', view: 0, steps: stepsFor(st.draft), step: 0 }); if (st.draft.kind === 'rug') weave = 0.06; dress(); put(raw()); look(); },
    working: (k) => { if (st.steps[st.step]?.move === 'weave') weave = Math.max(0.06, k); if (Math.random() < 0.3) fx.burst([hub.position.x + (Math.random() - 0.5) * size.x, hub.position.y + box.max.y * 0.6, hub.position.z + 0.5], { n: 2, up: 0.8, out: 0.5, fall: 2, size: 0.06, secs: 0.7, cols: ['#f3d9ae', '#fff3dc', '#e8c08a'] }); },
    stepDone: () => { if (st.phase !== 'make') return; set({ step: st.step + 1 }); weave = 1; if (st.step >= st.steps.length) { finish(); return; } put(raw()); sfx.ding(); fx.burst([hub.position.x, hub.position.y + box.max.y * 0.7, hub.position.z + 0.6], { n: 16, up: 2, out: 1 }); const q = crew[st.step % 2]; if (q) q.act('cheer', 1.4); },
    skip: () => { if (st.phase !== 'make') return; sfx.sparkle(); finish(); }, save: () => { ctl.keep(); finish(); },
    home: () => { const m = st.made; if (!m || st.sent) return; set({ sent: '…' }); void sendHome([{ item: m.id, col: 0 }]).then((h) => { sfx.sparkle(); set({ sent: h.name }); }); },
    sit: () => { if (st.trying) { up(); return; } const r = def?.seats?.[0]; if (!def || !r) return; const y = box.min.y; turn = 0; set({ trying: true }); const q = perch(def, r); w.me.sit([hub.position.x + q[0], hub.position.y + q[1] + Math.max(0, y > 0.3 ? y : 0), hub.position.z + q[2]], r.ry ?? 0, r.pose ?? 'sit'); look(); sfx.giggle(); w.say(w.me, ['heart'], 1.8); },
    accept: () => { const b = wish; set({ brief: b }); ctl.blank(b.kind); }, other: () => { sfx.pop(); skipped++; void nextClient().then(() => { if (st.phase === 'client') seeClient(); }); },
    present: (piece) => {
      const j = judge(piece, wish); const q = client; up(); lead = -0.3; set({ phase: 'loved', draft: fitDraft(piece)!, made: piece, id: null, brief: wish, view: 0, love: j }); dress(); put(st.draft); turn = -0.3; look(); // Room above the heads for what they say
      w.focus!.tall = Math.max(2.65, w.focus!.tall * 1.15); w.focus!.wide = Math.max(2.7, size.x + 1.15); w.focus!.at.y = Math.max(1.16, w.focus!.at.y); w.focus!.pitch = 14; if (!q) return;
      const x = Math.min(1.3, size.x / 2 + (size.x > 1.6 ? -0.25 : 0.32)); const z = size.x > 1.6 ? HUB.z - size.z / 2 - 0.3 : HUB.z - 0.15; q.stand(); w.me.stand(); q.put([HUB.x + x, z], -28); w.me.put([HUB.x - x, z], 28); w.say(q, j.hearts === 3 ? ['s-wow', 'heart', 'star'] : j.hearts === 2 ? ['heart', j.tint ? 'ws-client' : FEELS.find((f) => f.id === wish.feel)!.pic] : ['heart', useOf(wish).pic], 4); q.act(j.hearts === 3 ? 'dance' : j.hearts === 2 ? 'cheer' : 'wave', 3.4); w.me.act('cheer', 2);
      sfx.sparkle(); if (j.hearts > 1) sfx.applause(); s.later(1, () => { sfx.coin(); fx.burst([q.x, 1.6, q.z + 0.2], { n: 26, up: 2.4, cols: ['#ffd95e', '#fff3c4', '#ff8fb8'] }); }); store.once(`ws:c${wish.n}`); store.earn(j.coins, j.hearts === 3 ? 1 : 0); skipped = 0;
      s.later(2.6, () => enjoy(q, piece));
    },
    launch: (ids, name) => {
      const list = ids.flatMap((i) => store.get().pieces.filter((q) => q.id === i)); if (list.length < 3) return; freeShow(); free(sets?.o ?? null); sets = null; const g = new THREE.Group(); g.position.copy(SET); root.add(g); showing = g; hub.position.set(0, -20, 0);
      // the backdrop takes the strongest color of the three
      const q0 = { h: 0, s: 0, l: 0 }; for (const y of list.flatMap((k) => k.dye.map((d) => d.c!))) { const k = new THREE.Color(y).getHSL({ h: 0, s: 0, l: 0 }, THREE.SRGBColorSpace); if (k.s * (1 - Math.abs(k.l - 0.5)) > q0.s * (1 - Math.abs(q0.l - 0.5))) Object.assign(q0, k); } const hue = (s0: number, l0: number, by = 0): string => `#${new THREE.Color().setHSL((q0.h + by + 1) % 1, q0.s < 0.08 ? 0.12 : s0, l0, THREE.SRGBColorSpace).getHexString()}`; const wall = hue(0.7, 0.86); const deep = hue(0.6, 0.72); const ball = hue(0.62, 0.6, 0.08); g.add(buildProp({ parts: [BOX(16, 0.06, 9, 0, -0.06, 1.5, wall), BOX(16, 9, 0.1, 0, 0, -2.6, wall), { s: 'flat', d: [4.6, 4.6, 0.12], p: [0, 2.0, -2.5], c: deep, shape: 'half', n: 24 } as Part, BOX(4.6, 2.0, 0.12, 0, 0, -2.5, deep), ...([[-1.62, 3.3, 0.3], [-1.12, 3.72, 0.2], [1.55, 3.55, 0.34], [1.02, 3.05, 0.17]] as const).flatMap(([x, y, r], i): Part[] => [{ s: 'ball', d: [r, r * 0.88, r], p: [x, y, -1.2], c: i % 2 ? ball : '#fffaf2', n: 18 } as Part, BOX(0.012, 3, 0.012, x, y + r * 0.8, -1.2, ball)]), { s: 'cyl', d: [1.75, 0.28], p: [0, 0, -1.15], c: '#fffaf2', n: 48 } as Part, { s: 'cyl', d: [1.78, 0.03], p: [0, 0.25, -1.15], c: '#d9b36a', n: 48, f: 'metal' } as Part, ...[-1, 1].map((q): Part => ({ s: 'ball', d: [0.36, 0.36, 0.36], p: [q * 2.35, 0, -1.7], c: q < 0 ? '#fffaf2' : deep, n: 20 } as Part))] }));
      const big = [...list].sort((x, y) => (['wall', 'hang'].includes(toItem(x).place) ? 1 : 0) - (['wall', 'hang'].includes(toItem(y).place) ? 1 : 0) || y.w * y.h - x.w * x.h); big.slice(0, 3).forEach((q, i) => { const d = toItem(q); const o = buildProp({ parts: d.parts, col: colorsOf(q) }); const b = new THREE.Box3().setFromObject(o); const x = [0, -1.3, 1.3][i]!; const z = [-1.15, 0.35, 0.35][i]!; let y = i ? 0 : 0.28; if (d.place === 'wall') { y = 1.75 - (b.min.y + b.max.y) / 2; o.position.set(x * 1.15, y, -2.4); } else if (d.place === 'hang') { y = 3.4; o.position.set(x * 1.05, y, -0.7); } else if (d.place === 'small') { g.add(buildProp({ parts: [{ s: 'cyl', d: [0.32, 0.62], p: [x, 0, z], c: '#fffaf2', n: 32 } as Part] })); o.position.set(x, 0.62, z); } else { o.position.set(x, y, d.place === 'rug' ? 0.4 : z); if (d.place === 'rug') o.position.x = 0; } o.rotation.y = i === 1 ? 0.45 : i === 2 ? -0.45 : 0; if (d.place === 'wall' || d.place === 'rug') o.rotation.y = 0; g.add(o); });
      w.me.put([0.05, 0.55], 0); w.me.doll.group.position.set(SET.x, 0, SET.z + 0.7); const posing = (): void => { if (showing !== g) return; w.me.x = SET.x + 0.02; w.me.z = SET.z + 0.75; w.me.faceAngle(0); }; posing(); w.me.act('cheer', 1e9);
      set({ phase: 'show', view: 0, photo: '' }); w.focus = { at: new THREE.Vector3(SET.x, 1.62, SET.z - 0.4), tall: 4.5, wide: 4.15, pitch: 7, ease: 60 }; sfx.star(); sfx.applause(); for (const q of [-1, 1]) s.later(0.4 + q * 0.1, () => fx.burst([SET.x + q * 1.4, 2.2, SET.z + 0.8], { n: 26, up: 2, out: 1.4, secs: 2, fall: 1.5 }));
      s.later(1.1, () => { sfx.camera(); set({ photo: shoot(name, wall) }); const key = showKey(ids); const fresh = store.once(key); const coins = fresh ? 15 : 0; if (fresh) { store.earn(coins, 1); sfx.coin(); } set({ launched: { name, coins } }); });
    },
    album: () => { const l = store.get().album; if (!st.photo) return; if (l.length >= MAX_PHOTOS) { set({ full: true }); sfx.nope(); return; } if (!l.includes(st.photo)) store.set({ album: [...l, st.photo] }); sfx.sparkle(); set({ full: false }); },
    stop: () => { if (!on) return; up(); on = false; ctl.track = null; freeShow(); w.grab = null; w.focus = null; w.hidePins(false); weave = 1; w.me.stand(); w.me.put([1.55, 1.75], 200); free(sets?.o ?? null); sets = null; if (client && !client.sitting) seat(client); st = { ...st, view: 0, brief: null }; const mine = herPieces(store.get().pieces)[0]; st.draft = fitDraft(mine ?? st.draft)!; put(st.draft, true); if (st.phase === 'loved') void nextClient(); },
  };
  let showing: THREE.Group | null = null; const freeShow = (): void => { if (!showing) return; free(showing); showing = null; w.me.put([1.55, 1.75], 215); };
  /** The photo of a collection, with its name on it, in the size of the album. */
  const shoot = (name: string, tint: string): string => {
    const v = w.stage.canvas; const cw = v.clientWidth; const ch = v.clientHeight; const R = w.stage.renderer; const old = R.getPixelRatio(); const hh = ch; const ww = Math.min(cw, hh * 0.75); const k = Math.min(3, Math.max(old, 560 / hh)); R.setPixelRatio(k); R.setSize(cw, ch, false); w.frame(0, 0, cw, ch); const c = document.createElement('canvas'); c.width = 420; c.height = 560; const g = c.getContext('2d')!; g.fillStyle = tint; g.fillRect(0, 0, 420, 560); g.imageSmoothingQuality = 'high'; const e = v.width / cw; const h = ww / 0.75; g.drawImage(v, (cw - ww) / 2 * e, (ch - h) / 2 * e, ww * e, h * e, 0, 0, 420, 560); R.setPixelRatio(old); R.setSize(cw, ch, false); w.frame(0, 0, cw, ch);
    const q = [1, 3, 5].map((i) => parseInt(tint.slice(i, i + 2), 16)); g.fillStyle = q[0]! * 0.3 + q[1]! * 0.59 + q[2]! * 0.11 > 130 ? '#3a2530' : '#fff8ee'; g.textAlign = 'center'; const f = 'Didot, "Bodoni 72", "Playfair Display", "Times New Roman", serif'; g.font = `500 100px ${f}`; const px = Math.min(58, 380 / g.measureText(name).width * 100); g.font = `500 ${px}px ${f}`; g.fillText(name, 210, 22 + px * 0.8); g.font = '600 13px "Helvetica Neue", Inter, Arial, sans-serif'; g.fillText('THE NEW COLLECTION', 210, 44 + px * 0.86); return c.toDataURL('image/jpeg', 0.84);
  };

  // ---- people ----
  const crew: Person[] = []; let client: Person | null = null; let skipped = 0; let wish = wishOf(served(store.get().done)); let coming = 0;
  void s.join({ ...someGuy('spring', () => 0.42).look, beard: 2, skin: 5, hairCol: 1 }, kit(['henley:1', 'cargo-trousers:1', 'lug-chelsea:1']), [-5.65, -0.78], 0, (q) => { crew[0] = q; });
  void s.join({ skin: 10, hair: 11, hairCol: 1, fringe: 0, eyeCol: 1 }, kit(['puff-top:0', 'wide-trousers:0', 'ballet-flats:0', 'hoop-earrings:0']), [3.35, 0.05], 0, (q) => { crew[1] = q; });
  const seat = (q: Person): void => { q.sit([6.27, 0.43, 0.15], -90); };
  const nextClient = async (): Promise<void> => {
    const n = ++coming; const old = client; client = null; if (old) { const i = p.people.indexOf(old); if (i >= 0) p.people.splice(i, 1); old.doll.dispose(); } wish = wishOf(served(store.get().done) + skipped); if (st.phase === 'client') set({}); const r = wish.seed / 1e6; let a = r; const next = (): number => { a = (a * 9301 + 0.49297) % 1; return a; };
    const g = GIRLS[Math.floor(r * GIRLS.length)]!; const who = wish.seed % 5 < 2 ? someGuy('spring', next) : { look: g[0], outfit: kit(g[1]) as Outfit }; await s.join(who.look, who.outfit, [6.1, 0.9], -90, (q) => { if (n !== coming) { p.people.splice(p.people.indexOf(q), 1); q.doll.dispose(); return; } client = q; seat(q); });
  };
  void nextClient(); const tell = (): string[] => [FEELS.find((f) => f.id === wish.feel)!.pic, useOf(wish).pic];
  const seeClient = (): void => { w.me.put([5.05, 0.75], 80); w.focus = { at: new THREE.Vector3(5.85, 0.95, 0.35), tall: 2.5, wide: 2.3, pitch: 10, yaw: -24, ease: 6 }; if (client) { client.act('wave', 1.5); w.say(client, tell(), 5); } };

  // ---- things to touch ----
  const near = (i: number, pics: string[], pose: 'cheer' | 'wave' | 'laugh' = 'cheer'): void => { const q = crew[i]; if (!q) return; q.act(pose, 1.8); w.say(q, pics); };
  p.on('design', () => start('start')); p.on('clients', () => { start('client'); seeClient(); }); p.on('launch', () => start('pick'));
  p.on('bench', () => { const o = prop('plane'); const x0 = o?.position.x ?? 0; [0, 0.34, 0.68].forEach((t0) => s.later(t0, () => sfx.brush())); s.play(1.1, (k) => { if (o) o.position.x = x0 - 0.35 + Math.abs(Math.sin(k * Math.PI * 1.5)) * 0.5 - 0.0; if (Math.random() < 0.4) fx.burst([-5.5, 1.0, 0.1], { n: 2, up: 1.4, out: 0.6, fall: 3, size: 0.07, cols: ['#f3d9ae', '#e8c08a', '#fff0d2'] }); }, () => { if (o) o.position.x = x0; }); w.me.act('hold', 1.2); near(0, ['ws-saw', 'heart']); });
  p.on('sew', () => { const o = prop('sew'); [0, 0.12, 0.24, 0.36, 0.48, 0.6, 0.72, 0.84].forEach((t0) => s.later(t0, () => tone(190 + (t0 * 100 % 3) * 20, 160, 0.05, 0.05, 'square'))); if (o) s.play(1, (k) => { o.position.y = Math.sin(k * 60) * 0.004; }, () => { o.position.y = 0; }); near(1, ['ws-needle', 'heart'], 'laugh'); s.later(0.9, () => fx.burst([3.3, 1.1, 0.8], { n: 14, up: 1.6, out: 0.8, cols: ['#e79aa8', '#8fa57c', '#e8b04a', '#24406b'] })); });
  const cloths = ['#8e2130', '#e8b04a', '#8fa57c', '#7fa6c4', '#e79aa8']; let bolt = 0; p.on('rolls', () => { const c = cloths[bolt++ % cloths.length]!; const f = (['velvet', 'floral', 'linen', 'cabana', 'gingham'] as const)[bolt % 5]!; sfx.whoosh(); const o = s.make([{ s: 'box', d: [0.5, 1, 0.02], p: [0, -1, 0], c, r: 0, f } as Part, { s: 'cyl', d: [0.1, 0.54], p: [-0.27, 0, 0], e: [0, 0, -90], c, n: 12, f } as Part], [-4.68 + (bolt % 3 - 1) * 0.55, 2.3, -2.62]); o.children.forEach((m) => { m.scale.y = 0.05; }); s.play(0.7, (k) => { o.scale.y = 0.05 + 0.95 * (1 - (1 - k) ** 3); }, () => s.later(2.4, () => s.play(0.4, (k) => { o.scale.y = Math.max(0.02, 1 - k); }, () => s.drop(o)))); o.children.forEach((m) => { m.scale.y = 1; }); w.me.act('cheer', 1.6); w.say(w.me, ['ws-roll', 'heart']); });
  p.on('samples', () => { [220, 294, 247, 330].forEach((f, i) => tone(f, f * 0.7, 0.09, 0.14, 'triangle', i * 0.17)); w.me.act('hold', 1.4); fx.burst([3.28, 2.1, -3.0], { n: 12, up: 0.8, out: 0.9, fall: 1, cols: ['#e3c49a', '#c98f5a', '#3f6b57', '#f7f3ee'] }); });
  let rung = 0; p.on('metals', () => { const o = prop('chimes'); rung++; [0, 2, 4, 7, 9].forEach((n, i) => tone(784 * 2 ** (n / 12), 784 * 2 ** (n / 12), 1.4, 0.06, 'sine', i * 0.13)); if (o) s.play(1.6, (k) => { o.rotation.z = Math.sin(k * 26) * 0.07 * (1 - k); }, () => { o.rotation.z = 0; }); if (rung === 3) fx.secret('studio-chimes', [3.28, 1.1, -2.8]); });
  p.on('board', () => { const o = prop('cards'); sfx.shuffle(); if (o) s.play(0.9, (k) => { o.scale.setScalar(1 + Math.sin(k * Math.PI) * 0.12); o.rotation.z = Math.sin(k * 12) * 0.05 * (1 - k); }, () => { o.scale.setScalar(1); o.rotation.z = 0; }); const f = FEELS[Math.floor(Math.random() * FEELS.length)]!; w.say(w.me, [f.pic, 'star']); w.me.act('cheer', 1.4); });
  p.on('radio', () => { radio = 7; const tune = [0, 4, 7, 9, 7, 4, 5, 9, 12, 9, 5, 2, 4, 7]; tune.forEach((n, i) => tone(392 * 2 ** (n / 12), 392 * 2 ** (n / 12), 0.26, 0.06, 'triangle', i * 0.24)); w.me.act('dance', 5); for (const q of crew) q?.act('dance', 4); });
  chatter(w, p, 10, () => { const r = Math.random(); if (r < 0.4) near(0, [['ws-saw', 'ws-make'], ['ws-mine', 's-wow']][Math.floor(r * 5)]!, 'wave'); else if (r < 0.7) near(1, ['ws-roll', 'heart'], 'laugh'); else if (client) w.say(client, tell()); });
  const mine = herPieces(store.get().pieces)[0]; if (mine) st.draft = fitDraft(mine)!; put(st.draft, true);
};
export default code;
