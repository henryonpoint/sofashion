// The harbor: a promenade under the skyline, a light show she leads, the ferry, garden towers and old stone houses.
import * as THREE from 'three';
import { sfx, tone } from '../audio/sfx';
import { behind } from '../game/homes';
import type { Part, Spot2 } from '../game/types';
import { store } from '../store';
import { toyTown } from '../view/material';
import { bayFolk } from '../world/asia/folk';
import { afloat, bob, ferry, junk, sampan } from '../world/asia/harbor/boats';
import { bank, deep, ground, stall, STALL } from '../world/asia/harbor/bank';
import { Desk, pay } from '../world/asia/harbor/kit';
import { landed, Trip } from '../world/asia/harbor/ride';
import { show } from '../world/asia/harbor/show';
import { LOW, Skyline } from '../world/asia/harbor/skyline';
import { Water } from '../world/asia/harbor/water';
import { zither } from '../world/asia/harbor/zither';
import { Play } from '../world/play';
import { B, C, S } from '../world/rides/kit';
import type { PlaceCode } from '../world/world';

const straw = (x: number, y: number, c: string): Part => C(0.007, 0.16, x, y, 0, c, 6, { e: [0, 0, -14] });
const DRINKS: { pic: string; label: string; cost: number; parts: Part[] }[] = [
  { pic: 'ah-coco', label: 'Coconut', cost: 5, parts: [S(0.085, 0.09, 0.085, 0, -0.01, 0, '#7fb85f', 12), C(0.062, 0.02, 0, 0.145, 0, '#fff8ea', 12), C(0.05, 0.004, 0, 0.163, 0, '#eef4e4', 12), straw(0.02, 0.13, '#ff7fa8'), S(0.03, 0.014, 0.03, -0.05, 0.155, 0.02, '#ff8fc4', 7), S(0.011, 0.012, 0.011, -0.05, 0.172, 0.02, '#ffd95e', 5)] },
  { pic: 'ah-lychee', label: 'Lychee', cost: 4, parts: [C(0.038, 0.14, 0, 0, 0, '#ffb0cc', 12, { d: [0.036, 0.14, 0.046] }), C(0.047, 0.02, 0, 0.14, 0, '#fff', 12), ...[0, 1, 2].map((i): Part => S(0.018, 0.018, 0.018, -0.02 + i * 0.02, 0.15, (i % 2) * 0.02, '#fffafa', 7)), straw(0.012, 0.13, '#5fc0b0')] },
  { pic: 'ah-pop', label: 'Mango', cost: 3, parts: [B(0.012, 0.09, 0.012, 0, -0.02, 0, '#e8c79a', { r: 0 }), B(0.075, 0.15, 0.036, 0, 0.06, 0, '#ffd24a', { r: 0.016 }), B(0.077, 0.05, 0.038, 0, 0.1, 0, '#ff8f5f', { r: 0.01 })] },
];

const code: PlaceCode = (w, p) => {
  const g = new Play(w, p); const photos = (urls: string[]): void => w.sheet('as-photos', { urls }); const desk = new Desk(g, photos); p.ground(ground); const sky = new Skyline(g); const sea = new Water(g, deep); const b = bank(g); const s = store.get().season;
  const boat = afloat(g, ferry(), -9.6, LOW, -9.4); const red = afloat(g, junk(), 14, LOW, -44); const small = afloat(g, sampan(), 5.4, LOW, -7.4, 0.35); const at = g.add(new THREE.Mesh(stall().geometry(), toyTown)); at.position.set(STALL.x, 0, STALL.z);
  sea.lamp(0, -8, -9, 1.5, 0.5, '#ffc477'); sea.lamp(1, 5.4, -7.4, 0.5, 0.45, '#ff9a3f');
  const act = show(g, desk, sky); const trip = new Trip(g, desk, sea, boat, { way: 1, to: 'as-island.start', ashore: [-8, -1.6], boats: [{ o: red, x: 26, z: -68 }], photos: (l) => { landed(); photos(l); } }); const urls = landed(); if (urls.length) g.later(1.4, () => { if (!w.busy) photos(urls); });
  p.each((dt, t) => { sky.step(dt); act.step(dt); sea.step(store.get().time); b.lights.step(); if (!trip.riding) bob(boat, t, LOW, 0.6); bob(red, t, LOW, 1.6); bob(small, t, LOW, 1); red.position.x += dt * 0.35; if (red.position.x > 75 && !trip.riding) red.position.x = -60; sea.boat(1, red, 0.5, Math.PI / 2); });
  p.on('show', () => act.start()); p.on('ferry', () => trip.start());

  // ---------- drinks ----------
  p.on('drinks', () => { if (desk.on) return; w.me.put([-22.1, -2.45], 24); sfx.pop(); desk.open('drinks', { view: () => ({ at: [-21.3, desk.tall ? 1.1 : 1.4, -3], tall: desk.tall ? 5.2 : 3.5, wide: 2.7, pitch: 6, ease: 5 }), leave: 'Not now', pals: [[-23.2, -2.2, 30], [-20, -2.1, -14]], knobs: DRINKS.map((d) => ({ pic: d.pic, label: d.label, tap: () => { if (!pay(g, d.cost)) return; desk.close(); g.fx.hold({ parts: d.parts, sc: 1.35 }, 24); w.say(w.me, [d.pic, 'heart'], 2.2); } })) }); });

  // ---------- the garden towers ----------
  const COLS = ['#ff6fb5', '#5fe0e8', '#ffcf5c', '#b68aff', '#7ef0a8']; let c = 0; let song = 0;
  const wake = (i: number): void => { const col = COLS[c++ % COLS.length]!; b.grove.wake(i, col); g.later(0.45, () => b.grove.wake(4, col)); [0, 4, 7, 12, 16].forEach((n, k) => { const f = 330 * 2 ** ((n + [0, 2, 5, 7][song % 4]!) / 12); tone(f, f, 0.9, 0.035, 'triangle', k * 0.16); }); song++; const q = b.grove.at[i]!; g.fx.burst([q.x, 6, q.z + 2], { n: 16, up: 0.5, out: 1.8, fall: 0.5, cols: [col, '#ffffff', '#ffd3ee'], size: 0.09, secs: 3, soft: true }); if (store.once('as-grove')) g.later(1.5, () => { store.earn(5, 1); sfx.star(); w.say(w.me, ['ah-tree', 'star'], 2); }); };
  p.on('grove', () => { if (desk.on) return; const X = Math.max(23.6, Math.min(30.6, w.me.x)); w.me.put([X, -5], 0); const glow = { at: new THREE.Vector3(X, 3.9, -3.6), col: '#ffc4e2', r: 4 }; w.extraLamps.push(glow);
    desk.open('grove', { view: () => ({ at: [X, desk.tall ? 5.5 : 4.9, -5], tall: desk.tall ? 11.6 : 7.4, pitch: desk.tall ? 1 : 2, ease: 2.6 }), leave: 'Done', pals: [[X - 1.1, -5, 14], [X + 1.1, -5, -14]], knobs: [{ pic: 'ah-tree', label: 'Glow', big: true, tap: () => { wake(b.grove.near(X + [0, 3.5, -3.5][song % 3]!)); w.me.act('cheer', 1.2); } }, { pic: 'camera', label: 'Photo', tap: () => { desk.shoot({ at: [X, 5, -5], tall: 9.4, pitch: 1 }); } }], step: () => {}, end: () => { const k = w.extraLamps.indexOf(glow); if (k >= 0) w.extraLamps.splice(k, 1); } });
    w.grab = { down: () => true, drag: () => {}, up: () => {}, tap: (q) => { const r = w.stage.canvas.getBoundingClientRect(); wake(b.grove.near(X + ((q.x - r.left) / r.width - 0.5) * (desk.tall ? 7 : 16))); return true; } }; wake(b.grove.near(X)); });

  // ---------- her home up there ----------
  p.on('home', () => { sfx.pop(); if (behind('as-harbor.home', store.get()).length) void w.go('as-sky.door'); else w.sheet('homes', { at: 'as-harbor.home', pick: 'as-sky' }); });

  // ---------- people ----------
  p.on('zither', zither(g, desk));
  const juice = bayFolk(s, { spot: 'street' }); g.join(juice.look, juice.outfit, [-20.7, -4.15], 0, (q) => { let n = 2; p.each((dt) => { if ((n -= dt) < 0) { n = 4 + Math.random() * 6; q.act(desk.id === 'drinks' || Math.random() < 0.4 ? 'work' : 'wave', 2); } }); });
  const look = bayFolk(s, { old: true }); g.join(look.look, look.outfit, [-0.4, -2.6], 8, (q) => q.sit([-0.4, 0.5, -2.52], 8));
  const PATH: Spot2[][] = [[[-24.5, -1.4], [-12, 0.6], [-3.5, -1.2], [7, 0.9]], [[30, -0.6], [21, 1.2], [12, -1], [5.2, 1.6]]]; const company = w.life.meeting.with.length > 0 || store.get().plan?.place === 'as-harbor'; for (const l of PATH.slice(company ? 1 : 0)) { const f = bayFolk(s, { spot: store.get().time === 'night' ? 'night' : 'street' }); g.join(f.look, f.outfit, l[0]!, 0, (q) => { let n = 1 + Math.random() * 3; let i = 1; p.each((dt) => { if (!q.walking && !q.sitting && (n -= dt) < 0) { n = 6 + Math.random() * 8; q.go(p.grid, l[i++ % l.length]!); } }); }); }
};
export default code;
