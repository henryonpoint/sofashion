import * as THREE from 'three';
import { sfx } from '../audio/sfx';
import type { Part, Vec3 } from '../game/types';
import { behind } from '../game/homes';
import { kept, openBoard, SHAPES } from '../game/keepsakes';
import { store } from '../store';
import { buildProp } from '../view/build';
import { makeBoard } from '../view/board';
import { makeSea } from '../view/sea';
import { Fx } from '../world/fx';
import { domeOut } from '../world/club/dome';
import { subwayStairs } from '../world/stairs';
import type { PlaceCode } from '../world/world';

const pick = <T,>(l: readonly T[]): T => l[Math.floor(Math.random() * l.length)]!;
const PIER = -13; const FOAM = ['#ffffff', '#bfeeff', '#8fe0ff'];
const sand = '#eec98a'; const sandD = '#dcb273';
const tower = (x: number, z: number, r: number, h: number): Part[] => [{ s: 'cyl', d: [r * 1.12, h, r], p: [x, 0, z], c: sand, n: 14 }, { s: 'cyl', d: [r * 1.15, 0.05], p: [x, h - 0.03, z], c: sandD, n: 14 }, ...[0, 1, 2, 3, 4].map((i): Part => ({ s: 'box', d: [0.05, 0.06, 0.05], p: [x + Math.sin(i * 1.257) * r * 0.95, h + 0.01, z + Math.cos(i * 1.257) * r * 0.95], c: sand, r: 0 }))];
/** The sandcastle, one tap at a time. */
const STAGES: Part[][] = [
  [{ s: 'cyl', d: [0.62, 0.16, 0.54], p: [0, 0, 0], c: sandD, n: 18, sc: [1.15, 1, 0.8] }],
  [...tower(-0.4, 0.05, 0.15, 0.5), ...tower(0.4, 0.05, 0.15, 0.5)],
  [{ s: 'box', d: [0.62, 0.36, 0.22], p: [0, 0.1, 0.05], c: sand, r: 0.02 }, { s: 'flat', d: [0.2, 0.26, 0.05], p: [0, 0.24, 0.17], shape: 'arch', c: '#a8743e', n: 5 }, { s: 'box', d: [0.07, 0.07, 0.22], p: [-0.24, 0.46, 0.05], rep: [4, 0.16, 0, 0], c: sand, r: 0 }],
  [...tower(0, -0.16, 0.2, 0.78), { s: 'cone', d: [0.23, 0.26], p: [0, 0.8, -0.16], c: '#ff8fb8', n: 14 }, { s: 'cone', d: [0.17, 0.2], p: [-0.4, 0.52, 0.05], c: '#6fcbe8', n: 12, mir: 'x' }],
  [{ s: 'cyl', d: [0.01, 0.3], p: [0, 1.04, -0.16], c: 'white', n: 5 }, { s: 'flat', d: [0.2, 0.14, 0.015], p: [0.1, 1.26, -0.16], shape: 'heart', c: 'hot', n: 5 }, ...[-0.5, -0.25, 0.25, 0.5].map((x, i): Part => ({ s: 'ball', d: [0.05, 0.04, 0.03], p: [x, 0.13, 0.44 - Math.abs(x) * 0.2], c: ['#ffb3cf', '#fff4f8', '#ffd95e', '#cdb1ff'][i]!, n: 7 }))],
];
let built = 0; const found = new Set<string>();

const code: PlaceCode = (w, p) => {
  domeOut(w, p); // the dance club out in the sea; p.on('club') is in there
  const fx = new Fx(w, p); const root = p.built.root; const season = store.get().season; const winter = season === 'winter'; const own: THREE.Object3D[] = [];
  const add = (parts: Part[], x: number, y: number, z: number): THREE.Group => { const o = buildProp({ parts }); o.position.set(x, y, z); root.add(o); own.push(o); return o; };
  const sea = makeSea(-6, 29, 150, winter ? '#a9d9e2' : '#8ce6da', winter ? '#5f93bf' : '#3aa5dc'); root.add(sea);
  p.leave(() => { for (const o of own) o.traverse((m) => { if (m instanceof THREE.Mesh) m.geometry.dispose(); }); sea.geometry.dispose(); sea.material.dispose(); });
  const onPier = (x: number, z: number): boolean => Math.abs(x - PIER) < 1.6 && z < -3.7;
  p.ground((x, z) => (onPier(x, z) ? Math.min(0.4, (-3.7 - z) * 0.44) : z < -5.6 ? Math.max(-0.12, (z + 5.6) * 0.1) : 0));
  subwayStairs(w, p, [-13.3, 4.0], 'beach'); // p.on('down') is in there
  for (let x = p.def.area[0]; x < p.def.area[2]; x += 0.25) for (let z = p.def.area[1]; z < -7.3; z += 0.25) if (Math.abs(x + 0.125 - PIER) > 1.4 || z < -12.7) p.grid.block(x + 0.125, z + 0.125, 0.02, 0.02, 0, 0.12);
  // Splashes where she paddles.
  let wet = 0; p.each((dt) => { if (w.me.walking && w.me.z < -6 && !onPier(w.me.x, w.me.z) && (wet -= dt) < 0) { wet = 0.16; fx.burst([w.me.x, 0.05, w.me.z], { n: 5, cols: FOAM, up: 1.7, out: 0.7, size: 0.06, secs: 0.6 }); if (Math.random() < 0.3) sfx.splash(); } });

  // Her home by the water: straight in when there is one, otherwise the chooser shows them all.
  p.on('house', () => { sfx.pop(); const mine = behind('beach.house', store.get()); if (mine.length === 1) void w.go(`${mine[0]!.id}.door`); else w.sheet('homes', { at: 'beach.house' }); });
  // The big wheel, boats, gulls.
  const wheel = p.built.props.get('wheel')!; const cabin = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const c = ['#ff8fb8', '#ffd95e', '#6fcbe8', '#9be8cc'][i % 4]!; const o = add([{ s: 'box', d: [0.8, 0.5, 0.6], p: [0, -1.0, 0], c, r: 0.1 }, { s: 'box', d: [0.9, 0.1, 0.7], p: [0, -0.2, 0], c: 'white', r: 0.03 }, { s: 'box', d: [0.05, 0.42, 0.05], p: [0.36, -0.6, 0.26], c: 'white', r: 0, mir: 'xz' }], 0, 0, 0); return o; });
  p.each((_, t) => { wheel.rotation.z = -t * 0.12; cabin.forEach((o, i) => { const a = i * Math.PI / 4 + t * 0.12; o.position.set(-14 + Math.sin(a) * 4.1, 5.5 + Math.cos(a) * 4.1, -27); o.rotation.z = Math.sin(t * 0.9 + i) * 0.06; }); });
  const boats = ['boat1', 'boat2', 'boat3'].map((n) => p.built.props.get(n)); const bx = [4, -5, 11];
  p.each((_, t) => boats.forEach((o, i) => { if (!o) return; if (i === 1) o.position.z = -34; o.position.x = bx[i]! + Math.sin(t * 0.045 + i * 2) * 5; o.position.y = Math.sin(t * 1.1 + i) * 0.06; o.rotation.z = Math.sin(t * 0.9 + i * 2) * 0.05; }));
  const gulls = [0, 1, 2].map(() => add([{ s: 'ball', d: [0.06, 0.055, 0.2], c: 'white', n: 8 }, { s: 'ball', d: [0.34, 0.016, 0.08], p: [0.3, 0.06, 0], c: '#dfe6f5', n: 8, g: 'r' }, { s: 'ball', d: [0.34, 0.016, 0.08], p: [-0.3, 0.06, 0], c: '#dfe6f5', n: 8, g: 'l' }, { s: 'cone', d: [0.02, 0.07], p: [0, 0.03, 0.22], e: [90, 0, 0], c: 'orange', n: 5 }], 0, 0, 0));
  p.each((_, t) => gulls.forEach((o, i) => { const a = t * 0.22 + i * 2.1; o.position.set(Math.sin(a) * (9 + i * 2), 5.6 + i * 0.7 + Math.sin(t * 0.6 + i) * 0.4, -12 + Math.cos(a) * 5); o.rotation.set(0, a + Math.PI / 2, 0.25); for (const c of o.children) if (c.userData.g) c.rotation.z = (c.userData.g === 'r' ? 1 : -1) * (Math.sin(t * 5 + i * 2) * 0.35 * Math.max(0, Math.sin(t * 0.7 + i)) + 0.12); }));

  p.on('treat', (t) => { const c = pick(['#ff9ec4', '#9be8cc', '#cdb1ff', '#8a5a44', '#ffd95e']); const c2 = pick(['#fff4dc', '#ff9ec4', '#ffe08a']); fx.hold({ parts: [{ s: 'cone', d: [0.05, 0.15], e: [180, 0, 0], c: '#f0b46a', n: 12 }, { s: 'ball', d: [0.062], p: [0, 0.12, 0], c, n: 12 }, { s: 'ball', d: [0.05], p: [0, 0.21, 0], c: c2, n: 12 }, { s: 'ball', d: [0.014], p: [0, 0.305, 0], c: 'red', n: 6 }] }, 8); sfx.ding(); fx.burst([t.at[0], 1.5, t.at[2] + 1.1], { n: 14, cols: [c, c2, '#ffffff'] }); });
  p.on('treat2', (t) => { fx.hold({ parts: [{ s: 'cyl', d: [0.05, 0.14, 0.065], c: 'red', n: 14 }, { s: 'cyl', d: [0.058, 0.01], p: [0, 0.135, 0], c: '#7a4632', n: 14 }, { s: 'ball', d: [0.045, 0.03, 0.045], p: [0, 0.14, 0], c: 'white', n: 9 }] }, 8); sfx.steam(); fx.burst([t.at[0], 1.5, t.at[2] + 1.1], { n: 10, cols: ['#ffffff'], fall: -0.5, up: 0.6, secs: 1.6 }); });

  // Sandcastle.
  if (!winter) {
    const parts = STAGES.map((s) => add(s, -3.9, 0, -4.3)); const show = (): void => parts.forEach((o, i) => { o.visible = i <= built; }); show(); p.grid.block(-3.9, -4.3, 1.2, 0.8);
    p.on('castle', (t) => { if (built < STAGES.length - 1) { built++; show(); fx.jump(parts[built], 0.25); sfx.pop(); fx.burst(fx.mid(t), { n: 18, cols: [sand, sandD, '#fff0c8'], up: 1.8 }); if (built === STAGES.length - 1) { sfx.star(); w.me.act('cheer', 2); w.say(w.me, ['t-castle', 'star']); fx.burst([-3.9, 1.3, -4.2], { n: 40, up: 3.2, out: 1.8, secs: 1.8 }); } else w.me.act('work', 0.9); } else { built = 0; show(); sfx.splash(); fx.burst(fx.mid(t), { n: 34, cols: [sand, ...FOAM], up: 2.6 }); w.say(w.me, ['laugh', 't-castle']); } });
  }

  // Beach ball: bump it by walking into it, or play properly at the net.
  const ball = add([{ s: 'ball', d: [0.26], p: [0, -0.26, 0], c: '#fff4f8', n: 20 }, ...[0, 120, 240].map((a, i): Part => ({ s: 'ball', d: [0.1, 0.265, 0.264], p: [0, -0.265, 0], e: [0, a / 2, 0], c: ['#ff5a92', '#ffd95e', '#6fcbe8'][i]!, n: 18 }))], 4.6, 0.26, -0.4); const v = new THREE.Vector3(); let calm = 0; let rally = 0; const axis = new THREE.Vector3(); const q = new THREE.Quaternion();
  p.each((dt) => {
    const b = ball.position; const dx = b.x - w.me.x; const dz = b.z - w.me.z; const d = Math.hypot(dx, dz); calm -= dt;
    if (rally > 0) return;
    if (d < 0.5 && b.y < 1.2 && calm < 0 && w.me.walking) { calm = 0.5; const k = 3.1 / Math.max(0.1, d); v.set(dx * k, 4.2, dz * k * 0.8); sfx.drop(); fx.burst(b, { n: 8, cols: ['#fff4f8', '#ffd95e'] }); }
    v.y -= 9 * dt; b.addScaledVector(v, dt); if (b.y < 0.26) { b.y = 0.26; v.y = Math.abs(v.y) > 0.8 ? -v.y * 0.62 : 0; v.x *= 0.82; v.z *= 0.82; } if (b.x < -11 || b.x > 15.8) { b.x = Math.min(15.8, Math.max(-11, b.x)); v.x *= -0.8; } if (b.z < -5.2 || b.z > 2) { b.z = Math.min(2, Math.max(-5.2, b.z)); v.z *= -0.8; }
    if (v.x || v.z) ball.quaternion.premultiply(q.setFromAxisAngle(axis.set(v.z, 0, -v.x).normalize(), Math.hypot(v.x, v.z) * dt / 0.26));
  });
  p.on('volley', () => { rally = 4.2; let hits = 0; w.me.act('cheer', 4); const [mx, mz] = [w.me.x, w.me.z]; p.each((dt) => { if (rally <= 0) return; rally -= dt; if (w.me.walking) rally = 0; const k = (4.2 - rally) / 1.4; const n = Math.floor(k); const f = k - n; const s = Math.abs(f * 2 - 1); ball.position.set(mx + (1 - s) * 0.5, 1.75 + 4 * f * (1 - f) * 1.9, mz + (-2.3) * (1 - s) + 0.15); ball.rotation.x += dt * 6; if (n >= hits) { hits = n + 1; sfx.drop(); fx.burst([mx, 1.8, mz + 0.1], { n: 8 }); } if (rally <= 0) { v.set(1, 2, 0.6); w.say(w.me, ['t-ball', 'star']); } }); });

  // Lifeguard tower: she climbs up, sits, and whistles.
  p.on('tower', () => { const at: Vec3 = [6.4, 0.4, -2.4]; w.me.sit(at, 180); w.busy = true; let k = 0; sfx.pick(); p.each((dt) => { if (k >= 1) return; k = Math.min(1, k + dt * 0.8); at[1] = 0.4 + Math.min(1, k * 1.35) * 1.84; at[2] = -2.4 - Math.max(0, (k - 0.6) / 0.4) * 1.4; if (k >= 1) { w.busy = false; w.me.sit([6.4, 2.26, -3.75], 0); sfx.ding(); w.say(w.me, ['t-spyglass', 'heart']); fx.burst([6.4, 3.4, -3.2], { n: 16 }); } }); });

  // The last board she made in the surf shop stands here and is the one she surfs on.
  const made = kept(store.get().done, 'board', openBoard).at(-1); const mine = made ? makeBoard(made) : null; if (mine) { const old = p.built.props.get('board')!; mine.o.position.copy(old.position); mine.o.position.z += 0.05; mine.o.rotation.copy(old.rotation); old.visible = false; root.add(mine.o); p.leave(() => mine.free()); }
  // Surfing: out through the foam, along a wave and back.
  p.on('surf', () => {
    const board = mine?.o ?? p.built.props.get('board')!; const at: Vec3 = [3.4, 0.1, -6.4]; const home = board.position.clone(); const hr = board.rotation.clone(); let k = 0; w.busy = true; w.me.sit(at, 90, 'cheer'); w.me.doll.seated = false; const long = made ? SHAPES[made.shape]!.l : 2.1; board.rotation.set(-Math.PI / 2, 0, Math.PI / 2, 'YXZ'); sfx.splash(); w.focus = { at: new THREE.Vector3(1.6, 1.2, -7), tall: 6.4, wide: 4.6, pitch: 27 };
    const wave = add([{ s: 'ball', d: [2.4, 0.5, 0.55], p: [0, -0.4, 0], c: '#7fdce6', n: 20 }, { s: 'ball', d: [2.1, 0.1, 0.22], p: [0.1, 0.45, 0.1], c: 'white', n: 14 }, { s: 'ball', d: [0.7, 0.16, 0.3], p: [-1.7, 0.02, 0.3], c: 'white', n: 12 }], 0, -0.6, -9.6);
    p.each((dt) => {
      if (k > 1) return; k += dt / 6; const go = Math.min(1, k); const x = 2.6 - Math.sin(go * Math.PI) * 5.2; const z = -6.6 - Math.sin(go * Math.PI) * 2.6; const y = 0.12 + Math.sin(go * Math.PI) * 0.42 + Math.sin(k * 30) * 0.05; at[0] = x; at[1] = y + 0.16; at[2] = z + 0.12; w.me.ry = (go < 0.5 ? -1 : 1) * 0.9; board.position.set(x + long / 2, y + 0.1, z + 0.12); wave.position.set(x - 0.4, -0.55 + Math.sin(go * Math.PI) * 0.36, z - 0.35); w.focus?.at.set(x, 1.3, z);
      if (Math.random() < 0.6) fx.burst([x - 1, y, z + 0.2], { n: 3, cols: FOAM, up: 2, out: 1.1, size: 0.09, secs: 0.8 }); if (k > 1) { w.busy = false; w.focus = null; w.me.stand(); w.me.put([3.4, -5.4], 0); w.me.act('cheer', 1.8); board.position.copy(home); board.rotation.copy(hr); wave.removeFromParent(); sfx.sparkle(); w.say(w.me, ['t-surf', 'star']); fx.burst([3.4, 0.6, -5.6], { n: 26, cols: FOAM }); }
    });
  });

  // Look out from the pier: the view sails across the bay.
  p.on('scope', () => { sfx.pick(); w.me.act('hold', 6); const at = new THREE.Vector3(-9, 2.4, -20); w.focus = { at, tall: 9, wide: 9, pitch: 3 }; w.say(w.me, ['t-spyglass', 't-bird']); let k = 0; const x = w.me.x; p.each((dt) => { if (k >= 1) return; k += dt / 7; at.x = -9 + Math.min(1, k) * 27; if (k >= 1 || Math.abs(w.me.x - x) > 0.3) { k = 1; w.focus = null; } }); });

  // The horse at the rail: along the water with it. It comes a moment later, so the beach does not wait.
  p.on('ride', () => { sfx.pop(); void w.go('beachride'); }); void import('../world/ride/tied').then((q) => q.tied(w, p, [15.55, -3.2], 0)).catch(() => { /* not on this device: the rail still leads there */ });

  // Five shells to collect; all five make a crown of bubbles.
  p.def.taps.filter((t) => t.act === 'shell').forEach((t, i) => { if (found.has(t.id)) { p.untap(t.id); return; } const c = ['#ffb3cf', '#fff0dc', '#cdb1ff', '#ffc98a', '#9fdcf0'][i]!; const o = add(i % 2 ? [{ s: 'cone', d: [0.07, 0.24], p: [0, 0.0, 0], e: [68, 40, 0], c, n: 10 }, { s: 'torus', d: [0.06, 0.02], p: [-0.03, 0.05, 0.02], e: [20, 40, 0], c: '#fff4f8', n: 12 }] : [{ s: 'ball', d: [0.15, 0.05, 0.12], c, n: 14 }, ...[-2, -1, 0, 1, 2].map((k): Part => ({ s: 'ball', d: [0.018, 0.052, 0.12], p: [k * 0.05, 0, 0], e: [0, k * 14, 0], c: '#fff4f8', n: 7 }))], t.at[0], 0, t.at[2]); o.userData.id = t.id; p.each((_, s) => { o.rotation.z = Math.max(0, Math.sin(s * 1.5 + i)) * 0.12; }); });
  p.on('shell', (t) => { const o = own.find((k) => k.userData.id === t.id); if (!o || !o.visible) return; o.visible = false; found.add(t.id); p.untap(t.id); sfx.coin(); fx.burst(fx.mid(t), { n: 16, cols: ['#ffd0e2', '#fff4f8', '#ffd95e'] }); w.say(w.me, ['t-shell', `${found.size}/5`]); if (found.size === 5) setTimeout(() => { if (w.place === p) { fx.secret('beach-shells', [w.me.x, 1.6, w.me.z]); fx.burst([w.me.x, 1, w.me.z], { ring: true, n: 26, up: 1.6, fall: -0.3, secs: 2.6, size: 0.2 }); } }, 900); });

  // Hidden: crab, message in a bottle, buried treasure, dolphins.
  const crab = add([{ s: 'ball', d: [0.17, 0.09, 0.12], p: [0, 0.04, 0], c: '#ff7f6e', n: 14 }, { s: 'ball', d: [0.035], p: [0.06, 0.2, 0.06], c: 'white', n: 8, mir: 'x' }, { s: 'ball', d: [0.016], p: [0.06, 0.225, 0.09], c: 'ink', n: 6, mir: 'x' }, { s: 'ball', d: [0.07, 0.05, 0.05], p: [0.24, 0.12, 0.09], c: '#ff6a5a', n: 9, mir: 'x' }, { s: 'tube', d: [0.014], pts: [[0.12, 0.08, 0], [0.24, 0.09, -0.02], [0.27, 0, -0.03]], c: '#e55f55', n: 3, mir: 'x' }, { s: 'tube', d: [0.014], pts: [[0.12, 0.08, 0.05], [0.22, 0.08, 0.1], [0.26, 0, 0.12]], c: '#e55f55', n: 3, mir: 'x' }], 14.2, 0, -5.4); let run = 0;
  p.on('crab', (t) => { run = 3; sfx.giggle(); w.say(new THREE.Vector3(14.2, 0.6, -5.4), ['t-crab', 'heart']); fx.secret('beach-crab', fx.mid(t)); }); p.each((dt, t) => { run = Math.max(0, run - dt); crab.position.x = 14.2 + Math.sin(t * (run ? 7 : 0.8)) * (run ? 0.45 : 0.25); crab.rotation.z = Math.sin(t * 14) * (run ? 0.12 : 0.02); });
  const bottle = add([{ s: 'cyl', d: [0.08, 0.26], c: '#8fdcc4', n: 12, g: 'glass' }, { s: 'cyl', d: [0.04, 0.1, 0.035], p: [0, 0.25, 0], c: '#8fdcc4', n: 10, g: 'glass' }, { s: 'cyl', d: [0.045, 0.06], p: [0, 0.34, 0], c: 'wood', n: 8 }, { s: 'cyl', d: [0.035, 0.18], p: [0, 0.04, 0], c: '#fff0dc', n: 8 }], -6.6, 0.04, -6.35); let note = 0; p.each((_, t) => { bottle.rotation.set(0.2, 0.4, 1.25 + Math.sin(t * 1.3) * 0.14); bottle.position.y = 0.1 + Math.sin(t * 1.3) * 0.03; });
  p.on('bottle', (t) => { note = (note + 1) % 4; sfx.pop(); w.say(w.me, [['t-dig', 'heart'], ['t-crab', 'star'], ['people', 'heart'], ['t-shell', 'laugh']][note]!.map((n) => (n === 't-dig' ? 't-gift' : n))); fx.burst(fx.mid(t), { n: 14, cols: ['#fff0dc', '#8fdcc4'] }); fx.secret('beach-bottle', fx.mid(t)); });
  const chest = add([{ s: 'box', d: [0.55, 0.26, 0.36], c: '#a86a45', r: 0.03 }, { s: 'box', d: [0.57, 0.05, 0.38], p: [0, 0.22, 0], c: 'gold', r: 0.01 }, { s: 'ball', d: [0.22, 0.08, 0.13], p: [0, 0.22, 0], c: 'gold', n: 10 }, { s: 'box', d: [0.55, 0.08, 0.3], p: [0, 0.34, -0.2], e: [-70, 0, 0], c: '#b9774e', r: 0.03 }, { s: 'ball', d: [0.045], p: [0.12, 0.3, 0.05], c: 'hot', n: 7 }, { s: 'ball', d: [0.045], p: [-0.1, 0.32, 0.04], c: 'sky', n: 7 }], 12.9, -0.6, 0.9); let up = -0.6; let rise = 0;
  p.on('dig', (t) => { rise = 8; sfx.shuffle(); fx.burst([12.9, 0.2, 0.9], { n: 26, cols: [sand, '#fff0c8'], up: 2.6 }); setTimeout(() => { if (w.place !== p) return; fx.burst([12.9, 0.6, 0.9], { n: 26, cols: ['#ffd95e', '#fff3c4', '#ff8fb8'], up: 3 }); fx.secret('beach-chest', fx.mid(t)); }, 600); }); p.each((dt) => { rise = Math.max(0, rise - dt); up += ((rise > 0 ? 0 : -0.6) - up) * (1 - Math.exp(-dt * 5)); chest.position.y = up; chest.visible = up > -0.58; });
  const pod = [0, 1].map(() => { const o = add([{ s: 'ball', d: [0.62, 0.24, 0.22], p: [0, -0.24, 0], c: '#7fa8e0', n: 16 }, { s: 'ball', d: [0.5, 0.15, 0.17], p: [0.04, -0.25, 0], c: '#f3f7ff', n: 12 }, { s: 'ball', d: [0.2, 0.07, 0.08], p: [0.64, -0.1, 0], c: '#7fa8e0', n: 10 }, { s: 'cone', d: [0.11, 0.3], p: [-0.05, 0.16, 0], e: [0, 0, 24], c: '#6a94d0', n: 5 }, { s: 'ball', d: [0.14, 0.03, 0.26], p: [-0.68, -0.05, 0], c: '#6a94d0', n: 8 }, { s: 'ball', d: [0.025], p: [0.42, 0.02, 0.17], c: 'ink', n: 6 }], 0, -5, -13); return o; }); let leap = 0; let next = 7;
  p.on('dolphin', (t) => { leap = 1; sfx.splash(); w.me.act('wave', 1.6); fx.secret('beach-dolphin', [w.me.x, 1.8, w.me.z]); w.say(w.me, ['heart', 't-splash']); void t; });
  p.each((dt) => { if (leap <= 0) { if ((next -= dt) < 0) { next = 16 + Math.random() * 14; leap = 1; } } else { const was = leap; leap -= dt / 1.7; pod.forEach((o, i) => { const k = 1 - leap - i * 0.12; const h = Math.sin(Math.max(0, Math.min(1, k / 0.85)) * Math.PI); o.position.set(-0.8 + k * 4 + i * 0.3, h * 1.9 - 0.5, -13 - i * 1.1); o.rotation.z = (0.5 - k) * 2; o.visible = h > 0.05; }); if (was > 0.96 || (was > 0.2 && was - dt / 1.7 <= 0.2)) fx.burst([was > 0.9 ? -0.8 : 2.4, 0.1, -13], { n: 16, cols: FOAM, up: 2.8, out: 1.2, size: 0.13 }); if (leap <= 0) for (const o of pod) o.visible = false; } });

  if (winter) {
    // The bonfire: living flames, sparks and a warm light.
    const flames = [0, 1, 2, 3, 4].map((i) => add([{ s: 'ball', d: [i ? 0.2 : 0.27, i ? 0.42 : 0.62, i ? 0.17 : 0.22], c: i ? (i % 2 ? '#ff9a3e' : '#ff7a3a') : '#ffd45e', n: 10, g: 'glow' }], Math.sin(i * 1.6) * (i ? 0.26 : 0), 0.22, -2.4 + Math.cos(i * 1.6) * (i ? 0.2 : 0) + (i ? 0 : 0.12))); const lamp = { at: new THREE.Vector3(0, 1.1, -1.9), col: '#ff9a4e', r: 5 }; w.extraLamps.push(lamp); p.leave(() => { w.extraLamps.splice(w.extraLamps.indexOf(lamp), 1); });
    let spark = 0; let roar = 0; p.each((dt, t) => { flames.forEach((o, i) => { const k = 1 + Math.sin(t * (7 + i) + i * 2) * 0.16 + Math.sin(t * 13 + i) * 0.08 + roar * 0.4; o.scale.set(1, k, 1); o.rotation.z = Math.sin(t * 5 + i * 1.7) * 0.12; }); roar = Math.max(0, roar - dt); if ((spark -= dt) < 0) { spark = roar ? 0.05 : 0.22; fx.burst([0, 1, -2.4], { n: 1, cols: ['#ffd45e', '#ff9a3e'], up: 1.6, out: 0.5, fall: -0.4, secs: 1.7, size: 0.05 }); } });
    p.on('fire', () => { roar = 2; sfx.steam(); w.me.sit([1.62, 0.44, -2.05], -50); fx.hold({ parts: [{ s: 'cyl', d: [0.008, 0.34], c: 'woodd', n: 5 }, { s: 'cyl', d: [0.035, 0.06], p: [0, 0.31, 0], c: 'white', n: 9 }, { s: 'cyl', d: [0.034, 0.05], p: [0, 0.38, 0], c: '#f7dfc0', n: 9 }] }, 9); w.say(w.me, ['t-fire', 'heart']); });
  }
};
export default code;
