import * as THREE from 'three';
import { sfx } from '../audio/sfx';
import type { Part } from '../game/types';
import { store } from '../store';
import { colorOf, drawEmblem, drawName } from '../view/emblem';
import { mixHex } from '../view/patterns';
import { company, sign, sizeNow, Menu } from './hq';
import { Play } from './play';
import type { Place, World } from './world';

/** Her tower on the avenue: glass and brass in the color of the company. With every size it stands taller and has more on top: a roof garden, a landing place, a golden crown with a light. */
const X = 52.4; const F = -2.4; const TALL = [21, 26, 32, 38] as const; const BRASS = '#d8b26a'; const GREEN = ['#5f9a6c', '#7fb77a', '#4d8561', '#93c58a'];
const box = (w: number, h: number, d: number, x: number, y: number, z: number, c: string, more: Partial<Part> = {}): Part => ({ s: 'box', d: [w, h, d], p: [x, y, z], c, r: 0, ...more }) as Part;

/** Everything above the entrance. The middle of the front is at 0, 0, 0. */
function shaft(size: number, col: string, deep: string): Part[] {
  const H = TALL[size]!; const glass = mixHex(col, '#bfe0ea', 0.62); const dark = mixHex(deep, '#4a6478', 0.55); const p: Part[] = []; const cut = [0.5, 0.78]; const wide = [9.8, 8.0, 5.8];
  // Three blocks, each a little slimmer than the one below, with a terrace between them.
  const y0 = 7.6; const ys = [y0, y0 + (H - y0) * cut[0]!, y0 + (H - y0) * cut[1]!, H]; let seed = size * 7 + 3; const rnd = (): number => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let b = 0; b < 3; b++) {
    const w = wide[b]!; const lo = ys[b]!; const hi = ys[b + 1]!; const n = [7, 6, 4][b]!; const z = -b * 0.5; p.push(box(w, hi - lo, 3, 0, lo, -1.5 + z, dark), box(w + 0.3, 0.28, 3.3, 0, hi - 0.14, -1.5 + z, '#fffaf4'), box(w + 0.34, 0.08, 3.34, 0, hi - 0.2, -1.5 + z, BRASS, { f: 'metal' } as Partial<Part>));
    const step = w / n; const floors = Math.floor((hi - lo - 0.3) / 1.25); const fh = (hi - lo - 0.3) / floors;
    for (let i = 0; i < n; i++) for (let j = 0; j < floors; j++) { const k = rnd(); p.push(box(step - 0.16, fh - 0.22, 0.05, -w / 2 + (i + 0.5) * step, lo + 0.12 + j * fh, z + 0.02, k < 0.3 ? '#ffe9b8' : k < 0.62 ? glass : mixHex(glass, '#ffffff', 0.4), { g: 'pane' })); }
    for (let i = 0; i <= n; i++) p.push(box(0.1, hi - lo - 0.2, 0.14, -w / 2 + i * step, lo, z + 0.06, i % n ? '#fffaf4' : BRASS));
    if (b < 2) for (let i = 0; i < 8; i++) { const s = i % 2 ? 1 : -1; const x = s * (wide[b + 1]! / 2 + 0.25 + (i >> 1) * 0.16); if (Math.abs(x) < w / 2) p.push({ s: 'ball', d: [0.3, 0.3 + (i % 3) * 0.08, 0.3], p: [x, hi + 0.3, z - 0.3 - (i % 3) * 0.3], c: GREEN[i % 4]!, n: 8, g: 'sway' }); }
  }
  const [a, b, t] = [ys[1]!, ys[2]!, ys[3]!]; const z = -1;
  if (size === 0) p.push(box(3, 0.9, 1.6, 0, t + 0.1, z - 1.2, '#fffaf4'), box(3.1, 0.1, 1.7, 0, t + 1, z - 1.2, BRASS));
  if (size >= 1) {
    // The roof garden: trees, a pergola and lamps on a string.
    for (let i = 0; i < (size > 2 ? 4 : 7); i++) { const x = -2.4 + i * (size > 2 ? 1.6 : 0.8); p.push({ s: 'ball', d: [0.44, 0.5 + (i % 3) * 0.14, 0.4], p: [x, t + 0.6 + (i % 2) * 0.25, z - 0.4 - (i % 2) * 0.9], c: GREEN[i % 4]!, n: 9, g: 'sway' }); } for (const s of [-1, 1]) p.push(box(0.1, 1.9, 0.1, s * 2.5, t, z, '#fffaf4'), box(0.5, 0.34, 0.5, s * 3.3, b + 0.02, z + 0.2, '#e58fa6'));
    p.push(box(5.4, 0.1, 0.9, 0, t + 1.9, z - 0.2, '#fffaf4')); for (let i = 0; i < 9; i++) p.push({ s: 'ball', d: [0.08, 0.1, 0.08], p: [-2.4 + i * 0.6, t + 1.62 - Math.sin(i / 8 * Math.PI) * 0.35, z + 0.3], c: '#ffe08a', n: 6, g: 'glow' });
    for (const s of [-1, 1]) p.push(box(0.09, a - 8, 0.06, s * 4.98, 7.8, 0.12, mixHex(col, '#ffffff', 0.3), { g: 'neon' }));
  }
  if (size >= 2) {
    // A landing place on a terrace that sticks out, with a star and a ring of lights.
    const hx = 4.4; const hy = b + 0.5; p.push({ s: 'cyl', d: [1.75, 0.22], p: [hx, hy, 0.6], c: '#4b4a5c', n: 28 }, { s: 'torus', d: [1.45, 0.07], p: [hx, hy + 0.24, 0.6], e: [90, 0, 0], c: '#ffe08a', n: 28 }, { s: 'flat', shape: 'star', d: [1.5, 1.5, 0.03], p: [hx, hy + 0.25, 0.6], e: [-90, 0, 0], c: '#fffaf4' }, { s: 'cone', d: [1.2, 1.9], p: [hx - 0.4, hy, 0.1], e: [180, 0, 0], c: BRASS, n: 16 });
    for (let i = 0; i < 10; i++) p.push({ s: 'ball', d: [0.09], p: [hx + Math.sin(i * 0.628) * 1.7, hy + 0.27, 0.6 + Math.cos(i * 0.628) * 1.7], c: '#8ff0ff', n: 6, g: 'glow' });
    // The helicopter rests: a round cabin, a tail, two skids.
    const k = mixHex(col, '#ffffff', 0.12); p.push({ s: 'ball', d: [0.78, 0.6, 0.55], p: [hx - 0.1, hy + 0.98, 0.6], c: k, n: 16 }, { s: 'ball', d: [0.46, 0.44, 0.5], p: [hx - 0.46, hy + 1.04, 0.62], c: '#cfeaf4', n: 14 }, box(1.5, 0.18, 0.16, hx + 1.1, hy + 1.05, 0.6, k), box(0.12, 0.6, 0.07, hx + 1.8, hy + 1.05, 0.6, BRASS), box(0.12, 0.3, 0.12, hx - 0.05, hy + 1.5, 0.6, '#4b4a5c'), box(3.2, 0.04, 0.14, hx - 0.05, hy + 1.8, 0.6, '#4b4a5c'), ...[-0.35, 0.35].map((q) => box(1.4, 0.06, 0.06, hx, hy + 0.28, 0.6 + q, '#4b4a5c')));
  }
  if (size >= 3) {
    // The crown: golden rays, and a star that can be seen from everywhere.
    for (let i = -3; i <= 3; i++) p.push({ s: 'box', d: [0.34, 3.4 - Math.abs(i) * 0.55, 0.3], p: [i * 0.75, t + 1.9, z - 0.9], e: [0, 0, -i * 5], c: BRASS, r: 0, f: 'metal' } as Part); p.push({ s: 'cyl', d: [0.1, 3.2], p: [0, t + 5, z - 0.9], c: BRASS, n: 8 }, { s: 'flat', shape: 'star', d: [1.5, 1.5, 0.34], p: [0, t + 8.6, z - 0.9], c: '#ffe08a', g: 'glow' }, { s: 'halo', d: [3.4, 3.4], p: [0, t + 8.6, z - 0.5], c: '#ffe3a0', g: 'halo', n: 20 });
    for (const s of [-1, 1]) p.push(box(0.09, b - a - 0.4, 0.06, s * 4.08, a + 0.2, -0.38, '#ffe3a0', { g: 'neon' }));
  }
  return p;
}

export function tower(w: World, p: Place): void {
  const g = new Play(w, p); const c = company(); const k = colorOf(c); const has = !!store.get().company; const size = sizeNow(); const H = TALL[size]!; const menu = new Menu(w.pins.root.parentElement!); p.leave(() => menu.gone());
  const top = g.make(shaft(size, k.hex, k.deep)); top.position.set(X, 0, F); const near = (): boolean => Math.abs(w.cam.position.x - X) < 34; p.each(() => { top.visible = near(); });
  // The name over the door in brass letters. Before she has founded it there is a golden star: here is room for something new.
  const name = sign(g, 9.6, 2, 110, (x, W, h) => { const s = h * 0.86; if (has) { x.font = '100px sans-serif'; drawEmblem(x, c, { x: W * 0.03, y: h * 0.07, size: s, plain: true, ink: '#f0cf88' }); drawName(x, c, W * 0.6, h * 0.5, W * 0.7, h * 0.6, '#f0cf88'); } else { x.fillStyle = '#f0cf88'; for (const [u, r] of [[0.5, 0.4], [0.36, 0.2], [0.64, 0.2]] as const) { x.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2; const q = h * r * (i % 2 ? 0.45 : 1); x.lineTo(W * u + Math.cos(a) * q, h / 2 + Math.sin(a) * q); } x.fill(); } } }, { clear: true, shine: true }); name.mesh.position.set(X, 6.2, F + 0.13);
  // High up, for the whole town: the emblem on a round plate.
  if (has) { const hi = (H - 7.6) * 0.22; const r = Math.min(3.8, hi - 0.5); const e = sign(g, r, r, 90, (x, W, h) => { x.fillStyle = k.deep; x.beginPath(); x.arc(W / 2, h / 2, W / 2, 0, 7); x.fill(); x.strokeStyle = '#f0cf88'; x.lineWidth = W * 0.035; x.beginPath(); x.arc(W / 2, h / 2, W * 0.475, 0, 7); x.stroke(); drawEmblem(x, c, { x: W * 0.17, y: h * 0.17, size: W * 0.66, plain: true, ink: '#ffe3a0' }); }, { clear: true, shine: true }); e.mesh.position.set(X, H - hi / 2, F - 0.84); p.each(() => { e.mesh.visible = top.visible; }); }
  // The turning door.
  const spin = new THREE.Group(); const wing: Part[] = [0, 1, 2, 3].flatMap((i): Part[] => { const a = i * Math.PI / 2; return [{ s: 'box', d: [1.2, 2.45, 0.03], p: [Math.cos(a) * 0.62, 0.08, Math.sin(a) * 0.62], e: [0, -i * 90, 0], c: '#cfe8ee', r: 0, g: 'glass' }, { s: 'box', d: [0.06, 2.45, 0.06], p: [Math.cos(a) * 1.22, 0.08, Math.sin(a) * 1.22], c: BRASS, r: 0 }, { s: 'box', d: [1.1, 0.06, 0.07], p: [Math.cos(a) * 0.6, 1.05, Math.sin(a) * 0.6], e: [0, -i * 90, 0], c: BRASS, r: 0 }]; }); spin.add(g.make(wing, null)); spin.position.set(X, 0, F + 0.5); g.add(spin);
  let v = 0.3; let a = 0; p.each((dt) => { if (!top.visible) return; const close = p.people.some((q) => Math.hypot(q.x - X, q.z - F - 0.5) < 2.4); v += ((close ? 1.6 : 0.25) - v) * (1 - Math.exp(-dt * 2)); a -= v * dt; spin.rotation.y = a; });
  p.on('go:hqlobby', () => { if (w.busy) return; w.busy = true; v = 4.5; sfx.whoosh(); w.me.go(p.grid, [X, F + 1.6], () => w.me.faceAngle(180)); g.later(0.6, () => { w.busy = false; void w.go('hqlobby'); }); });
  // All of it, from the door to the top.
  const down = (): void => { menu.hide(); g.end(); };
  p.on('tower', () => { sfx.whoosh(); g.begin({ at: new THREE.Vector3(X, (H + 9) / 2 - 1.5, F - 1), tall: H + 13, wide: 15, pitch: 2, ease: 2, far: 200 }); w.me.act('wave', 1.6); if (has) g.later(1.2, () => { sfx.sparkle(); for (const s of [-1, 1]) g.fx.burst([X + s * 3, H + 1, F], { n: 26, up: 3, out: 3, secs: 2.6, size: 0.3, cols: [k.hex, k.pale, '#f0c96f'] }); }); menu.show([], { pic: 'fe-off', label: 'Back', tap: down }); w.grab = { down: () => false, drag: () => {}, up: () => {}, tap: () => { down(); return true; } }; });
}
