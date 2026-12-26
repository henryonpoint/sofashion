import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { sfx, tone } from '../audio/sfx';
import { CART_MAX, JOB_PAY, makeJob, pay, pileUp, priceAt, SHELVES, shelfOf, sum, things, toFind, wanted, type Lying, type Shelf, type Size, type StoreId } from '../game/market';
import type { Part, TapDef } from '../game/types';
import { store } from '../store';
import '../ui/sheets/basket.css';
import { art } from '../ui/art';
import { buildProp } from '../view/build';
import { buildParts } from '../view/shapes';
import { whole } from '../view/food-parts';
import type { Touch } from '../view/stage';
import { backroom, Panel } from './backroom';
import { Pins } from './pins';
import type { Person } from './person';
import { takeaway } from './stairs';
import type { Place, World } from './world';

/** What the shopping panel sees. `n`: how many things have gone over the scanner. */
export interface ShopState { mode: 'shelf' | 'cart' | 'till' | 'job' | 'done'; shelf: string; cart: string[]; list: string[]; phase: 'scan' | 'pay'; n: number; job: string[]; at: number; coins: number }
export interface ShopCtl {
  get(): ShopState; sub(f: () => void): () => void; store: StoreId;
  add(id: string): void; back(i: number): void; /** Everything on her list, at once. */ all(): void; /** The next shelf, or the one before. */ step(d: 1 | -1): void; taste(): void; till(): void; pay(): void; home(): void; job(): void; stop(): void; onClose(f: () => void): void;
}
/** Where paying happens: things ride from `from` to `scan` on the belt and go into the bag at `bag`. */
export interface Till { from: [number, number, number]; scan: [number, number, number]; bag: [number, number, number]; cart: [number, number, number]; me: [number, number, number]; look: [number, number, number]; wide: number }
interface Kit { bits: { geo: THREE.BufferGeometry; far: THREE.BufferGeometry; mat: THREE.Material }[]; light: number; box: THREE.Box3; size: Size; tris: number }
interface Slot { id: string; shelf: string; at: THREE.Vector3; box: THREE.Box3; k: number }
/** Heights of the shelf boards, as in tools/more_food.py. */
export const LEVELS = (n: number): number[] => Array.from({ length: n }, (_, k) => 0.62 + k * 1.74 / n);
const STEPS: [number, number][] = [[1.08, -0.36], [0.82, 0], [0.56, 0.36]]; const ICE: [number, number][] = [[1.05, -0.17], [0.91, 0.2]];
const GOLDEN = ['#ffd95e', '#fff3c4', '#ffffff']; const ease = (k: number): number => k * k * (3 - 2 * k); const V = (a: readonly number[]): THREE.Vector3 => new THREE.Vector3(a[0], a[1], a[2]);
const BAG: Part[] = [{ s: 'box', d: [0.27, 0.3, 0.18], c: '#d9b078', r: 0.012 }, { s: 'box', d: [0.275, 0.03, 0.185], p: [0, 0.28, 0], c: '#c99a5e', r: 0.006 }, { s: 'box', d: [0.24, 0.012, 0.15], p: [0, 0.302, 0], c: '#a87c48', r: 0 }, { s: 'ball', d: [0.06, 0.055, 0.008], p: [0, 0.09, 0.09], c: '#ff7f5c', n: 12 }, { s: 'flat', shape: 'leaf', d: [0.05, 0.08, 0.01], p: [0.025, 0.21, 0.094], c: '#4fae5f', e: [0, 0, -35], n: 4 }];
/** A paper bag with the best of it looking out at the top. */
const bagOf = (id: string | undefined): Part[] => [...BAG, { s: 'cap', d: [0.035, 0.34], p: [-0.075, 0.16, -0.02], c: '#d9964e', e: [0, 0, 10] }, { s: 'ball', d: [0.05, 0.075, 0.045], p: [0.08, 0.26, -0.03], c: '#5fae6c', n: 9 }, { s: 'ball', d: [0.04, 0.06, 0.04], p: [0.105, 0.26, 0.03], c: '#8ed08c', n: 8 }, ...(id ? whole(id).map((q): Part => ({ ...q, p: [q.p?.[0] ?? 0, (q.p?.[1] ?? 0) + 0.27, q.p?.[2] ?? 0] })) : [])];

/** The same shape with far fewer faces, for things seen from further away: points within `cell` meters of each other become one. */
export function coarse(g: THREE.BufferGeometry, cell: number): THREE.BufferGeometry {
  const pos = g.attributes.position!; const nor = g.attributes.normal; const col = g.attributes.color; const n = pos.count; const spots = new Map<string, number>(); const spot = new Int32Array(n); const seen = new Map<string, number>(); const id = new Int32Array(n); const from: number[] = [];
  for (let i = 0; i < n; i++) {
    const a = `${Math.round(pos.getX(i) / cell)},${Math.round(pos.getY(i) / cell)},${Math.round(pos.getZ(i) / cell)}`; let s = spots.get(a); if (s === undefined) spots.set(a, s = i); spot[i] = s; const x = nor?.getX(i) ?? 0; const y = nor?.getY(i) ?? 0; const z = nor?.getZ(i) ?? 0; const m = Math.max(Math.abs(x), Math.abs(y), Math.abs(z)); const side = Math.abs(x) === m ? (x > 0 ? 0 : 1) : Math.abs(y) === m ? (y > 0 ? 2 : 3) : z > 0 ? 4 : 5;
    const b = `${s}/${side}/${col ? [0, 1, 2].map((k) => Math.round(col.getComponent(i, k) * 6)).join() : ''}`; let q = seen.get(b); if (q === undefined) { seen.set(b, q = from.length); from.push(i); } id[i] = q;
  }
  const at = (i: number): number => (g.index ? g.index.getX(i) : i); const total = g.index?.count ?? n; const out: number[] = []; const had = new Set<string>(); for (let i = 0; i < total; i += 3) { const [a, b, c] = [at(i), at(i + 1), at(i + 2)]; const [x, y, z] = [spot[a]!, spot[b]!, spot[c]!]; if (x === y || y === z || x === z) continue; const key = [x, y, z].sort((p, q) => p - q).join(); if (had.has(key)) continue; had.add(key); out.push(id[a]!, id[b]!, id[c]!); }
  const r = new THREE.BufferGeometry(); for (const [name, t] of Object.entries(g.attributes)) { const w = t.itemSize; const src = t as THREE.BufferAttribute; const arr = new (src.array.constructor as Float32ArrayConstructor)(from.length * w); from.forEach((v, i) => { const o = name === 'position' ? spot[v]! : v; for (let k = 0; k < w; k++) arr[i * w + k] = src.array[o * w + k]!; }); r.setAttribute(name, new THREE.BufferAttribute(arr, w, src.normalized)); }
  r.setIndex(out); return r;
}

/** Everything the two food stores share: full shelves to take things from, the cart, her list, paying, and a job. Everything is freed when she leaves. */
export function shopping(w: World, p: Place, at: StoreId, o: { cart: (n: number) => Part[]; inside: [w: number, d: number, y: number]; cols: number; till: Till; clerk: () => Person | null; hello?: (shelf: string) => Person | null; bay: [number, number]; /** What it sounds like when a thing has been counted. */ tick?: (i: number) => void }) {
  const R = backroom(w, p); const { fx, make, drop, later, play } = R; const root = p.built.root; const ui = new Panel<ShopState>({ mode: 'shelf', shelf: '', cart: [], list: wanted(store.get().errand, store.get().pantry), phase: 'scan', n: 0, job: [], at: 0, coins: 0 });
  const shelves = SHELVES[at]; const tapOf = (id: string): TapDef => p.def.taps.find((t) => t.id === id)!; let on = false; let turn = 0; const free = (): boolean => store.get().free; const left = (): string[] => toFind(ui.s.list, ui.s.cart, store.get().pantry);

  // ---------- things, each made once ----------
  const kits = new Map<string, Kit>(); const loose = new Set<THREE.Object3D>();
  const kit = (id: string): Kit => {
    let k = kits.get(id); if (k) return k; const parts = whole(id); const g = buildProp({ parts }); /* Food keeps its clear colors: no shading toward the floor. */ const clear = buildParts(parts, [], false); const bits = g.children.map((m) => { (m as THREE.Mesh).geometry.dispose(); const geo = clear.get(m.userData.g as string)!; return { geo, far: coarse(geo, 0.017), mat: (m as THREE.Mesh).material as THREE.Material }; }); const box = new THREE.Box3(); let tris = 0; let light = 0;
    for (const b of bits) { b.geo.computeBoundingBox(); box.union(b.geo.boundingBox!); light += b.far.index!.count / 3; tris += (b.geo.index?.count ?? b.geo.attributes.position!.count) / 3; } k = { bits, box, tris, light, size: { w: box.max.x - box.min.x, h: box.max.y - box.min.y, d: box.max.z - box.min.z } }; kits.set(id, k); return k;
  };
  /** One of it, to move about. */
  const one = (id: string, to: THREE.Object3D = root): THREE.Group => { const g = new THREE.Group(); for (const b of kit(id).bits) g.add(new THREE.Mesh(b.geo, b.mat)); to.add(g); loose.add(g); return g; };
  const gone = (g: THREE.Object3D | null): void => { if (g) { g.removeFromParent(); loose.delete(g); } };
  /** Many of them in as few pieces as possible. */
  const heap = (l: { id: string; m: THREE.Matrix4 }[], far = false): THREE.Group => {
    const by = new Map<THREE.Material, THREE.BufferGeometry[]>(); for (const q of l) for (const b of kit(q.id).bits) { const g = (far ? b.far : b.geo).clone().applyMatrix4(q.m); const s = by.get(b.mat); if (s) s.push(g); else by.set(b.mat, [g]); }
    const out = new THREE.Group(); for (const [mat, gs] of by) { const g = mergeGeometries(gs); for (const x of gs) x.dispose(); if (g) out.add(new THREE.Mesh(g, mat)); } return out;
  };
  const melt = (g: THREE.Object3D | null): void => { g?.removeFromParent(); g?.traverse((m) => { if (m instanceof THREE.Mesh) (m.geometry as THREE.BufferGeometry).dispose(); }); };
  const place = (x: number, y: number, z: number, turnTo: number, k: number, tip = 0): THREE.Matrix4 => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, turnTo * Math.PI / 180, tip * Math.PI / 180)), new THREE.Vector3(k, k, k));

  // ---------- filling the shelves ----------
  const slots: Slot[] = []; const stock: THREE.Object3D[] = []; const front = (s: Shelf): number => tapOf(s.id).at[2] + (s.kind === 'wall' ? 0.31 : s.kind === 'ice' ? 0.45 : 0.56);
  const laid = new Map<string, { far: { id: string; m: THREE.Matrix4 }[]; near: { id: string; m: THREE.Matrix4 }[]; o: THREE.Group }>(); let rich: THREE.Group | null = null; let richOf = '';
  for (const s of shelves) {
    const t = tapOf(s.id); const n = s.rows.length; const far: { id: string; m: THREE.Matrix4 }[] = []; const near: typeof far = []; const live = s.kind !== 'wall' || s.id === 'greens';
    s.rows.forEach((row, r) => {
      const [y, dz, deep, high] = s.kind === 'wall' ? [LEVELS(n)[n - 1 - r]! + (n === 2 ? 0.1 : 0), 0.05, 0.42, 1.74 / n - 0.1] : s.kind === 'ice' ? [...ICE[r]!, 0.32, 0.4] : [...STEPS[r]!, 0.3, 0.36]; const cell = (t.box[0] - 0.16) / row.length;
      row.forEach((id, c) => {
        const q = kit(id); const x = t.at[0] + (c + 0.5 - row.length / 2) * cell; const z = t.at[2] + dz; const k = Math.min(1.7, (cell - 0.05) / q.size.w, high * 0.95 / q.size.h, (deep + 0.04) / q.size.d); const [a, b, h] = [q.size.w * k, q.size.d * k, q.size.h * k]; const gap = 0.01;
        const nx = Math.min(5, Math.max(1, Math.floor((cell - 0.03) / (a + gap)))); const nz = Math.min(4, Math.max(1, Math.floor((deep + 0.02) / (b + gap)))); const mx = q.box.getCenter(new THREE.Vector3()); let cheap = Math.max(1, Math.floor(640 / q.light)); let fine = Math.max(1, Math.floor(5200 / q.tris));
        const put = (X: number, Y: number, Z: number, i: number): void => { const j = live ? (i * 67) % 50 - 25 : (i * 13) % 9 - 4; const m = place(X, Y, Z, j, k).multiply(new THREE.Matrix4().makeTranslation(-mx.x, -q.box.min.y, -mx.z)); if (cheap-- > 0) far.push({ id, m }); if (fine-- > 0) near.push({ id, m }); };
        const zz = (j: number): number => z + (nz === 1 ? 0.02 : (j - (nz - 1) / 2) * Math.min(0.12, (deep - b) / (nz - 1))); const flat = h < 0.22 && 2 * h * 0.8 < high; const wide = (i: number, m: number): number => x + (m === 1 ? 0 : (i - (m - 1) / 2) * Math.min(a * 1.35, (cell - 0.04 - a) / (m - 1)));
        // The front row first, so that what can be seen is never missing. Things that lie are heaped.
        for (let j = nz - 1; j >= 0; j--) { for (let i = 0; i < nx; i++) put(wide(i, nx), y, zz(j), i + j * 5 + c); if (flat && (live || h < 0.12)) for (let i = 0; i < Math.max(1, nx - (live ? 1 : 0)); i++) put(live && nx > 1 ? (wide(i, nx) + wide(i + 1, nx)) / 2 : wide(i, nx), y + h * (live ? 0.7 : 1), zz(j) - (live ? 0.02 : 0), i + j * 3 + 3); }
        slots.push({ id, shelf: s.id, k, at: new THREE.Vector3(x, y + h / 2, zz(nz - 1)), box: new THREE.Box3(new THREE.Vector3(x - cell / 2, y - 0.09, z - deep / 2), new THREE.Vector3(x + cell / 2, y + Math.max(0.2, h * 1.5), z + deep / 2 + 0.03)) });
      });
    });
    const g = heap(far, true); root.add(g); stock.push(g); laid.set(s.id, { far, near, o: g });
  }
  /** The shelf she is looking at, with every face it has. */
  const show = (id: string): void => { if (richOf === id) return; const was2 = laid.get(richOf); if (was2) was2.o.visible = true; melt(rich); rich = null; richOf = id; const l = laid.get(id); if (!l) return; rich = heap(l.near); root.add(rich); l.o.visible = false; };
  /** What hangs over a shelf as its sign: the real thing, much bigger. */
  const sign = (id: string, x: number, y: number, z: number, high: number): void => { const q = kit(id); const k = Math.min(high / q.size.h, high * 1.25 / q.size.w); const c = q.box.getCenter(new THREE.Vector3()); const m = place(x, y, z, 0, k).multiply(new THREE.Matrix4().makeScale(1, 1, 0.5)).multiply(new THREE.Matrix4().makeTranslation(-c.x, -c.y, -q.box.min.z)); const g = new THREE.Group(); for (const b of q.bits) g.add(new THREE.Mesh((q.tris > 1200 ? coarse(b.geo, 0.007 / Math.min(1, k)) : b.geo.clone()).applyMatrix4(m), b.mat)); root.add(g); stock.push(g); };
  const slotOf = (id: string): Slot => slots.find((s) => s.id === id)!;

  // ---------- the cart ----------
  const cart = new THREE.Group(); root.add(cart); let body: THREE.Group | null = null; let color = 0; let mine = false; let pile: THREE.Group | null = null; let lying: Lying[] = []; let shown: string[] = []; const air: string[] = []; const [iw, id0, iy] = o.inside; const SC = 1; let parked: [number, number, number] | null = null; let face = 0; let was = [w.me.x, w.me.z]; let lean = 0;
  cart.visible = false; const dressCart = (): void => { drop(body); body = make(o.cart(color), cart); };
  const take = (quiet = false): void => { if (mine) return; mine = true; dressCart(); cart.visible = true; cart.position.set(o.bay[0], 0, o.bay[1]); if (!quiet) { sfx.shuffle(); tone(1250, 1180, 0.07, 0.08, 'triangle'); } hud(); };
  const repile = (): void => {
    const wait = [...air]; shown = ui.s.cart.filter((x) => { const i = wait.indexOf(x); if (i < 0) return true; wait.splice(i, 1); return false; }); melt(pile); pile = null; const K = shown.length > 24 ? SC * 0.84 : SC; const size = shown.map((x): Size => { const s = kit(x).size; return { w: s.w * K, h: s.h * K, d: s.d * K }; }); lying = pileUp(size, iw, id0);
    if (!shown.length) return; pile = heap(shown.map((x, i) => { const l = lying[i]!; const c = kit(x).box; return { id: x, m: place(l.x, iy + l.y, l.z, l.turn, K, l.tip).multiply(new THREE.Matrix4().makeTranslation(-(c.min.x + c.max.x) / 2, -c.min.y, -(c.min.z + c.max.z) / 2)) }; })); cart.add(pile);
  };
  const mouth = (): THREE.Vector3 => cart.localToWorld(new THREE.Vector3(0, iy + 0.2 + Math.min(0.5, Math.max(0, ...lying.map((l) => l.y))), 0));
  p.each((dt) => {
    if (!mine) return; let [x, z] = [cart.position.x, cart.position.z]; let want = face; const m = w.me; const moved = Math.hypot(m.x - was[0]!, m.z - was[1]!) > 0.002; was = [m.x, m.z]; lean += dt * (moved ? 1 : 0);
    if (parked) { [x, z, want] = parked; } else { const a = m.ry + (moved ? 0 : 1.9); const r = moved ? 0.62 : 0.6; x = m.x + Math.sin(a) * r; z = m.z + Math.cos(a) * r; want = m.ry + Math.PI / 2; const b = p.def.area; x = Math.min(b[2], Math.max(b[0], x)); z = Math.min(b[3] - 0.1, Math.max(b[1] + 0.1, z)); }
    const k = 1 - Math.exp(-dt * (parked ? 7 : moved ? 14 : 5)); cart.position.x += (x - cart.position.x) * k; cart.position.z += (z - cart.position.z) * k; let d = (want - face) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; face += d * k; cart.rotation.y = face; cart.rotation.z = moved && !parked ? Math.sin(lean * 26) * 0.008 : 0;
  });
  const fly = (g: THREE.Object3D, from: THREE.Vector3, to: () => THREE.Vector3, secs: number, end: () => void, k0 = 1, k1 = SC): void => { const spin = Math.random() * 4 - 2; const lift = 0.3 + from.distanceTo(to()) * 0.16; play(secs, (k) => { const e = ease(k); g.position.lerpVectors(from, to(), e); g.position.y += Math.sin(k * Math.PI) * lift; g.rotation.y = spin * e; g.scale.setScalar(k0 + (k1 - k0) * e); }, end); };
  const inCart = (id: string, from: THREE.Vector3, k0: number, wait = 0): void => {
    take(true); ui.set({ cart: [...ui.s.cart, id] }); air.push(id); const g = one(id); g.position.copy(from); g.visible = !wait; hud();
    later(wait, () => { g.visible = true; fly(g, from, mouth, 0.42, () => { gone(g); const i = air.indexOf(id); if (i >= 0) air.splice(i, 1); repile(); if (body) fx.jump(cart, 0.05); sfx.drop(); if (ui.s.list.includes(id)) { sfx.ding(); fx.burst(mouth(), { n: 14, up: 1.6, out: 0.7, cols: GOLDEN, size: 0.05 }); } tags(); }, k0); });
  };
  const add = (id: string, from?: THREE.Vector3): void => { if (ui.s.cart.length >= CART_MAX) { sfx.nope(); w.say(w.me, ['gs-cart', 'laugh'], 1.8); return; } const s = slotOf(id); sfx.pop(); w.me.act('work', 0.6); const c = from ?? s.at.clone().setY(s.box.min.y + 0.1); inCart(id, c, s.k); };
  /** Out of the cart and back to where it came from. */
  const back = (i: number): void => {
    const id = ui.s.cart[i]; if (!id) return; const l = shown.lastIndexOf(id); const from = l >= 0 && lying[l] ? cart.localToWorld(new THREE.Vector3(lying[l]!.x, iy + lying[l]!.y, lying[l]!.z)) : mouth(); const list = [...ui.s.cart]; list.splice(i, 1); ui.set({ cart: list }); sfx.undo(); const till = ui.s.mode === 'till'; if (till) from.set(...o.till.bag).setY(o.till.bag[1] + 0.3);
    const g = one(id); const s = slotOf(id); if (till) { ui.set({ n: Math.min(ui.s.n, list.length) }); fly(g, from, () => new THREE.Vector3(o.till.cart[0], 0.8, o.till.cart[2]), 0.5, () => { gone(g); }, SC, 0.1); if (!list.length) stop(true); } else fly(g, from, () => s.at.clone().setY(s.box.min.y + 0.1), 0.42, () => { gone(g); sfx.tap(); }, SC, ui.s.mode === 'shelf' && s.shelf === ui.s.shelf ? s.k : 0.1);
    repile(); hud(); tags();
  };

  // Other people step out of the picture while she looks at something closely.
  const extras: Person[] = []; p.each(() => { const f = on ? w.focus : null; for (const q of p.people) if (q !== w.me) q.doll.group.visible = !f || Math.abs(q.x - f.at.x) > 1.9 || (ui.s.mode === 'shelf' ? q.z < f.at.z : !extras.includes(q)); });

  // ---------- close to a shelf ----------
  const pins = new Pins(w.pins.root.parentElement!); pins.root.classList.add('gs-pins');
  const tags = (): void => {
    pins.clear(); if (!on || ui.s.mode !== 'shelf') return; const need = left(); for (const s of slots) if (s.shelf === ui.s.shelf) {
      const e = document.createElement('div'); const n = ui.s.cart.filter((x) => x === s.id).length; const want = need.includes(s.id); e.className = `gs-tag${want ? ' want' : ''}${n ? ' got' : ''}`; const c = priceAt(at, s.id);
      e.innerHTML = `<span>${want ? `<i>${art['star']}</i>` : ''}${free() ? '' : `<b>${c}</b><i>${art['coin']}</i>`}${n ? `<em>${n}</em>` : ''}</span>`; const v = new THREE.Vector3((s.box.min.x + s.box.max.x) / 2, s.box.min.y + 0.045, s.box.max.z); pins.add(e, () => v);
    }
  };
  p.each(() => { if (on) { const c = w.stage.canvas; pins.update(w.cam, c.clientWidth, c.clientHeight, w.me); } });
  let opened: (() => void) | null = null; const parkAt = (s: Shelf): void => { const t = tapOf(s.id); parked = [t.at[0], front(s) + (s.kind === 'wall' ? 0.62 : 0.64), 0]; };
  /** Look at one shelf, with the cart in front of it. */
  const open = (id: string, first = true): void => {
    const s = shelves.find((x) => x.id === id)!; const t = tapOf(id); if (first) { on = true; w.hidePins(true); w.sheet('basket', ctl); grab(); } opened?.(); opened = null; take(); parkAt(s); show(id); ui.set({ mode: 'shelf', shelf: id }); hud(); tags();
    const [x, , z] = t.at; w.focus = s.kind === 'wall' ? { at: new THREE.Vector3(x, 1.17, z + 0.3), tall: 2.62, wide: t.box[0] + 0.22, pitch: 12, clear: 1.4 } : { at: new THREE.Vector3(x, innerHeight > innerWidth ? 0.98 : 0.66, z + 0.35), tall: 2.35, wide: t.box[0] + 0.22, pitch: 31, clear: 1.2 };
    w.me.put([Math.max(p.def.area[0] + 0.2, x - t.box[0] / 2 - 0.72), t.stand?.[1] ?? z + 1], 150); opened = doors[id]?.() ?? null; const q = o.hello?.(id); if (q) { q.face(x, z + 2); q.act('wave', 1.5); }
  };
  const doors: Record<string, (() => () => void) | undefined> = {};

  // ---------- the finger: take, drag, put back ----------
  let held: { g: THREE.Group; id: string; from: THREE.Vector3; k: number; cart: boolean; moved: boolean } | null = null; const hit = new THREE.Vector3(); const plane = new THREE.Plane();
  const lift = (q: Touch): THREE.Vector3 | null => { const ray = w.aim(q).ray; const n = w.cam.getWorldDirection(new THREE.Vector3()).negate(); const t = tapOf(ui.s.shelf); plane.setFromNormalAndCoplanarPoint(n, new THREE.Vector3(t.at[0], 0.95, front(shelves.find((s) => s.id === ui.s.shelf)!) + 0.28)); return ray.intersectPlane(plane, hit) ? hit.clone() : null; };
  const overCart = (q: Touch): boolean => { const c = cart.position; return w.aim(q).ray.intersectsBox(new THREE.Box3(new THREE.Vector3(c.x - 0.42, 0, c.z - 0.34), new THREE.Vector3(c.x + 0.42, 1.05, c.z + 0.34))); };
  const grab = (): void => {
    w.grab = {
      down: (q) => {
        if (ui.s.mode === 'job') return jobDown(q); if (ui.s.mode !== 'shelf') return true; const ray = w.aim(q).ray.clone();
        // Something in the cart, the nearest to the finger; otherwise something on the shelf.
        let best = -1; let near = 0.13; shown.forEach((id, i) => { const l = lying[i]!; const h = kit(id).size.h * SC / 2; const d = ray.distanceToPoint(cart.localToWorld(new THREE.Vector3(l.x, iy + l.y + h, l.z))) - l.y * 0.04; if (d < near) { near = d; best = i; } });
        if (best >= 0) { const id = shown[best]!; const g = one(id); g.scale.setScalar(SC); const at0 = lift(q); if (at0) g.position.copy(at0).y -= 0.05; const list = [...ui.s.cart]; list.splice(list.lastIndexOf(id), 1); ui.set({ cart: list }); repile(); hud(); tags(); sfx.pick(); held = { g, id, from: g.position.clone(), k: SC, cart: true, moved: false }; return true; }
        let s: Slot | null = null; let far = Infinity; for (const x of slots) if (x.shelf === ui.s.shelf) { const v = ray.intersectBox(x.box, hit); if (v) { const d = v.distanceTo(ray.origin); if (d < far) { far = d; s = x; } } } if (!s) return true;
        if (ui.s.cart.length >= CART_MAX) { sfx.nope(); w.say(w.me, ['gs-cart', 'laugh'], 1.8); return true; } const g = one(s.id); g.scale.setScalar(s.k); g.position.set((s.box.min.x + s.box.max.x) / 2, s.box.min.y + 0.1, s.box.max.z); sfx.pick(); held = { g, id: s.id, from: g.position.clone(), k: s.k, cart: false, moved: false }; return true;
      },
      drag: (q) => { if (ui.s.mode === 'job') { jobDrag(q); return; } if (!held || q.moved < 8) return; held.moved = true; const v = lift(q); if (v) { v.y -= 0.03; held.g.position.lerp(v, 0.7); } },
      up: (q, off) => {
        if (ui.s.mode === 'job') { jobUp(q); return; } const h = held; held = null; if (!h) return; const from = h.g.position.clone(); const over = overCart(q); gone(h.g);
        if (!off && (h.cart ? over && h.moved : over || !h.moved)) { if (!h.cart) w.me.act('work', 0.6); inCart(h.id, from, h.k); } else { const s = slotOf(h.id); const g = one(h.id); const same = s.shelf === ui.s.shelf; if (h.cart) sfx.undo(); fly(g, from, () => s.at.clone().setY(s.box.min.y + 0.1), 0.35, () => { gone(g); sfx.tap(); }, h.k, same ? s.k : 0.1); }
      }, tap: () => true,
    };
  };

  // ---------- at the till ----------
  let bag: THREE.Group | null = null; let carry = 0; let parts: Part[] | null = null; const T = o.till; const beep = o.tick ?? ((i: number): void => tone(1180 + (i % 3) * 30, 1180 + (i % 3) * 30, 0.09, 0.09, 'square'));
  const till = (): void => {
    const c = o.clerk(); if (!ui.s.cart.length) { if (c) { c.act('wave', 1.5); w.say(c, ['gs-cart', 'question'], 2.2); } sfx.pop(); if (on) stop(); return; }
    const me = ++turn; if (!on) { on = true; w.hidePins(true); w.sheet('basket', ctl); grab(); } opened?.(); opened = null; pins.clear(); parked = [T.cart[0], T.cart[2], 0]; w.me.put([T.me[0], T.me[1]], T.me[2]); ui.set({ mode: 'till', phase: 'scan', n: 0 }); hud(); drop(bag); bag = make(BAG, root, T.bag); fx.jump(bag, 0.2); sfx.shuffle();
    w.focus = { at: V(T.look), tall: 2.45, wide: T.wide, pitch: 17, clear: 1.6 }; const l = [...ui.s.cart]; const gap = Math.max(0.2, Math.min(0.62, 7 / l.length)); c?.faceAngle(0);
    l.forEach((id, i) => later(0.7 + i * gap, () => {
      if (turn !== me) return; const g = one(id); const h = 0.02; const a = V(T.from); const b = V(T.scan); a.y += h; b.y += h; shown = l.slice(i + 1); air.length = 0; repileOnly(l.slice(i + 1));
      fly(g, mouth(), () => a, 0.3, () => play(Math.max(0.3, gap * 1.4), (k) => { g.position.lerpVectors(a, b, k); }, () => {
        if (turn !== me) { gone(g); return; } beep(i); fx.burst([b.x, b.y + 0.1, b.z], { n: 3, up: 0.5, out: 0.2, size: 0.05, secs: 0.4, cols: ['#ff6a5a'] }); ui.set({ n: i + 1 }); if (i % 2 === 0) c?.act('work', 0.7);
        fly(g, b, () => V(T.bag).add(new THREE.Vector3((i % 3 - 1) * 0.05, 0.2, 0)), 0.32, () => { gone(g); if (turn !== me) return; fx.jump(bag ?? undefined, 0.08); sfx.drop(); if (i === l.length - 1) later(0.25, () => { if (turn === me) { ui.set({ phase: 'pay' }); sfx.ding(); if (c) w.say(c, [free() ? 'heart' : 'coin'], 1.6); } }); }, SC, 0.7);
      }), SC, 0.95);
    }));
  };
  const repileOnly = (l: string[]): void => { const keep = ui.s.cart; ui.s = { ...ui.s, cart: l }; repile(); ui.s = { ...ui.s, cart: keep }; };
  const payUp = (): void => {
    const s = store.get(); const l = ui.s.cart; if (ui.s.mode !== 'till' || ui.s.phase !== 'pay' || !l.length) return; const out = pay(at, s, l); if (!out) { sfx.nope(); return; } store.set(out); sfx.coin(); later(0.12, sfx.coin); turn++; const c = o.clerk(); c?.act('cheer', 1.4);
    const top = [...l].sort((a, b) => kit(b).size.h - kit(a).size.h).find((x) => kit(x).tris < 1500); parts = bagOf(top); drop(bag); bag = make(parts, root, T.bag); fx.jump(bag, 0.25); fx.burst([T.bag[0], T.bag[1] + 0.5, T.bag[2]], { n: 26, up: 2.4, out: 1, size: 0.07 }); ui.set({ cart: [], coins: sum(at, l, s.free) }); repile();
    later(0.7, () => { drop(bag); bag = null; carry = 400; fx.hold({ parts: parts!, sc: 0.95 }, 400, false); ui.set({ mode: 'done' }); if (c) w.say(c, ['heart'], 2); w.me.faceAngle(20); hud(); });
  };
  const home = (): void => { const e = store.get().errand; if (!e) return; sfx.whoosh(); stop(); void w.go(`${e.home}.kitchen`); };
  let inHand = 0; p.each((dt) => { carry = Math.max(0, carry - dt); inHand = parts ? fx.holds(parts) : 0; }); p.leave(() => { if (carry > 0 && parts && inHand > 0) { takeaway.parts = parts; takeaway.sc = 0.95; } });

  // ---------- the stock job: everything back where it belongs ----------
  let bins: { s: Shelf; g: THREE.Group; box: THREE.Box3; got: number }[] = []; let now: THREE.Group | null = null; let job: { q: THREE.Vector3; hold: boolean } | null = null; const JX = 8.0; const JZ = 1.55;
  const crate = (c: string): Part[] => [{ s: 'box', d: [0.44, 0.03, 0.4], c, r: 0.008 }, { s: 'box', d: [0.44, 0.24, 0.03], p: [0, 0, 0.19], c, r: 0.01 }, { s: 'box', d: [0.44, 0.3, 0.03], p: [0, 0, -0.19], c, r: 0.01 }, { s: 'box', d: [0.03, 0.26, 0.4], p: [0.21, 0, 0], c, r: 0.01, mir: 'x' }, { s: 'cyl', d: [0.12, 0.02], p: [0, 0.11, 0.205], e: [90, 0, 0], c: '#fff3dd', n: 22 }, { s: 'box', d: [0.38, 0.02, 0.34], p: [0, 0.03, 0], c: '#fff3dd', r: 0 }];
  const rest = (): THREE.Vector3 => new THREE.Vector3(JX, 1.0, JZ - 0.1);
  const nextThing = (): void => { const id = ui.s.job[ui.s.at]; if (!id) return; const g = now = one(id); const k = Math.min(2.4, 0.4 / Math.max(kit(id).size.w, kit(id).size.h)); g.userData.k = k; sfx.pop(); play(0.3, (e) => { if (now === g) { g.position.copy(rest()).y += (1 - ease(e)) * 0.5; g.scale.setScalar(k * ease(e)); } }); };
  const startJob = (): void => {
    if (!on) { on = true; w.hidePins(true); w.sheet('basket', ctl); grab(); } turn++; pins.clear(); opened?.(); opened = null; clearJob(); const j = makeJob(); parked = mine ? [JX + 2, JZ, 0] : null; ui.set({ mode: 'job', job: j.things, at: 0 }); hud(); w.me.put([JX - 1.55, JZ - 0.3], 60); w.focus = { at: new THREE.Vector3(JX, 0.62, JZ), tall: 1.95, wide: 2.15, pitch: 24, clear: 1.2 };
    bins = j.bins.map((s, i) => { const x = JX + (i - 1.5) * 0.51; const g = make(crate(s.col), root, [x, 0.12, JZ + 0.12]); const q = kit(s.sign); const k = 0.17 / Math.max(q.size.w, q.size.h); const c = q.box.getCenter(new THREE.Vector3()); const pic = heap([{ id: s.sign, m: new THREE.Matrix4().makeTranslation(0, 0.11, 0.225).multiply(new THREE.Matrix4().makeScale(k, k, k * 0.35)).multiply(new THREE.Matrix4().makeTranslation(-c.x, -c.y, -q.box.min.z)) }]); g.add(pic); play(0.3 + i * 0.08, (e) => { g.scale.setScalar(Math.max(0.01, ease(e))); }); return { s, g, got: 0, box: new THREE.Box3(new THREE.Vector3(x - 0.25, 0.05, JZ - 0.12), new THREE.Vector3(x + 0.25, 0.75, JZ + 0.36)) }; }); later(0.5, () => { if (ui.s.mode === 'job') nextThing(); });
  };
  const sent = new Set<THREE.Object3D>(); const clearJob = (): void => { gone(now); now = null; job = null; for (const g of sent) gone(g); sent.clear(); for (const b of bins) drop(b.g); bins = []; };
  const intoBin = (b: (typeof bins)[number]): void => {
    const g = now; const id = ui.s.job[ui.s.at]; if (!g || !id) return; const from = g.position.clone(); const k = g.userData.k as number; const c = b.box.getCenter(new THREE.Vector3());
    if (shelfOf('grocery', id) !== b.s) { sfx.nope(); play(0.45, (e) => { if (now !== g) return; g.position.lerpVectors(from, rest(), ease(e)); g.rotation.z = Math.sin(e * 18) * 0.25 * (1 - e); }); return; }
    now = null; sent.add(g); const n = b.got++; const at1 = ui.s.at + 1; ui.set({ at: at1 }); fly(g, from, () => new THREE.Vector3(c.x + (n % 2 ? 0.09 : -0.09), 0.16 + Math.floor(n / 2) * 0.09, JZ + 0.1), 0.36, () => { sfx.drop(); tone(520 + at1 * 70, 520 + at1 * 70, 0.16, 0.1, 'triangle'); fx.jump(b.g, 0.12); fx.burst([c.x, 0.5, JZ + 0.1], { n: 9, up: 1.4, out: 0.5, size: 0.05 }); }, k, Math.min(1, k * 0.7));
    if (at1 < ui.s.job.length) later(0.3, () => { if (ui.s.mode === 'job') nextThing(); });
    else later(0.9, () => { if (ui.s.mode !== 'job') return; store.earn(JOB_PAY, store.once('job:stock') ? 1 : 0); sfx.applause(); sfx.coin(); w.me.act('cheer', 2); fx.burst([JX, 1.2, JZ], { n: 34, up: 2.8, out: 1.2 }); ui.set({ coins: JOB_PAY }); hud(); });
  };
  const jobRay = (q: Touch): (typeof bins)[number] | null => { const ray = w.aim(q).ray; return bins.find((b) => ray.intersectsBox(b.box)) ?? null; };
  const jobAt = (q: Touch): THREE.Vector3 | null => { const r = w.aim(q).ray; plane.setFromNormalAndCoplanarPoint(w.cam.getWorldDirection(new THREE.Vector3()).negate(), rest()); return r.intersectPlane(plane, new THREE.Vector3()); };
  const jobDown = (q: Touch): boolean => { const v = jobAt(q); job = { q: v ?? rest(), hold: !!(v && now && v.distanceTo(now.position.clone().add(new THREE.Vector3(0, 0.12, 0))) < 0.34) }; return true; };
  const jobDrag = (q: Touch): void => { const v = jobAt(q); if (job?.hold && now && v && q.moved > 8) { v.y -= 0.12; now.position.lerp(v, 0.7); } };
  const jobUp = (q: Touch): void => { const b = jobRay(q); const h = job; job = null; if (b) intoBin(b); else if (h?.hold && now) { const g = now; const from = g.position.clone(); play(0.3, (e) => { if (now === g) g.position.lerpVectors(from, rest(), ease(e)); }); } };
  p.each((_dt, t) => { if (now && !job?.hold) now.rotation.y = Math.sin(t * 1.6) * 0.5; });

  // ---------- the panel ----------
  const stop = (keep = false): void => {
    if (!on) return; on = false; turn++; show(''); w.grab = null; w.focus = null; w.busy = false; w.hidePins(false); pins.clear(); opened?.(); opened = null; if (held) { gone(held.g); held = null; } drop(bag); bag = null; clearJob(); air.length = 0; repile(); parked = null; const m = ui.s.mode; if (keep) closeSheet?.();
    const t = tapOf(ui.s.shelf); if (m === 'shelf' && t?.stand) w.me.put(t.stand, 160); if (m === 'job') w.me.put(tapOf('job')?.stand ?? [w.me.x, w.me.z], 0); if (m === 'done') { mine = false; cart.visible = false; w.me.act('hold', 2.4); } hud();
  };
  let closeSheet: (() => void) | null = null;
  const ctl: ShopCtl = {
    get: ui.get, sub: ui.sub, store: at, add: (id) => add(id), back, step: (d) => { const i = shelves.findIndex((s) => s.id === ui.s.shelf); sfx.whoosh(); open(shelves[(i + d + shelves.length) % shelves.length]!.id, false); },
    all: () => { const l = left(); if (!l.length) return; sfx.sparkle(); l.forEach((id, i) => { const s = slotOf(id); const c = cart.position; inCart(id, s.shelf === ui.s.shelf && ui.s.mode === 'shelf' ? s.at.clone() : new THREE.Vector3(c.x + (i % 3 - 1) * 0.5, 2.3 + (i % 2) * 0.2, c.z - 0.3), 1, i * 0.12); }); hud(); tags(); },
    taste: () => { const s = shelves.find((x) => x.id === ui.s.shelf)!; const l = things(s).filter((x) => !RAW.has(x)); const id = l[Math.floor(Math.random() * l.length)] ?? things(s)[0]!; const f = slotOf(id); const g = one(id); const to = w.focus!.at.clone().add(new THREE.Vector3(0, 0.05, 0.62)); fly(g, f.at.clone(), () => to, 0.4, () => { let n = 0; const bite = (): void => { sfx.munch(); fx.burst(to, { n: 7, up: 1, out: 0.5, size: 0.045, secs: 0.6, cols: ['#ffe6b0', '#ffb98a', '#ffffff'] }); if (++n < 3) { g.scale.multiplyScalar(0.72); later(0.28, bite); } else { gone(g); w.say(to.clone().add(new THREE.Vector3(0, 0.1, 0)), [`i-${id}`, 'yum'], 1.6); } }; bite(); }, f.k, 1.3); const q = o.hello?.(s.id); if (q) q.act('laugh', 1.4); },
    till, pay: payUp, home, job: startJob, stop: () => stop(), onClose: (f) => { closeSheet = f; },
  };
  const RAW = new Set(['egg', 'chicken', 'beef', 'shrimp', 'salmon', 'sausage', 'flour', 'yeast', 'rice', 'pasta', 'noodles', 'rice-paper', 'masa', 'teff', 'beans', 'chickpeas', 'lentils', 'broth', 'potato', 'onion', 'garlic', 'pumpkin', 'eggplant', 'saffron', 'chili', 'soy-sauce', 'fish-sauce', 'curry-paste', 'gochujang', 'tamarind', 'vanilla', 'berbere', 'garam-masala', 'ras-el-hanout', 'cumin', 'paprika', 'allspice', 'cardamom']);

  // ---------- what stays on the screen while she strolls ----------
  const bar = document.createElement('div'); bar.className = 'gs-hud'; w.pins.root.parentElement!.append(bar); const pic = (n: string): string => `<span class="pic">${art[n] ?? ''}</span>`; let last = '';
  function hud(): void {
    const s = store.get(); const need = left(); const { list, cart: c } = ui.s; const back2 = !!s.errand && !toFind(list, [], s.pantry).length; const total = sum(at, c, s.free);
    const html = `${list.length ? `<button class="list" data-a="cart" aria-label="Your list">${list.map((id) => `<span class="${need.includes(id) ? '' : 'ok'}">${pic(`i-${id}`)}</span>`).join('')}</button>` : ''}<div class="row">${back2 && !c.length ? `<button class="home" data-a="home">${pic(`r-${s.errand!.recipe}`)}Home to cook</button>` : ''}${mine ? `<button class="cart" data-a="cart" aria-label="Your cart">${pic('gs-cart')}${s.free || !c.length ? `<b>${c.length || ''}</b>` : `<b>${total}</b>${pic('coin')}`}</button>` : ''}</div>`;
    if (html !== last) { last = html; bar.innerHTML = html; } const names = new Set(need.map((id) => shelfOf(at, id)!.name)); for (const e of document.querySelectorAll<HTMLElement>('.pins .spot')) e.classList.toggle('gs-need', names.has(e.getAttribute('aria-label') ?? '')); glitter = shelves.filter((q) => need.some((id) => shelfOf(at, id) === q));
  }
  let glitter: Shelf[] = []; let spark = 0; p.each((dt) => { bar.classList.toggle('off', on || w.busy); if (on && ui.s.mode !== 'shelf') return; if ((spark -= dt) > 0) return; spark = 0.22; for (const s of glitter) { if (on) { if (s.id === ui.s.shelf) for (const q of slots) if (q.shelf === s.id && left().includes(q.id) && Math.random() < 0.6) fx.burst([q.at.x + Math.random() * 0.2 - 0.1, q.at.y, q.box.max.z + 0.05], { n: 2, up: 0.5, out: 0.3, fall: 0.2, size: 0.05, secs: 0.9, cols: GOLDEN }); } else { const t = tapOf(s.id); if (Math.abs(t.at[0] - w.me.x) < 7) fx.burst([t.at[0] + (Math.random() - 0.5) * t.box[0], 0.7 + Math.random() * 1.3, front(s) + 0.1], { n: 2, up: 0.5, out: 0.2, fall: 0.1, size: 0.075, secs: 1.2, cols: GOLDEN }); } } });
  bar.addEventListener('click', (e) => { const a = (e.target as HTMLElement).closest('button')?.dataset.a; if (!a || w.busy) return; sfx.pop(); if (a === 'home') home(); if (a === 'cart') openCart(); });
  const openCart = (): void => { take(); on = true; w.me.halt(); w.hidePins(true); grab(); const m = w.me; const x = Math.min(p.def.area[2] - 1, Math.max(p.def.area[0] + 1, m.x)); parked = [x + 0.45, m.z + 0.35, 0]; ui.set({ mode: 'cart' }); w.focus = { at: new THREE.Vector3(x + 0.2, 0.95, m.z), tall: 2.3, wide: 1.7, pitch: 20, clear: 1.2 }; m.faceAngle(35); w.sheet('basket', ctl); };
  const unsub = store.sub(() => { if (!on) hud(); });
  // Leaving with things in the cart: a reminder first, and next time they simply stay here.
  let told = false; const guard = (act: string): void => p.on(act, () => { if (ui.s.cart.length && !told) { told = true; const c = o.clerk(); if (c) w.say(c, ['gs-till', 'coin'], 2.4); openCart(); return; } sfx.pop(); void w.go(act.slice(3)); });
  p.leave(() => { unsub(); bar.remove(); pins.clear(); pins.root.remove(); melt(pile); melt(rich); for (const g of stock) melt(g); for (const g of [...loose]) gone(g); for (const k of kits.values()) for (const b of k.bits) { b.geo.dispose(); b.far.dispose(); } });
  later(0.05, hud); hud();
  return { ...R, /** Her tap on a shelf. */ open: (id: string) => { fx.drop(); open(id); }, extras, kit, one, gone, heap, melt, sign, take, startJob, till, guard, doors, slots, get on() { return on; }, get cart() { return cart; }, paint: () => { color = (color + 1) % o.cols; if (mine) { dressCart(); fx.jump(cart, 0.12); } else take(); }, get has() { return mine; }, stock };
}
export type Shopping = ReturnType<typeof shopping>;
