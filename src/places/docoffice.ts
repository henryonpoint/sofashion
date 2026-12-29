import * as THREE from 'three';
import { sfx, tone } from '../audio/sfx';
import room from '../data/rooms/docoffice.json';
import { cupParts } from '../game/cafe';
import { rankOf } from '../game/doctor';
import type { Part, RoomDef } from '../game/types';
import { store } from '../store';
import { art } from '../ui/art';
import { ITEMS } from '../view/build';
import { elevator, locker, party } from '../world/hospital';
import { react } from '../world/reactions';
import { makeHouse } from '../world/house';
import { Play } from '../world/play';
import type { PlaceCode } from '../world/world';

const GOLD = '#d9b26a';
/** With the title Senior doctor: her own little coffee cart. */
const CART: Part[] = [{ s: 'box', d: [0.44, 0.035, 0.78], p: [0, 0.74, 0], c: '#fffaf4', r: 0.012 }, { s: 'box', d: [0.42, 0.03, 0.74], p: [0, 0.24, 0], c: '#c99a6c', r: 0.01 }, ...[-1, 1].flatMap((x): Part[] => [-1, 1].flatMap((z): Part[] => [{ s: 'cyl', d: [0.014, 0.7], p: [x * 0.19, 0.06, z * 0.35], c: GOLD, n: 8 }, { s: 'ball', d: [0.035, 0.035, 0.035], p: [x * 0.19, 0.035, z * 0.35], c: '#7a6a5e', n: 9 }])),
  { s: 'box', d: [0.32, 0.36, 0.34], p: [0, 0.775, -0.14], c: '#a9c4a7', r: 0.05 }, { s: 'box', d: [0.33, 0.03, 0.36], p: [0, 1.13, -0.14], c: GOLD, r: 0.01 }, { s: 'cyl', d: [0.025, 0.09], p: [-0.19, 0.95, -0.14], c: GOLD, n: 9 }, { s: 'cyl', d: [0.045, 0.07, 0.055], p: [-0.12, 0.775, 0.16], c: '#f7e3dc', n: 12 }, { s: 'cyl', d: [0.045, 0.07, 0.055], p: [0.03, 0.775, 0.2], c: '#fffaf4', n: 12 }, { s: 'cyl', d: [0.045, 0.07, 0.055], p: [-0.05, 0.775, 0.3], c: '#e8807f', n: 12 }, { s: 'box', d: [0.3, 0.16, 0.5], p: [0, 0.27, 0], c: '#e3c096', r: 0.04 }, ...[0, 1, 2, 3].map((i): Part => ({ s: 'ball', d: [0.07, 0.05, 0.07], p: [(i % 2) * 0.12 - 0.06, 0.44, i * 0.11 - 0.17], c: ['#e58f8d', '#f6cf6e', '#a9c4a7', '#fffaf4'][i]!, n: 9 }))];
/** With the title Chief doctor: a golden heart on a marble stand. */
const STAND: Part[] = [{ s: 'cyl', d: [0.24, 0.05], c: '#c99a6c', n: 24 }, { s: 'cyl', d: [0.17, 0.72], p: [0, 0.05, 0], c: '#fffaf4', n: 24, f: 'marble' }, { s: 'cyl', d: [0.22, 0.05], p: [0, 0.77, 0], c: '#fffaf4', n: 24, f: 'marble' }]; const HEART: Part[] = [{ s: 'flat', shape: 'heart', d: [0.4, 0.38, 0.12], p: [0, 0.03, 0], c: '#f0c355', n: 6 }, { s: 'flat', shape: 'leaf', d: [0.08, 0.17, 0.03], p: [-0.04, 0.16, 0.075], e: [0, 0, -38], c: '#fff3c4', n: 5 }, { s: 'cyl', d: [0.03, 0.05], c: '#e0b04a', n: 10 }];
/** What the exam room keeps from its patients: pictures by name, or drawn ones. It may not be there. */
const more = Object.values(import.meta.glob<{ thanks?: () => unknown }>('../game/clinic.ts', { eager: true }))[0];
const CARDS = ['hp-heart', 'flower', 'hp-teddy', 'sun', 'hp-cast', 'cat', 'star', 'hp-soup', 'hp-fish', 'hp-chair', 'heart', 'hp-flowers']; const PAPER = ['#fff8ec', '#f9dcd5', '#dfeadb', '#fbeec8', '#dce8f3', '#e9e0f4'];
const MOST = 12;

const code: PlaceCode = (w, p) => {
  // 'curtain' is in makeHouse
  const house = makeHouse(w, p, [{ def: room as unknown as RoomDef, name: 'My office', icon: 'hp-office' }], { out: 'ward.lift' }); w.pins.root.parentElement!.querySelector('.home-go .homes-go')?.remove();
  // The chair is hidden behind the desk: a touch on the desk opens the laptop, and she sits down there.
  const room0 = house.rooms[0]!; p.on('thing docoffice', (t) => {
    const l = room0.state.items; const i = l.find((q) => `docoffice/${q.id}` === t.id); if (!i) return; const def = ITEMS[i.item]!; react(room0, i, def); if (def.cat !== 'table' || def.tap !== 'tv') return;
    const c = l.find((q) => ITEMS[q.item]?.tap === 'seat' && Math.hypot(q.x - i.x, q.z - i.z) < 0.95); if (c) g.later(0.5, () => { if (!w.busy && !room0.on) w.use(`docoffice/${c.id}`); });
  });
  const g = new Play(w, p); const { fx } = g; elevator(w, p, g, 'lift'); locker(w, p, g, 'locker'); party(w, p, g);
  const s = store.get(); const rank = Math.max(1, rankOf(s.doctor, s.free));

  // ---------- thank-you cards on a string over the window: one for each patient, up to twelve ----------
  const got = ((): string[] => { try { const l = more?.thanks?.(); return Array.isArray(l) ? l.filter((q): q is string => typeof q === 'string' && (q in art || q.startsWith('data:image'))) : []; } catch { return []; } })();
  const n = Math.min(MOST, Math.max(3, s.doctor)); const list = [...got.slice(-n), ...CARDS].slice(0, n); const C = 128; const paper = document.createElement('canvas'); paper.width = C * MOST; paper.height = 160; const x = paper.getContext('2d')!;
  const tex = g.keep(new THREE.CanvasTexture(paper)); tex.colorSpace = THREE.SRGBColorSpace; const mat = g.keep(new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide, toneMapped: false })); let here = true; p.leave(() => { here = false; });
  const cards = list.map((q, i) => {
    x.fillStyle = PAPER[i % PAPER.length]!; x.fillRect(i * C, 0, C, 160); x.strokeStyle = '#ffffff'; x.lineWidth = 8; x.strokeRect(i * C + 4, 4, C - 8, 152); const m = new Image(); m.onload = () => { if (!here) return; x.drawImage(m, i * C + 22, 34, C - 44, C - 44); tex.needsUpdate = true; }; m.src = q.startsWith('data:') ? q : `data:image/svg+xml,${encodeURIComponent(art[q]!.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" '))}`;
    const geo = new THREE.PlaneGeometry(0.25, 0.31); geo.translate(0, -0.155, 0); const uv = geo.attributes.uv as THREE.BufferAttribute; for (let k = 0; k < uv.count; k++) uv.setX(k, (i + uv.getX(k)) / MOST); const o = g.add(new THREE.Mesh(geo, mat)); const u = n > 1 ? i / (n - 1) : 0.5; const half = Math.min(2.05, n * 0.17); o.position.set(-0.35 + (u * 2 - 1) * half, 2.93 - (1 - (u * 2 - 1) ** 2) * 0.12, -2.44); return o;
  });
  g.make([{ s: 'tube', d: [0.006], pts: [-1, -0.5, 0, 0.5, 1].map((q): [number, number, number] => [-0.35 + q * 2.25, 2.94 - (1 - q * q) * 0.12, -2.45]), c: GOLD, n: 12 }]); let breeze = 0; let read = 0;
  p.each((dt, t) => { breeze = Math.max(0, breeze - dt * 0.5); cards.forEach((o, i) => { o.rotation.z = Math.sin(t * 1.4 + i * 1.7) * 0.03 + Math.sin(t * 9 + i) * 0.16 * breeze; }); const l = { day: 1, sunset: 0.92, night: 0.72 }[store.get().time]; mat.color.setRGB(l, l * 0.985, l * 0.96); });
  p.on('cards', () => { breeze = 1; sfx.shuffle(); w.me.act('cheer', 1.6); const q = list[read++ % list.length]!; w.say(w.me, [q in art ? q : 'hp-card', 'heart'], 2); fx.burst([-0.35, 2.7, -2.2], { n: 16, up: 0.6, out: 2, fall: 0.5, secs: 1.6, cols: ['#f7b8b4', '#f6cf6e', '#fffaf4'] }); });

  // ---------- what comes with each title ----------
  g.make([{ s: 'box', d: [0.62, 0.2, 0.03], c: '#c99a6c', r: 0.012, f: 'woodx' }, ...Array.from({ length: rank }, (_, i): Part => ({ s: 'flat', shape: 'heart', d: [0.12, 0.11, 0.03], p: [(i - (rank - 1) / 2) * 0.16, 0.045, 0.025], c: '#f0c355' }))]).position.set(-2.85, 2.45, -2.47);
  if (rank >= 2) {
    const o = g.make(CART); o.position.set(3.12, 0, 0.95); p.grid.block(3.12, 0.95, 0.5, 0.85, 0); p.tap({ id: 'espresso', label: 'Coffee', at: [3.12, 0, 0.95], box: [0.5, 1.2, 0.85], icon: 'coffee', stand: [2.4, 1.0], face: 90, act: 'espresso' });
    p.on('espresso', () => { sfx.coffee(); fx.jump(o, 0.04); fx.burst([3, 1.3, 0.85], { n: 12, up: 0.9, out: 0.3, fall: -0.2, size: 0.08, secs: 1.2, cols: ['#ffffff'] }); g.later(1.3, () => { sfx.ding(); fx.hold({ parts: cupParts({ size: 's', drink: 'latte', top: 'heart', treat: 'none', col: 0 }) }, 14, false); w.say(w.me, ['coffee', 'heart'], 1.6); }); });
  }
  if (rank >= 3) {
    g.make(STAND).position.set(-3.05, 0, 2.15); const h = g.make(HEART); h.position.set(-3.05, 0.84, 2.15); p.grid.block(-3.05, 2.15, 0.5, 0.5, 0); let spin = 0; p.each((dt) => { spin = Math.max(0, spin - dt * 4); h.rotation.y += dt * (0.35 + spin); });
    p.tap({ id: 'gold', label: 'Golden heart', at: [-3.05, 0, 2.15], box: [0.5, 1.35, 0.5], icon: 'hp-chief', stand: [-2.35, 2.2], face: -90, act: 'gold' }); p.on('gold', () => { spin = 12; [523, 659, 784, 1047].forEach((f, i) => g.later(i * 0.13, () => tone(f, f, 0.3, 0.06, 'triangle'))); fx.burst([-3.05, 1.3, 2.15], { n: 26, up: 1.8, out: 1, cols: ['#ffe08a', '#fff3c4', '#f0c355'] }); w.me.act('cheer', 1.8); });
  }
};
export default code;
