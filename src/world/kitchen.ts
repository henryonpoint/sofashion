import * as THREE from 'three';
import { sfx } from '../audio/sfx';
import { newId } from '../game/commands';
import { homecoming, isCooker, isFridge, served, stillOut, type Milestone } from '../game/kitchen';
import { canCook, missing, recipe, shop } from '../game/pantry';
import { autoPlace } from '../game/placement';
import type { Placed } from '../game/types';
import { store } from '../store';
import { art } from '../ui/art';
import '../ui/sheets/recipes.css';
import { ITEMS } from '../view/build';
import { hinge } from '../view/furniture';
import { near } from './bits';
import { around, courier, kitOf } from './courier';
import type { Decorator } from './decorate';
import { dish, loadFood } from './food';
import type { House } from './house';
import { serve } from './serve';
import { carryOn, takeaway } from './stairs';
import type { Place, World } from './world';

/** What the recipe book shows and calls. */
export interface BookCtl {
  /** The dish it opens at, or the fridge. */ at?: string; food?: boolean;
  /** The dish somebody is on the way with. */ coming: () => string | null;
  cook(id: string): void; run(id: string): void; deliver(id: string, packets: string[]): boolean; /** Somewhere to earn coins. */ go(to: string): void;
}
/** What the card after cooking shows and calls. */
export interface ServedCtl { id: string; stars: number; first: boolean; coins: number; star: number; won: Milestone[]; eat(): void; photo(): void; carry(): void }
/** In a kitchen the stove opens the recipe book and the fridge shows what is in it. True when that is what happened. */
const mine = new WeakMap<Decorator, (i: Placed) => boolean>();
export const inKitchen = (d: Decorator, i: Placed): boolean => mine.get(d)?.(i) ?? false;

/** Everything around the cooking in one home: the Cook button, the recipe book, groceries brought to the door, coming back from the store, and eating what she made. */
export function kitchen(w: World, p: Place, h: House): void {
  const d = h.rooms.find((r) => r.room.kind === 'kitchen'); if (!d) return; const kit = kitOf(w, p); let gone = false; p.leave(() => { gone = true; });
  let coming: string | null = null; let eating = 0; const home = p.def.id;
  const find = (is: (item: string) => boolean): Placed | undefined => d.state.items.find((i) => is(i.item));

  /** The food is fetched as soon as she is in the kitchen. Without a network everything goes on, only without seeing it. */
  const ready = (): Promise<unknown> => loadFood().catch(() => null); let sent = false; p.each(() => { if (!sent && h.home.now === d) { sent = true; void ready(); } });

  /* ---------- The Cook button ---------- */
  /** Over the stove, or over the best place to work when there is none. */
  const spot = { at: new THREE.Vector3(), stand: [d.at.x, d.at.z] as [number, number], face: [d.at.x, d.at.z] as [number, number] };
  const settle = (): void => {
    const area = (i: Placed): number => (ITEMS[i.item]!.surfaces ?? []).reduce((a, s) => (s.y > 0.68 && s.y < 1.02 ? a + s.w * s.d : a), 0); const i = find(isCooker) ?? [...d.state.items].filter((q) => !q.on && !q.wall && area(q) > 0.2).sort((a, b) => area(b) - area(a))[0];
    if (!i) { spot.at.set(d.at.x, 1.15, d.at.z - d.room.d / 2 + 0.3); spot.face = [d.at.x, d.at.z - d.room.d]; spot.stand = [d.at.x, d.at.z]; return; }
    const q = d.furniture.pose(i); const [, y, l] = ITEMS[i.item]!.size; const s = Math.sin(q.rot * Math.PI / 2); const c = Math.cos(q.rot * Math.PI / 2); const x = d.at.x + q.x; const z = d.at.z + q.z; spot.at.set(x + s * l * 0.2, Math.min(1.1, y) + 0.1, z + c * l * 0.2); spot.face = [x, z]; spot.stand = [x + s * (l / 2 + 0.4), z + c * (l / 2 + 0.4)];
  };
  const b = document.createElement('button'); b.className = 'kt-go'; b.setAttribute('aria-label', 'Cook'); b.innerHTML = `<span><i>${art['kt-cook']}</i>Cook</span>`; b.onclick = () => { if (!w.busy) { sfx.tap(); walk(); } };
  // It stays on the screen and beside every other button: a few times a second it looks where those are, and slides to the closest free place.
  const v = new THREE.Vector3(); let dx = 0; let dy = 0; let mx = 0; let my = 0; let look = 0; let t0 = 0;
  const free = (x: number, y: number, W: number, H: number): void => {
    const o = w.stage.canvas.getBoundingClientRect(); const l = [...document.querySelectorAll<HTMLElement>('.spot span,.hud button,.dressup,.home-go,.purse,.life-todo')].filter((e) => e.offsetWidth && (e.parentElement as HTMLElement).style.visibility !== 'hidden').map((e) => { const r = e.getBoundingClientRect(); return [r.left - o.left, r.top - o.top, r.right - o.left, r.bottom - o.top] as const; });
    let best = 1e9; for (let i = -9; i <= 9; i++) for (let j = -9; j <= 9; j++) { const X = Math.max(62, Math.min(W - 62, x)) + i * 22; const Y = Math.max(60, Math.min(H - 10, y)) + j * 22; if (X < 60 || X > W - 60 || Y < 58 || Y > H - 6) continue; const hit = l.reduce((n, r) => n + Math.max(0, Math.min(X + 58, r[2]) - Math.max(X - 58, r[0]) + 4) * Math.max(0, Math.min(Y, r[3]) - Math.max(Y - 56, r[1]) + 4), 0); const c = hit * 5 + Math.hypot(X - x, Y - y) + Math.hypot(X - x - dx, Y - y - dy) * 0.4; if (c < best) { best = c; dx = X - x; dy = Y - y; } }
  };
  const at = (): THREE.Vector3 => {
    const c = w.stage.canvas; const W = c.clientWidth; const H = c.clientHeight; v.copy(spot.at).project(w.cam); const x = (v.x + 1) / 2 * W; const y = (1 - v.y) / 2 * H; const t = performance.now() / 1000; const e = 1 - Math.exp(-Math.min(0.5, t - t0) * 9); t0 = t; if (h.home.now === d && !w.busy && t > look) { look = t + 0.25; free(x, y, W, H); } mx += (dx - mx) * e; my += (dy - my) * e;
    return v.set((x + mx) / W * 2 - 1, 1 - (y + my) / H * 2, v.z).unproject(w.cam);
  };
  w.pins.add(b, at); let was: unknown = null; p.each(() => { if (d.state !== was) { was = d.state; settle(); } const on = h.home.now === d && !eating && !coming; if (b.hidden === on) b.hidden = !on; });

  /* ---------- The recipe book ---------- */
  const open = (id?: string, food = false): void => { if (gone) return; w.sheet('recipes', { ...book, ...(id ? { at: id } : {}), food }); };
  /** As close to the stove as chairs and tables let her. The book opens even when she cannot get there. */
  const walk = (): void => { let there = false; const show = (): void => { if (there || gone) return; there = true; w.me.halt(); w.me.face(...spot.face); if (!w.busy) open(coming ?? undefined); }; w.me.stand(); w.me.go(p.grid, near(p.grid, spot.stand, around(p.grid, [w.me.x, w.me.z])), show); kit.later(3, show); };
  const swing = (i: Placed, secs = 2.2): void => d.play1(i.id, secs, (k, l) => hinge(l, k < 0.16 ? k / 0.16 : k > 0.82 ? (1 - k) / 0.18 : 1));
  mine.set(d, (i) => {
    if (isCooker(i.item)) { w.me.face(...spot.face); open(coming ?? undefined); return true; }
    if (!isFridge(i.item)) return false; sfx.door(); swing(i, 3); d.later(0.45, () => { if (!w.busy) open(undefined, true); }); return true;
  });
  const book: BookCtl = {
    coming: () => coming,
    cook: (id) => { const r = recipe(id); if (!r || !canCook(store.get().pantry, r) || gone) return; w.me.stand(); void Promise.all([import('./cooking'), ready()]).then(([{ cook }]) => { if (gone) return; cook(d, r, (done) => { if (gone) return; if (!done) { open(id); return; } plate(id, done.stars); }); }, () => { if (!gone) open(id); }); },
    run: (id) => { if (gone) return; store.set({ errand: { home, recipe: id } }); sfx.whoosh(); w.me.stand(); w.say(w.me, ['kt-run', 'm-grocery'], 1.6); void w.go('grocery'); },
    // Paid and put away at once, so nothing is lost if she goes out. The rest is for the fun of it.
    deliver: (id, packets) => { const s = store.get(); const got = coming ? null : shop(s, packets, true); if (!got) return false; store.set({ ...got, errand: stillOut(s.errand, got.pantry) }); if (!s.free) sfx.coin(); coming = id; void bring(id, packets); return true; },
    go: (to) => { void w.go(to); },
  };

  /* ---------- Groceries ---------- */
  const fridge = (): { i: Placed | undefined; at: THREE.Vector3; stand: [number, number] } => {
    const i = find(isFridge); if (!i) return { i, at: spot.at.clone().setY(0.9), stand: spot.stand }; const q = d.furniture.pose(i); const s = Math.sin(q.rot * Math.PI / 2); const c = Math.cos(q.rot * Math.PI / 2); const l = ITEMS[i.item]!.size[2] / 2; const [x, z] = [d.at.x + q.x, d.at.z + q.z];
    // A step to the side, so the open door and the food are not behind her.
    const side = x + 0.62 < d.at.x + d.room.w / 2 - 0.3 ? 0.62 : -0.62; return { i, at: new THREE.Vector3(x, Math.min(1.1, ITEMS[i.item]!.size[1] * 0.6), z), stand: [x + s * (l + 0.55) + c * side, z + c * (l + 0.55) - s * side] };
  };
  const people = courier(w, p, h, kit); const { food, meet } = people;
  async function bring(id: string, packets: string[]): Promise<void> { await ready(); if (gone) return; const bag = food.bag(packets); const met = await meet(bag); if (gone) return; await putAway(bag, packets, id, met); }
  /** Out of the bag, into the fridge, and back to the recipe. */
  async function putAway(bag: THREE.Object3D, ids: string[], id: string, inHand = true): Promise<void> {
    const f = fridge(); const { me } = w; const near = h.home.now === d; if (inHand && near && !w.busy && !me.walking && !me.sitting) { await Promise.race([new Promise<void>((r) => me.go(p.grid, f.stand, r)), kit.pause(4)]); if (gone) return; me.face(f.at.x, f.at.z); }
    if (f.i && near) { sfx.door(); swing(f.i, 1.7 + Math.min(8, new Set(ids).size) * 0.16); } await food.hop([...new Set(ids)].slice(0, 8), () => [me.x + Math.sin(me.ry) * 0.25, me.sitting ? 0.8 : 1.05, me.z + Math.cos(me.ry) * 0.25], f.at, (at) => { sfx.pop(); if (near) h.fx.burst(at, { n: 5, cols: ['#fff1b8', '#ffffff', '#9be8cc'], up: 0.9, out: 0.5, size: 0.05, secs: 0.6 }); });
    if (gone) return; food.gone(bag); if (coming === id) coming = null; if (!me.sitting && !me.walking && !w.busy) me.act('cheer', 1.2); sfx.sparkle();
    await kit.pause(0.7); if (gone) return; if (h.home.now === d && !w.busy && !me.walking && !d.on) open(id); else { w.say(me, [`r-${id}`, 'check'], 3); b.classList.add('new'); setTimeout(() => b.classList.remove('new'), 6000); }
  }
  // Back from the store. She may also come in by the front door: it waits until she is in the kitchen.
  let asked = false; p.each(() => {
    if (h.home.now !== d) { asked = false; return; } if (asked || w.busy || coming) return; asked = true; const e = store.get().errand; const how = homecoming(e, home, store.get().pantry); if (!e || !how) return; const r = recipe(e.recipe)!;
    if (how === 'short') { w.say(w.me, [...missing(store.get().pantry, r.needs).slice(0, 3).map((i) => `i-${i}`), 'question'], 3); return; }
    store.set({ errand: null }); coming = e.recipe; const ids = r.needs.slice(0, 6); void ready().then(() => { if (gone) return; const bag = food.bag(ids); w.me.doll.give(bag); w.me.act('hold', 1.1); w.say(w.me, ['kt-bag', 'heart'], 1.8); void kit.pause(0.8).then(() => { if (!gone) void putAway(bag, ids, e.recipe); }); });
  });

  /* ---------- Done: eat it, show it or take it along ---------- */
  const eat = serve(w, p, h, d, kit, people);
  /** A picture of her with the dish in her hands. */
  const photo = async (): Promise<void> => { eating++; for (let i = 0; i < 20 && w.busy && !gone; i++) await kit.pause(0.1); if (!gone) { w.life.camera(); while (!gone && w.life.ui.get().photo) await kit.pause(0.2); } eating--; };
  /** No Cook button in the picture while she eats. */
  const meal = async (id: string, first: boolean, company?: boolean): Promise<void> => { eating++; try { await eat(id, first, company); } finally { eating--; } };
  if (import.meta.env.DEV) Object.assign(window, { kt: { serve: (id: string, guest: boolean) => { void ready().then(() => meal(id, false, guest)); } } });
  function plate(id: string, stars: number): void {
    const s = store.get(); const r = recipe(id)!; const x = served(s, r, stars); store.set({ pantry: x.pantry, cooked: x.cooked, errand: stillOut(s.errand, x.pantry) }); store.earn(x.coins + x.won.reduce((a, m) => a + m.coins, 0), x.stars + x.won.reduce((a, m) => a + m.stars, 0)); for (const m of x.won) if (m.item) present(m.item, m.col ?? 0);
    const o = kit.food(dish(id)); o.removeFromParent(); w.me.stand(); w.me.faceAngle(0); w.me.doll.give(o); w.me.act('hold', 900); w.focus = { at: new THREE.Vector3(w.me.x, 1.12, w.me.z), tall: 2.1, wide: 1.5, pitch: 12, ease: 5 }; (x.first ? sfx.star : sfx.ding)(); h.fx.burst([w.me.x, 1.5, w.me.z + 0.3], { n: x.first || x.won.length ? 40 : 14, up: 2.4, out: 1.2 });
    let chosen = false; const then = (f: () => void) => (): void => { if (chosen || gone) return; chosen = true; end(f); }; const end = (f: () => void): void => { w.focus = null; w.me.act('idle', 0.01); w.me.doll.give(null); kit.drop(o); f(); };
    const ctl: ServedCtl = { id, stars, first: x.first, coins: x.coins, star: x.stars, won: x.won, eat: then(() => { void meal(id, x.first); }), photo: () => { if (chosen || gone) return; chosen = true; void photo().then(() => { if (!gone) end(() => { void meal(id, x.first); }); }); }, carry: then(() => { takeaway.parts = dish(id); takeaway.sc = 1; carryOn(p, h.fx); w.say(w.me, [`r-${id}`, 'go-out', 'heart'], 2.6); }) }; w.sheet('served', ctl);
  }
  /** Something for the kitchen arrives in a box. */
  function present(item: string, col: number): void {
    const box: Placed = { id: `parcel${newId()}`, item: 'moving-box', col: 0, rot: 0, x: 0, y: 0, z: 0, pack: [{ id: newId(), item, col, rot: 0, x: 0, y: 0, z: 0 }] }; const at = autoPlace(d!.room, d!.state, ITEMS, ITEMS['moving-box']!); d!.apply({ ...d!.state, items: [...d!.state.items, { ...box, ...(at ?? { z: d!.room.d / 2 - 0.45 }) }] }, false);
  }
}
