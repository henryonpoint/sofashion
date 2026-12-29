import * as THREE from 'three';
import { sfx, tone } from '../audio/sfx';
import { cupParts } from '../game/cafe';
import { kit } from '../game/guys';
import type { Part, Spot2 } from '../game/types';
import { store } from '../store';
import { colorOf, drawEmblem, drawName } from '../view/emblem';
import { airship, HighSky } from '../view/highsky';
import { toyMaterial } from '../view/material';
import { mixHex } from '../view/patterns';
import { clothesOf, lookOf } from '../world/crew';
import { drawPoster } from '../world/boss/room';
import { growthWall } from '../world/boss/growth';
import { company, grew, lift, Menu, sign } from '../world/hq';
import { thin } from '../world/hospital';
import type { Person } from '../world/person';
import { Play } from '../world/play';
import type { PlaceCode } from '../world/world';

/** The lobby of her company: the turning door, coffee, her emblem as big as a room, the gates that know her, and a glass elevator that climbs out of the roof with the whole city behind it. */
const LX = 7.7; const LZ = -2.55; const GATE = 4.35; const TOP = 15.4; const WALL = -4;
const CUP = (): Part[] => cupParts({ size: 's', drink: 'latte', top: 'heart', treat: 'none', col: 0 });
const BOXES: Part[] = ['#e8b57a', '#d99a5b', '#f0c896'].map((c, i): Part => ({ s: 'box', d: [0.36 - i * 0.05, 0.2, 0.28 - i * 0.03], p: [i * 0.02 - 0.02, i * 0.2, 0.1], c, r: 0.01 }));
const FERN: Part[] = [{ s: 'cyl', d: [0.1, 0.18, 0.13], p: [0, -0.04, 0.08], c: '#e58f4a', n: 12 }, ...Array.from({ length: 9 }, (_, i): Part => ({ s: 'ball', d: [0.13, 0.15, 0.11], p: [Math.sin(i * 2.4) * 0.13, 0.26 + i * 0.045, 0.08 + Math.cos(i * 2.4) * 0.1], c: ['#5f9a6c', '#7fb77a', '#4d8561'][i % 3]!, n: 7 }))];
/** People on their way: always in a hurry, never in a bad mood. */
const BUSY: { look: Parameters<Play['join']>[0]; wear: string[]; z: number; pace: number; has: Part[]; say: string[] }[] = [
  { look: { skin: 5, hair: 4, hairCol: 9, eyeCol: 3, lipCol: 2 }, wear: ['bow-blouse:2', 'pencil-skirt:0', 'slim-loafers:0'], z: 1.05, pace: 2.6, has: CUP(), say: ['coffee', 'heart'] },
  { look: { guy: 1, fringe: 3, lash: 0, skin: 11, hair: 2, tex: 2, hairCol: 1, eyeCol: 1 }, wear: ['oxford-shirt:1', 'pleated-trousers:0', 'slim-loafers:1'], z: 1.05, pace: 2.0, has: BOXES, say: ['question', 'k-paper', 'laugh'] },
  { look: { skin: 1, hair: 6, hairCol: 20, eyeCol: 5, freckles: 2 }, wear: ['cozy-sweater:1', 'wide-trousers:2', 'cloud-sneakers:0'], z: 1.05, pace: 1.7, has: FERN, say: ['hq-plant', 'heart'] },
];
const TALK: { r: string[]; m: string[]; end: string[] }[] = [
  { r: ['hello', 'crown'], m: ['hand', 'heart'], end: ['coffee', 'star'] }, { r: ['phone', 'phone', 'wow'], m: ['question'], end: ['pizza', 'laugh'] }, { r: ['hq-lift', 'dance', 'question'], m: ['laugh'], end: ['music', 'heart'] },
  { r: ['hq-plant', 'hello'], m: ['hq-plant', 'question'], end: ['hq-plant', 'heart', 'laugh'] }, { r: ['shoe', 'wow'], m: ['shoe', 'thumbs'], end: ['heart', 'heart'] }];
let turn = 0;

const code: PlaceCode = (w, p) => {
  const g = new Play(w, p); const { fx } = g; thin(w, p); let c = company(); let k = colorOf(c);

  // ---------- her emblem, the name of the company and two flags ----------
  const big = sign(g, 4.6, 3.7, 160, (x, W, H) => { const s = H * 0.7; if (store.get().company) { drawEmblem(x, c, { x: (W - s) / 2, y: 0, size: s, plain: true, ink: '#e9c67c' }); drawName(x, c, W / 2, H * 0.86, W * 0.98, H * 0.18, '#f3d591'); } else { x.strokeStyle = '#e9c67c'; x.lineWidth = 10; x.setLineDash([34, 22]); x.beginPath(); x.arc(W / 2, H * 0.4, s * 0.42, 0, 7); x.stroke(); x.setLineDash([]); x.fillStyle = '#e9c67c'; x.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2; const r = s * (i % 2 ? 0.09 : 0.21); x.lineTo(W / 2 + Math.cos(a) * r, H * 0.4 + Math.sin(a) * r); } x.fill(); } }, { clear: true, shine: true }); big.mesh.position.set(0, 3.3, WALL + 0.26);
  const flags = [-3.45, 3.45].map((x) => { const f = sign(g, 0.8, 2.9, 120, (q, W, H) => { const v = q.createLinearGradient(0, 0, 0, H); v.addColorStop(0, k.hex); v.addColorStop(1, mixHex(k.hex, k.deep, 0.4)); q.fillStyle = v; q.beginPath(); q.moveTo(0, 0); q.lineTo(W, 0); q.lineTo(W, H * 0.92); q.lineTo(W / 2, H); q.lineTo(0, H * 0.92); q.fill(); q.strokeStyle = '#e6c582'; q.lineWidth = 5; q.beginPath(); q.moveTo(8, 0); q.lineTo(8, H * 0.908); q.lineTo(W / 2, H * 0.985); q.lineTo(W - 8, H * 0.908); q.lineTo(W - 8, 0); q.stroke(); if (store.get().company) drawEmblem(q, c, { x: W * 0.14, y: H * 0.14, size: W * 0.72 }); }, { clear: true }); f.mesh.position.set(x, 3.75, WALL + 0.24); return f; });
  // The newest poster of the company hangs over the armchairs.
  // What the company has made so far, on the wall by the elevator. Hung when she has a company.
  let grows: ReturnType<typeof growthWall> | null = null; const hung = (): void => { if (!grows && store.get().company) { grows = growthWall(w, g, [11.95, 1.0, 0.2], -90); } }; hung(); p.each(hung);
  const near = new Menu(w.pins.root.parentElement!); p.leave(() => near.gone());
  p.on('wall', () => { if (w.busy) return; if (!grows) { found(); return; } sfx.pop(); const done = (): void => { near.hide(); g.end(); w.me.faceAngle(0); w.me.act('model', 1.6); }; g.begin({ at: new THREE.Vector3(11.4, 1.95, 0.2), tall: 3.1, wide: 3.3, yaw: -72, pitch: 5 }); w.say(w.me, ['crown', 'heart'], 1.8); near.show([], { pic: 'fe-off', label: 'Back', tap: done }); w.grab = { down: () => false, drag: () => {}, up: () => {}, tap: () => { done(); return true; } }; });
  const ad = sign(g, 1.38, 1.84, 260, (x, W, H) => { x.fillStyle = k.pale; x.fillRect(0, 0, W, H); }); ad.mesh.position.set(-5.3, 2.45, WALL + 0.12); const poster = (): void => { const m = ad.mesh.material.map!; const o = document.createElement('canvas'); o.width = (m.image as HTMLCanvasElement).width; o.height = (m.image as HTMLCanvasElement).height; void drawPoster(w.stage.renderer, o).then(() => { if (w.place !== p) return; (m.image as HTMLCanvasElement).getContext('2d')!.drawImage(o, 0, 0); m.needsUpdate = true; }); }; g.later(0.3, poster);
  const redraw = (): void => { c = company(); k = colorOf(c); big.redraw(); for (const f of flags) f.redraw(); poster(); };

  // ---------- the way out: the door turns when somebody is near it ----------
  const spin = p.built.props.get('spin')!; const home = spin.position.clone(); let v = 0.25; let a = 0;
  p.each((dt) => { const near = p.people.some((q) => Math.hypot(q.x - home.x, q.z - home.z) < 1.9); v += ((near ? 1.7 : 0.22) - v) * (1 - Math.exp(-dt * 2)); a -= v * dt; spin.rotation.y = a; });
  p.on('go:avenue.hqlobby', () => { if (w.busy) return; w.busy = true; v = 4; sfx.whoosh(); w.me.go(p.grid, [home.x, home.z + 0.3], () => w.me.faceAngle(180)); g.later(0.7, () => { w.busy = false; void w.go('avenue.hqlobby'); }); });

  // ---------- the city behind the elevator: far below at the top, and all round her at the bottom ----------
  const sky = new HighSky({ front: 7, badge: (x) => airship(x, k.hex, k.deep, (q, l, t, s) => drawEmblem(q, c, { x: l, y: t, size: s })) }); p.leave(() => sky.dispose());
  const glass = new THREE.BufferGeometry(); const quads: [number, number, number, number, number][] = [[LX - 3.05, LX + 3.05, 0, 6.5, WALL + 0.1], [-16, 24, 6.5, TOP + 9, WALL - 0.3]]; glass.setAttribute('position', new THREE.Float32BufferAttribute(quads.flatMap(([x0, x1, y0, y1, z]) => [x0, y0, z, x1, y0, z, x1, y1, z, x0, y0, z, x1, y1, z, x0, y1, z]), 3)); g.add(new THREE.Mesh(glass, sky.mat));
  p.each((dt) => { sky.look(store.get().time); const h = Math.min(1, y / (TOP * 0.8)); const q = h * h * (3 - 2 * h); sky.mat.uniforms.uEye!.value = y + 1.6 + (1 - q) * 5.2; sky.update(dt); });

  // ---------- the elevator ----------
  const car = p.built.props.get('car')!; let y = 0; let speed = 0; let open = 0; let want = 0; let to: number | null = null; let inside = false; let then: (() => void) | null = null;
  const pane = g.keep(toyMaterial({ alpha: 0.16 })); for (const m of [...car.children]) if (m.userData.g === 'l' || m.userData.g === 'r') { const q = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 2.34), pane); q.geometry.setAttribute('color', new THREE.BufferAttribute(new Uint8Array(16).fill(235), 4, true)); q.position.set(m.userData.g === 'l' ? -0.48 : 0.48, 1.28, 0.86); q.renderOrder = 3; g.add(q, m); }
  p.ground((x, z) => (Math.abs(x - LX) < 1 && z < LZ + 0.85 ? y + 0.08 : 0)); const watch = (): void => { w.focus = { at: new THREE.Vector3(LX, y + 1.55, LZ), tall: 5.2, wide: 3.7, pitch: 5 + Math.min(6, y * 0.4), ease: 5 }; };
  const ride = (goal: number, done: () => void): void => { to = goal; then = done; w.busy = true; w.hidePins(true); sfx.ding(); };
  let hold = 0; const FLOORS = [7.1, 10.8, 14.5]; let past = 0;
  p.each((dt) => {
    open += (want - open) * (1 - Math.exp(-dt * 6)); for (const m of car.children) if (m.userData.g === 'l' || m.userData.g === 'r') { const s = m.userData.g === 'l' ? -1 : 1; const q = 1 - open * 0.86; m.scale.x = q; m.position.x = s * 0.96 * (1 - q); }
    if (to !== null) { w.busy = true; if ((hold -= dt) < 0) { const left = to - y; const top = Math.min(4.6, 0.35 + Math.abs(left) * 1.5); speed += Math.max(-dt * 3.4, Math.min(dt * 3.4, Math.sign(left) * top - speed)); y += speed * dt; const n = FLOORS.filter((f) => f < y).length; if (n !== past) { past = n; tone(740 + n * 110, 740 + n * 110, 0.1, 0.04, 'sine'); } if (Math.abs(to - y) < 0.03) { y = to; speed = 0; to = null; const f = then; then = null; f?.(); } } watch(); }
    car.position.y = y;
  });
  const up = (): void => {
    if (w.busy || inside) return; w.busy = true; want = 1; sfx.ding(); g.later(0.45, () => w.me.go(p.grid, [LX, LZ + 0.1], () => w.me.faceAngle(0)));
    g.later(1.5, () => { inside = true; w.me.halt(); w.me.put([LX, LZ + 0.05], 0); want = 0; hold = 0.5; w.hidePins(true); ride(TOP, () => { sfx.ding(); sfx.sparkle(); lift.riding = true; w.busy = false; void w.go('hq.lift'); }); g.later(2, () => w.say(w.me, [{ day: 'sun', sunset: 'sunset', night: 'moon' }[store.get().time], 'wow'], 2)); });
  };
  // She may have come down in it.
  if (lift.riding) { lift.riding = false; y = TOP; past = 3; inside = true; hold = 0.4; w.me.put([LX, LZ + 0.05], 0); watch(); ride(0, () => { want = 1; sfx.ding(); g.later(0.5, () => { inside = false; w.busy = false; w.focus = null; w.hidePins(false); w.me.go(p.grid, [LX, -0.6], () => { w.me.faceAngle(0); want = 0; }); }); }); }
  const found = (): void => w.sheet('founding', { done: () => { if (w.place !== p) return; redraw(); sfx.applause(); for (const x of [-1.6, 0, 1.6]) fx.burst([x, 4, WALL + 1], { n: 40, up: 2.4, out: 2, secs: 2.4, cols: [k.hex, k.pale, '#f0c96f', '#fffaf4'] }); for (const q of p.people) q.act('cheer', 2.6); g.begin({ at: new THREE.Vector3(0, 2.7, -2), tall: 6, wide: 4.6, pitch: 5 }); g.later(3, () => { g.end(); w.busy = true; w.me.go(p.grid, [LX, -1.2], () => { w.busy = false; up(); }); }); } });
  p.on('lift', () => { if (store.get().company) up(); else found(); });

  // ---------- the front desk ----------
  let desk: Person | null = null; let bar: Person | null = null; g.join(lookOf('hq-desk'), clothesOf('hq-desk'), [0, -2.75], 0, (q) => { desk = q; q.doll.pose = 'idle'; g.later(1, () => { if (Math.abs(w.me.x) < 12 && !inside && !w.busy) { q.act('wave', 1.6); w.say(q, store.get().company ? ['hello', 'crown', 'heart'] : ['hello', 'star', 'question'], 2.4); } }); });
  p.on('hello', () => {
    if (!store.get().company) { sfx.ding(); desk?.act('cheer', 1.6); found(); return; } const l = TALK[turn++ % TALK.length]!; if (!desk) return; const q = desk; sfx.ding(); w.me.act('wave', 1); q.act('laugh', 1.4); w.say(q, l.r, 2);
    g.later(1.7, () => { w.me.act('laugh', 1.2); w.say(w.me, l.m, 1.6); }); g.later(3.1, () => { q.act('cheer', 1.2); w.say(q, l.end, 2.2); });
  });
  p.on('sign', () => { if (store.get().company) { sfx.pop(); w.sheet('founding', { edit: true, done: () => { if (w.place === p) { redraw(); } } }); } else found(); }); p.each(() => { const n = store.get().company; if (n && (n.sign !== c.sign || n.col !== c.col || n.name !== c.name)) redraw(); });

  // ---------- coffee ----------
  g.join(lookOf('hq-barista'), clothesOf('hq-barista'), [-7.2, -3.05], 0, (q) => { bar = q; });
  p.on('coffee', () => { sfx.coffee(); fx.burst([-7.75, 1.6, -2.1], { n: 14, up: 1, out: 0.3, fall: -0.2, size: 0.09, secs: 1.2, cols: ['#ffffff', '#f4efe8'] }); bar?.act('work', 1.3); if (bar) w.say(bar, ['coffee', 'crown'], 1.4); g.later(1.4, () => { sfx.ding(); bar?.act('cheer', 1); fx.hold({ parts: CUP() }, 16, false); w.say(w.me, ['coffee', 'heart'], 1.8); }); });

  // ---------- people on their way, and the gates that let them through ----------
  const walk = (q: Person, b: (typeof BUSY)[number], i: number): void => { const ends: Spot2[] = [[-9.4 + i * 0.5, b.z - 0.2 + i * 0.35], [10.2 - i * 0.7, b.z - 0.25 + i * 0.1]]; let n = i % 2; const next = (): void => { n = 1 - n; q.go(p.grid, ends[n]!, () => { q.faceAngle(n ? 170 : -170); g.later(1.4 + Math.random() * 3, next); }); }; g.later(i * 1.1, next); };
  BUSY.forEach((b, i) => g.join(b.look, kit(b.wear), [i * 3 - 6, b.z + i * 0.2], 90, (q) => { const o = g.make(b.has, null); q.doll.give(o); q.pace = b.pace; walk(q, b, i); let said = false; p.each(() => { const d = Math.hypot(q.x - w.me.x, q.z - w.me.z); if (d < 1.1 && !said && !w.busy) { said = true; w.say(q, b.say, 1.6); } else if (d > 5) said = false; }); }));
  const gates = p.built.props.get('gates')!; let gate = 0; let was = false;
  p.each((dt) => { const near = p.people.some((q) => Math.abs(q.x - GATE) < 1.25); if (near && !was) { const me = Math.abs(w.me.x - GATE) < 1.3; if (me) { tone(880, 880, 0.08, 0.05, 'sine'); tone(1174, 1174, 0.14, 0.05, 'sine', 0.09); fx.burst([GATE - 0.3, 1.1, w.me.z], { n: 8, up: 0.8, out: 0.4, size: 0.05, cols: ['#9be0b0', '#fffaf4'] }); } } was = near; gate += ((near ? 1 : 0) - gate) * (1 - Math.exp(-dt * 9)); for (const m of gates.children) { const s = m.userData.g === 'l' ? -1 : m.userData.g === 'r' ? 1 : 0; if (s) m.position.z = s * gate * 0.44; } });

  if (!inside) grew(w, p, g, 1);
};
export default code;
