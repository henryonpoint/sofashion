import * as THREE from 'three';
import { sfx } from '../../audio/sfx';
import { drinkName, FRUITS, POOLS, suits } from '../../game/slides';
import { garment } from '../../game/outfit';
import type { Part, Vec3 } from '../../game/types';
import { store } from '../../store';
import type { WaterSheet } from '../../ui/sheets/water';
import { COLSETS } from '../../view/shapes';
import { sendHome } from '../deliver';
import type { Person } from '../person';
import { carry, RINGS, type Park } from './park';

/** A tall glass with one layer for each fruit, a slice on the rim and a straw. */
const glass = (l: readonly number[], full = l.length / 3): Part[] => { const h = 0.17; const n = Math.max(1, l.length); return [{ s: 'cyl', d: [0.036, 0.012], c: '#e9fbfb', n: 14 }, ...l.map((i, q): Part => ({ s: 'cyl', d: [0.036 + q * 0.004, h * full / n + 0.001, 0.04 + q * 0.004], p: [0, 0.012 + q * h * full / n, 0], c: FRUITS[i]!.c, n: 14 })), { s: 'torus', d: [0.052, 0.004], p: [0, h + 0.018, 0], e: [90, 0, 0], c: '#ffffff', n: 16 }, ...(l.length ? [{ s: 'cyl', d: [0.032, 0.012], p: [0.05, h + 0.012, 0], e: [90, 0, 20], c: '#ffd95e', n: 12 }, { s: 'cyl', d: [0.02, 0.014], p: [0.05, h + 0.012, 0.001], e: [90, 0, 20], c: '#fffbe6', n: 10 }, { s: 'cyl', d: [0.006, 0.2], p: [-0.015, 0.06, 0], e: [0, 0, 12], c: '#25a9ab', n: 6 }] satisfies Part[] : [])]; };
const FOOD: { id: string; name: string; pic: string; price: number; parts: Part[] }[] = [
  { id: 'melon', name: 'Watermelon', pic: 'wp-melon', price: 0, parts: [{ s: 'flat', d: [0.2, 0.17, 0.035], shape: 'tri', p: [0, 0.12, 0], c: '#ff6e74', n: 2 }, { s: 'box', d: [0.2, 0.025, 0.04], p: [0, 0.2, 0], c: '#6fbf5f', r: 0.01 }] },
  { id: 'pop', name: 'Ice pop', pic: 'wp-ice', price: 5, parts: [{ s: 'cyl', d: [0.009, 0.1], c: '#d3a06c', n: 6 }, { s: 'box', d: [0.075, 0.06, 0.03], p: [0, 0.08, 0], c: '#7fd8c4', r: 0.012 }, { s: 'box', d: [0.075, 0.05, 0.03], p: [0, 0.13, 0], c: '#ffd95e', r: 0.008 }, { s: 'box', d: [0.075, 0.06, 0.03], p: [0, 0.17, 0], c: '#ff7a86', r: 0.02 }] },
  { id: 'cup', name: 'Fruit cup', pic: 'wp-cup', price: 6, parts: [{ s: 'cyl', d: [0.036, 0.09, 0.048], c: '#e9fbfb', n: 14 }, ...['#ff9d3c', '#ff5470', '#8cc63f', '#ffe05c', '#7a63c9'].map((c, i): Part => ({ s: 'ball', d: [0.022, 0.02, 0.022], p: [Math.sin(i * 1.26) * 0.026, 0.1, Math.cos(i * 1.26) * 0.026], c, n: 8 })), { s: 'ball', d: [0.022, 0.02, 0.022], p: [0, 0.125, 0], c: '#ff5470', n: 8 }] },
  { id: 'ice', name: 'Shaved ice', pic: 'wp-shaved', price: 7, parts: [{ s: 'cone', d: [0.05, 0.13], p: [0, 0.03, 0], e: [180, 0, 0], c: '#fff3e2', n: 14 }, ...['#ff9ec0', '#7fdcdf', '#ffd95e'].map((c, i): Part => ({ s: 'ball', d: [0.036, 0.042, 0.036], p: [Math.sin(i * 2.1) * 0.02, 0.075, Math.cos(i * 2.1) * 0.02], c, n: 12 }))] },
];

/** The bar in the lagoon, snacks, warm pool, cabins, towels and the shop. */
export function comforts(k: Park, river: { start(n: number): Promise<void> }) {
  const { w, p, hud, fx } = k; const sheet = (s: WaterSheet): void => w.sheet('water', s); let host: Person | null = null; let on: 'bar' | 'hot' | null = null; const seat: Vec3 = [0, 0, 0]; let snap = true; const does = new Map<string, () => void>(); const set = (id: string, f: () => void): void => { does.set(id, f); }; let cup: THREE.Group | null = null;
  const show = (l: number[]): void => { k.k.drop(cup); cup = k.k.make(glass(l)); cup.position.set(-2.8, 1.12, -4.88); cup.scale.setScalar(1.5); fx.jump(cup, 0.2); if (l.length) { host?.act('work', 1.2); fx.burst([-2.8, 1.4, -4.8], { n: 8, cols: [FRUITS[l[l.length - 1]!]!.c], up: 1.3, size: 0.05 }); sfx.bubbles(); } };
  const stop = (): void => { if (!on) return; const was = on; on = null; k.k.drop(cup); cup = null; w.me.stand(); w.me.put(was === 'bar' ? [-3.4, -3.7] : [POOLS.hot.x, -2.9], 0); k.end(was); sfx.splash(); };
  set('bar', () => { if (on) return; void k.suit.wear(); on = 'bar'; snap = true; seat[0] = -3.35; seat[1] = 0.23; seat[2] = -4.25; carry(w.me, seat, 180, 'sit'); k.begin('bar', stop); if (host) { host.face(-3.35, -4.2); host.act('wave', 1.4); } show([]); const mixing = (): void => { sheet({ kind: 'juice', mix: show, done: (l) => { k.k.drop(cup); cup = null; const c = glass(l, 1); fx.hold({ parts: c }, 16); w.me.doll.pose = 'hold'; sfx.coffee(); w.say(w.me, [drinkName(l), 'heart'], 2.6); if (store.once('juice:first')) store.earn(5); } }); }; const keys = (): void => hud.keys([{ label: 'Mix a juice', pic: 'wp-juice', main: true, f: () => { show([]); mixing(); } }, { label: 'Get out', pic: 'wp-out', f: stop }], ''); keys(); mixing(); });
  set('hot', () => { if (on) return; void k.suit.wear(); on = 'hot'; snap = true; seat[0] = POOLS.hot.x + 0.1; seat[1] = -0.36; seat[2] = POOLS.hot.z - 0.52; carry(w.me, seat, 6, 'sit'); k.begin('hot', stop, { tap: () => { sfx.bubbles(); k.splash(POOLS.hot.x, POOLS.hot.z, 0.35); } }); sfx.bubbles(); hud.keys([{ label: 'Get out', pic: 'wp-out', f: stop }], 'Ahh, warm'); k.k.later(3, () => { if (on === 'hot') hud.say(''); }); w.say(w.me, ['heart'], 2); });
  set('snack', () => sheet({ kind: 'food', list: FOOD, buy: (id) => { const f = FOOD.find((q) => q.id === id)!; if (f.price) { if (store.get().coins < f.price) { sfx.nope(); return; } store.earn(-f.price); sfx.coin(); } fx.hold({ parts: f.parts }, 10); sfx.ding(); w.say(w.me, [f.pic, 'heart'], 2); } }));
  set('towel', () => { const c = ['#ff8f78', '#25a9ab', '#ffc75f', '#ffb9cf'][Math.floor(Math.random() * 4)]!; fx.hold({ parts: [{ s: 'box', d: [0.26, 0.05, 0.2], p: [0.05, 0.02, 0.02], c: '#fff3e2', r: 0.02 }, { s: 'box', d: [0.26, 0.05, 0.2], p: [0.05, 0.07, 0.02], c, r: 0.02 }] }, 7, false); sfx.brush(); fx.burst([w.me.x, 1.2, w.me.z], { n: 12, cols: ['#ffffff', c], up: 1.2 }); w.say(w.me, ['wp-towel', 'heart'], 2); });
  const names = suits((id, price) => store.has(id, price));
  set('cabin', () => { const go = (): void => sheet({ kind: 'suit', now: () => ({ which: k.suit.which, on: k.suit.on, own: k.suit.own }), list: names.map((s) => { const g = garment.get(s.id)!; return { ...s, name: g.name, c: [...g.cols[s.col]!], own: store.has(s.id, g.price) && g.price > 0 }; }), wear: (o) => { void k.suit.wear(!!o, o ?? undefined); fx.burst([w.me.x, 1, w.me.z], { n: 16, up: 2, cols: ['#ffffff', '#7fdcdf', '#ffc75f'] }); } }); if (!k.suit.on) { void k.suit.wear(); fx.burst([w.me.x, 1, w.me.z], { n: 22, up: 2.2, cols: ['#ffffff', '#7fdcdf', '#ffc75f'] }); } go(); });
  set('river', () => sheet({ kind: 'rings', rings: RINGS, pick: (n) => void river.start(n) }));
  const shades = ['round-shades', 'heart-shades'].flatMap((id) => { const g = garment.get(id); return g ? [g] : []; }).slice(0, 1); const item = (id: string, name: string, pic: string, price: number) => ({ id, name, pic, price, cols: COLSETS[id === 'water-ring-donut' ? 'water-donut' : id === 'water-ring-lemon' ? 'water-lemon' : 'water-towel']!.map((c) => (id === 'water-ring-lemon' ? c[0]! : c[1]!)), own: false });
  set('shop', () => { sheet({ kind: 'shop', list: [item('water-ring-donut', 'Donut ring', 'wp-r-donut', 18), item('water-ring-lemon', 'Citrus ring', 'wp-r-lemon', 18), item('water-towel', 'Towel', 'wp-towel', 0), ...shades.map((g) => ({ id: g.id, name: 'Sunglasses', pic: 'wp-glasses', price: g.price, own: false }))], buy: async (id, col) => {
    const g = garment.get(id); if (g) { if (!store.buy(id, g.price)) { sfx.nope(); return 'poor'; } sfx.coin(); store.dress('glasses', { id, col: 0 }); k.suit.shades = true; await w.dress(); w.me.act('model', 2.4); return 'worn'; }
    const price = id === 'water-towel' ? 0 : 18; if (price && !store.buy(`item:${id}`, price)) { sfx.nope(); return 'poor'; } const ok = await sendHome(id, col).catch(() => false); if (ok) { sfx.coin(); sfx.sparkle(); } else sfx.nope(); return ok ? 'home' : 'full';
  } }); });
  set('pearl', () => { const o = p.built.props.get('shell'); fx.jump(o, 0.16); sfx.sparkle(); fx.burst([-8.6, 0.5, -9], { n: 16, cols: ['#fffaf2', '#ffd9e6', '#ffd0c2'], up: 2 }); });
  p.each((_, t) => { if (!on) return; if (on === 'hot') { seat[1] = -0.36 + Math.sin(t * 1.4) * 0.01; w.focus = { at: new THREE.Vector3(POOLS.hot.x, 0.7, POOLS.hot.z), tall: 3.6, wide: 3.0, yaw: -16, pitch: 27, ease: snap ? 5 : 4 }; } else { if (!w.me.doll.seated) carry(w.me, seat, 180, 'sit'); const wide = w.stage.canvas.clientWidth > w.stage.canvas.clientHeight; w.focus = { at: new THREE.Vector3(-3.5, 1.15, -4.7), tall: wide ? 3.2 : 4.1, wide: 2.9, yaw: 24, pitch: 12, ease: 5 }; } snap = false; });
  p.leave(() => { on = null; });
  return { host: (q: Person): void => { host = q; }, stop, does };
}
