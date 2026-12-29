import * as THREE from 'three';
import { sfx } from '../audio/sfx';
import type { Part, Vec3 } from '../game/types';
import { store } from '../store';
import { buildProp } from '../view/build';
import { Fx } from '../world/fx';
import { subwayStairs } from '../world/stairs';
import { WALK } from '../world/person';
import type { PlaceCode } from '../world/world';
import { boat, bob } from '../world/comet/boat';

const pick = <T,>(l: readonly T[]): T => l[Math.floor(Math.random() * l.length)]!;
const POND = [[1.6, -4.6], [2.6, -6.2], [5.4, -6.7], [8.4, -6.3], [10.4, -4.8], [10, -3], [7.6, -1.9], [4.6, -1.7], [2.2, -2.5]] as const;
const STREAM = [[-1, -12], [-1.7, -9], [-1, -6.9], [0.8, -5.3], [2.6, -4.4]] as const;
const inPond = (x: number, z: number): boolean => { let on = false; for (let i = 0, j = POND.length - 1; i < POND.length; j = i++) { const [ax, az] = POND[i]!; const [bx, bz] = POND[j]!; if (az > z !== bz > z && x < (bx - ax) * (z - az) / (bz - az) + ax) on = !on; } return on; };
const inStream = (x: number, z: number, w: number): boolean => STREAM.some(([ax, az], i) => { const b = STREAM[i + 1]; if (!b) return false; const dx = b[0] - ax; const dz = b[1] - az; const k = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - ax - dx * k, z - az - dz * k) < w; });
const onBridge = (x: number, z: number): boolean => Math.abs(x + 1.35) < 2 && Math.abs(z + 7.45) < 0.8;
const ON = [-12.6, 2.5, -4.6] as const;

const code: PlaceCode = (w, p) => {
  const fx = new Fx(w, p); const root = p.built.root; const season = store.get().season; const winter = season === 'winter'; const own: THREE.Object3D[] = [];
  const add = (parts: Part[], x: number, y: number, z: number): THREE.Group => { const o = buildProp({ parts }); o.position.set(x, y, z); root.add(o); own.push(o); return o; };
  p.leave(() => { for (const o of own) o.traverse((m) => { if (m instanceof THREE.Mesh) m.geometry.dispose(); }); w.me.doll.group.rotation.x = 0; });
  // The bandstand: a raised deck with a railing, open at the front where the step is.
  const deck = (x: number, z: number): number => { const d = Math.hypot(x - 13.4, z + 5.2); return d < 2 ? 0.33 : d < 2.4 && z > -5.2 && Math.abs(x - 13.4) < 0.75 ? 0.15 : 0; };
  for (let a = 0; a < 360; a += 6) if (a > 24 && a < 336) p.grid.block(13.4 + Math.sin(a * Math.PI / 180) * 1.95, -5.2 + Math.cos(a * Math.PI / 180) * 1.95, 0.1, 0.1);
  p.ground((x, z) => (onBridge(x, z) ? 0.62 * Math.cos(Math.max(-1, Math.min(1, (x + 1.35) / 2)) * Math.PI / 2) : deck(x, z)));
  subwayStairs(w, p, [-11.6, 2.9], 'park'); // p.on('down') is in there
  // Water cannot be walked on, unless it is frozen.
  for (let x = p.def.area[0]; x < 11; x += 0.25) for (let z = p.def.area[1]; z < -1.4; z += 0.25) if (x > -4 && !onBridge(x, z) && ((!winter && inPond(x, z)) || inStream(x, z, 0.85) && !(winter && x > 0))) p.grid.block(x, z, 0.02, 0.02, 0, 0.14);

  // Swings: they rock gently by themselves and properly when she is on one.
  const seats = [{ o: p.built.props.get('swing1')!, x: ON[0] - 0.72, a: 0.05, at: [0, 0, 0] as Vec3, on: false }, { o: p.built.props.get('swing2')!, x: ON[0] + 0.72, a: 0.08, at: [0, 0, 0] as Vec3, on: false }];
  const leaveSwing = (): void => { w.me.doll.group.rotation.x = 0; };
  p.on('swing', (t) => { const s = seats.find((q) => Math.abs(q.x - t.at[0]) < 0.1)!; for (const q of seats) q.on = false; s.on = true; s.at[0] = s.x; s.at[1] = 0.57; s.at[2] = ON[2]; sfx.pop(); w.me.sit(s.at, 0); w.say(w.me, ['t-swing', 'heart']); });
  let creak = 0; p.each((dt, t) => { for (const s of seats) { if (s.on && !w.me.sitting) { s.on = false; leaveSwing(); } s.a += ((s.on ? 0.62 : 0.06) - s.a) * (1 - Math.exp(-dt * 0.9)); const r = Math.sin(t * 2.1 + s.x) * s.a; s.o.rotation.x = r; if (s.on) { s.at[1] = ON[1] - 1.93 * Math.cos(r); s.at[2] = ON[2] - 1.93 * Math.sin(r); w.me.doll.group.rotation.x = r; if ((creak -= dt) < 0) { creak = 1.5; sfx.tap(); } } } });

  // Slide: up the ladder, wheee, and a hop at the end.
  p.on('slide', () => {
    const sx = -8.6; const z = -4.7; const way: Vec3[] = [[sx - 1.7, 0.2, z], [sx - 1.45, 1.2, z], [sx - 0.9, 1.56, z], [sx - 0.3, 1.58, z], [sx + 0.5, 1.12, z], [sx + 1.1, 0.58, z], [sx + 1.6, 0.34, z], [sx + 2.0, 0.32, z]]; const at: Vec3 = [...way[0]!]; let k = 0; w.busy = true; w.me.sit(at, 90); sfx.pick();
    const curve = new THREE.CatmullRomCurve3(way.map((v) => new THREE.Vector3(...v)), false, 'centripetal'); const v = new THREE.Vector3(); let shout = false;
    p.each((dt) => { if (k > 1) return; k += dt * (k < 0.42 ? 0.34 : 0.75); curve.getPointAt(Math.min(1, k), v); at[0] = v.x; at[1] = v.y; at[2] = v.z; if (k > 0.45 && !shout) { shout = true; sfx.giggle(); w.say(w.me, ['t-slide', 'laugh']); } if (k > 1) { w.busy = false; w.me.stand(); w.me.put([sx + 2.35, z + 0.3], 90); w.me.act('cheer', 1.2); sfx.drop(); fx.burst([sx + 2.2, 0.2, z], { n: 16, cols: ['#ffcf9e', '#fff4f8'], up: 1.6 }); } });
  });
  let rock = 0; const duck = p.built.props.get('rocker')!; p.on('rock', () => { rock = 3; sfx.pop(); setTimeout(() => sfx.giggle(), 300); w.say(w.me, ['t-duck', 'laugh']); });
  p.each((dt, t) => { rock = Math.max(0, rock - dt); duck.rotation.z = Math.sin(t * 8) * 0.28 * Math.min(1, rock) + Math.sin(t * 1.2) * 0.02; });

  // The boat to the restaurant on the lake; in winter it is a sleigh.
  const ferry = boat(winter); ferry.position.set(6.75, 0, -5.65); root.add(ferry); own.push(ferry); p.each((_, t) => { bob(ferry, t, winter); ferry.position.y += winter ? 0.26 : 0.06; });

  // Fountain: always sparkling; a wish makes it leap.
  let wish = 0; let drip = 0; p.on('wish', () => { sfx.coin(); wish = 2.6; w.me.act('cheer', 1.6); w.say(w.me, ['coin', 'star', 'heart']); setTimeout(() => sfx.splash(), 350); });
  p.each((dt) => { wish = Math.max(0, wish - dt); if ((drip -= dt) < 0) { drip = wish ? 0.03 : 0.09; if (winter) { if (wish) fx.burst([-3, 2.1, 0.3], { n: 3, cols: ['#ffffff', '#dff0ff', '#ffd95e'], up: 4, out: 1.6 }); } else fx.burst([-3, 2.0, 0.3], { n: wish ? 5 : 2, cols: wish ? ['#8fe0ff', '#ffffff', '#ffd95e', '#ff9ec4'] : ['#bfeeff', '#ffffff'], up: wish ? 4.4 : 1.9, out: wish ? 1.5 : 0.9, size: 0.07, secs: 0.95 }); } });

  if (!winter) {
    // A mother duck with three little ones, going round the pond. Crumbs bring them closer.
    const bird = (k: number, c: string, h: string): THREE.Group => { const o = add([{ s: 'ball', d: [0.15, 0.1, 0.22], p: [0, -0.04, 0], c, n: 14 }, { s: 'ball', d: [0.09, 0.085, 0.09], p: [0, 0.17, 0.17], c: h, n: 12 }, { s: 'cyl', d: [0.055, 0.12], p: [0, 0.08, 0.14], c, n: 10 }, { s: 'ball', d: [0.04, 0.014, 0.05], p: [0, 0.22, 0.28], c: 'orange', n: 8 }, { s: 'ball', d: [0.014], p: [0.055, 0.25, 0.22], c: 'ink', n: 6, mir: 'x' }, { s: 'ball', d: [0.05, 0.06, 0.12], p: [0.12, 0.03, -0.02], c: '#efe0f2', n: 8, mir: 'x' }, { s: 'cone', d: [0.05, 0.12], p: [0, 0.06, -0.25], e: [-50, 0, 0], c, n: 6 }], 0, 0, 0); o.scale.setScalar(k); return o; };
    const ducks = [bird(1.5, '#fffaf6', '#fffaf6'), bird(0.75, '#ffe07a', '#ffe07a'), bird(0.72, '#ffe07a', '#ffe07a'), bird(0.7, '#ffe07a', '#ffe07a')]; let turn = 0; let near = 0;
    const spot = (a: number): [number, number] => [6 + Math.cos(a) * 2.9, -4.2 + Math.sin(a) * 1.5]; let feed = 0;
    p.on('ducks', () => { feed = 6; sfx.pop(); w.me.act('wave', 1.6); fx.burst([5.6, 0.7, -1.7], { n: 14, cols: ['#fff0b8', '#f0c491'], up: 1.8, out: 0.8 }); setTimeout(() => { sfx.splash(); w.say(new THREE.Vector3(5.6, 0.7, -2.6), ['t-duck', 'heart']); }, 700); });
    p.each((dt, t) => { feed = Math.max(0, feed - dt); near += ((feed > 0 ? 1 : 0) - near) * (1 - Math.exp(-dt * 1.4)); turn += dt * 0.2 * (1 - near); ducks.forEach((o, i) => { const a = turn - i * 0.3; const [x, z] = spot(a); const tx = 5.6 + (i ? (i - 2) * 0.45 : -0.1); const tz = i ? -2.4 : -2.95; o.position.set(x + (tx - x) * near, Math.sin(t * 2 + i) * 0.012, z + (tz - z) * near); const run = Math.atan2(-Math.sin(a) * 2.9, Math.cos(a) * 1.5); o.rotation.y = near > 0.5 ? Math.sin(t * 1.5 + i) * 0.3 : run; o.rotation.x = near > 0.8 ? Math.max(0, Math.sin(t * 4 + i * 2)) * 0.5 : 0; }); });
    // Frog on a big lily pad.
    const frog = add([{ s: 'ball', d: [0.13, 0.085, 0.13], c: '#6fce6a', n: 14 }, { s: 'ball', d: [0.045], p: [0.06, 0.13, 0.05], c: '#6fce6a', n: 10, mir: 'x' }, { s: 'ball', d: [0.02], p: [0.062, 0.165, 0.085], c: 'ink', n: 6, mir: 'x' }, { s: 'ball', d: [0.05, 0.03, 0.09], p: [0.12, 0, 0.03], c: '#58b858', n: 8, mir: 'x' }, { s: 'ball', d: [0.085, 0.05, 0.05], p: [0, 0.02, 0.09], c: '#e4f6c0', n: 10 }], 4.3, 0.01, -6.0); let hop = 0;
    p.on('frog', (t) => { hop = 1.4; sfx.nope(); setTimeout(() => sfx.splash(), 900); fx.secret('park-frog', fx.mid(t)); }); p.each((dt, t) => { hop = Math.max(0, hop - dt); const k = 1 - hop / 1.4; frog.position.y = 0.01 + (hop ? Math.abs(Math.sin(k * Math.PI * 2)) * 0.6 : 0); frog.rotation.y = hop ? k * Math.PI * 2 : Math.sin(t * 0.5) * 0.3; frog.scale.y = 1 + Math.sin(t * 3) * 0.04; });
    p.on('picnic', () => { sfx.pop(); w.me.sit([9.0, 0.04, 2.35], 10); fx.hold({ use: 'cupcake' }, 8); w.say(w.me, ['t-picnic', 'heart']); });
  } else {
    // The pond is a rink: she glides, and twirls on request.
    p.each(() => { const ice = inPond(w.me.x, w.me.z); w.me.gait = ice ? 'idle' : 'walk'; w.me.pace = ice ? 3.4 : WALK; if (ice && w.me.walking && Math.random() < 0.3) fx.burst([w.me.x, 0.04, w.me.z], { n: 1, cols: ['#ffffff'], up: 0.7, out: 0.5, size: 0.05, secs: 0.5 }); });
    p.on('skate', () => { w.me.act('cheer', 2.2); sfx.shuffle(); w.say(w.me, ['t-skate', 'heart']); const from = w.me.ry; let k = 0; p.each((dt) => { if (k >= 1 || w.me.walking) { k = 1; return; } k = Math.min(1, k + dt / 2.1); w.me.ry = from + (1 - (1 - k) ** 2) * Math.PI * 8; if (Math.random() < 0.5) fx.burst([w.me.x, 0.05, w.me.z], { n: 2, cols: ['#ffffff', '#cfe8fb'], up: 1.2, out: 1.4, size: 0.06, secs: 0.7 }); }); });
    let lit = 1; p.on('tree', (t) => { lit = 0; sfx.star(); fx.burst([t.at[0], 2.4, t.at[2] + 0.6], { n: 50, cols: ['#ff6a7a', '#ffd95e', '#7dffb8', '#6fc8ff', '#ff9be0'], up: 2.4, out: 2.2, fall: 2, secs: 2 }); w.me.act('cheer', 1.8); w.say(w.me, ['t-gift', 'heart']); }); p.each((dt) => { lit = Math.min(1, lit + dt); });
  }

  // Picture spot: the view moves in, a flash, a heart.
  p.on('photo', (t) => { w.me.act(pick(['wave', 'cheer', 'laugh']), 2.8); w.focus = { at: new THREE.Vector3(t.at[0], 1.35, t.at[2]), tall: 3.6, wide: 2.9, pitch: 6 }; setTimeout(() => { if (w.place !== p) return; sfx.snip(); fx.burst([t.at[0], 2.2, t.at[2] + 0.3], { n: 40, cols: ['#ff5a92', '#ffd0e2', '#ffd95e'], fall: 2, secs: 2, out: 2 }); w.say(w.me, ['t-camera', 'heart']); }, 750); let n = 2.9; const x = w.me.x; p.each((dt) => { if (n > 0 && ((n -= dt) <= 0 || Math.abs(w.me.x - x) > 0.2)) { n = 0; w.focus = null; } }); });
  p.on('snack', (t) => { fx.hold({ use: 'popcorn', sc: 0.8 }, 8); sfx.ding(); [0, 1, 2, 3].forEach((i) => setTimeout(() => { sfx.pop(); fx.burst([t.at[0], 2.95, t.at[2]], { n: 5, cols: ['#fff0b8', '#ffffff'], up: 2.6 }); }, i * 130)); });

  // Bandstand: lights, music notes, a dance.
  let song = 0; let note = 0; p.on('band', () => { song = 5; w.me.act('dance', 5); sfx.shuffle(); w.say(w.me, ['t-music', 'star']); });
  p.each((dt) => { if (song <= 0) return; song -= dt; if (!w.me.walking && (note -= dt) < 0) { note = 0.42; pick([sfx.sparkle, sfx.ding, sfx.tap, sfx.pop])(); fx.burst([13.4 + (Math.random() - 0.5) * 2.4, 2.2, -4.2], { n: 9, cols: ['#ff5a92', '#ffd95e', '#8fe0ff', '#cdb1ff'], up: 1.4, fall: 2 }); } });

  // Hidden: a ring of toadstools that chimes, and a squirrel with an acorn.
  let ring = 0; p.on('fairy', (t) => { ring = 3; [0, 1, 2, 3, 4].forEach((i) => setTimeout(() => sfx.sparkle(), i * 220)); fx.secret('park-fairy', fx.mid(t)); }); p.each((dt, t) => { if (ring <= 0) return; ring -= dt; const a = t * 6; fx.burst([14.3 + Math.sin(a) * 0.5, 0.25, 3.9 + Math.cos(a) * 0.36], { n: 1, cols: ['#fff3a0', '#ffc2da', '#bff5e0'], up: 1, out: 0.2, fall: -0.4, secs: 1.6 }); });
  const sq = add([{ s: 'ball', d: [0.09, 0.13, 0.1], c: '#c9713f', n: 12 }, { s: 'ball', d: [0.08, 0.075, 0.08], p: [0, 0.21, 0.05], c: '#c9713f', n: 12 }, { s: 'cone', d: [0.025, 0.06], p: [0.045, 0.33, 0.04], c: '#a85a30', n: 5, mir: 'x' }, { s: 'ball', d: [0.013], p: [0.035, 0.28, 0.115], c: 'ink', n: 6, mir: 'x' }, { s: 'ball', d: [0.055, 0.08, 0.03], p: [0, 0.04, 0.08], c: 'cream', n: 8 }, { s: 'ball', d: [0.03, 0.035, 0.03], p: [0, 0.12, 0.13], c: 'gold', n: 7 }, { s: 'tube', d: [0.055], pts: [[0, 0.05, -0.08], [0, 0.18, -0.2], [0, 0.34, -0.16], [0, 0.4, -0.04]], c: '#dd8a50', n: 4 }], -5.6, 2.0, -6.7); let dash = 0;
  p.on('squirrel', (t) => { dash = 2.4; sfx.giggle(); fx.secret('park-squirrel', fx.mid(t)); }); p.each((dt, t) => { dash = Math.max(0, dash - dt); const a = dash ? (2.4 - dash) / 2.4 * Math.PI * 4 : 0; sq.position.set(-5.9 + Math.cos(a + 0.4) * 0.26, 1.35 + (dash ? Math.sin(a / 4) * 0.5 : 0) + Math.max(0, Math.sin(t * 0.9)) * 0.03, -7.0 + Math.sin(a + 0.4) * 0.26 + 0.12); sq.rotation.y = -a + 0.4; });

  // The balloon drifts by, and butterflies flit over the flowers in the warm months.
  const air = p.built.props.get('balloon')!; p.each((_, t) => air.position.set(7.4 + Math.sin(t * 0.05) * 6, 8.4 + Math.sin(t * 0.4) * 0.35, -20));
  if (season === 'spring' || season === 'summer') {
    const flies = ['#ff8fb8', '#ffd95e', '#8fbcff'].map((c) => add([{ s: 'ball', d: [0.09, 0.008, 0.07], p: [0.08, 0, 0], c, n: 8, g: 'r' }, { s: 'ball', d: [0.09, 0.008, 0.07], p: [-0.08, 0, 0], c, n: 8, g: 'l' }, { s: 'ball', d: [0.012, 0.012, 0.07], c: 'ink', n: 5 }], 0, 0, 0)); const home = [[-6, 3.8], [2.4, 3.6], [12.4, 3.4]];
    p.each((_, t) => flies.forEach((o, i) => { const q = t * 0.6 + i * 2; const [x, z] = home[i]!; o.position.set(x! + Math.sin(q) * 1.4 + Math.sin(q * 2.7) * 0.3, 0.8 + Math.sin(q * 3.1) * 0.25, z! + Math.cos(q * 1.3) * 0.6); o.rotation.set(0.5, q, 0); for (const c of o.children) if (c.userData.g) c.rotation.z = (c.userData.g === 'r' ? 1 : -1) * (0.2 + Math.abs(Math.sin(t * 11 + i)) * 0.9); }));
  }
};
export default code;
