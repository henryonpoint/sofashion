import * as THREE from 'three';
import { sfx, tone } from '../../audio/sfx';
import { store } from '../../store';
import type { Part, Spot2 } from '../../game/types';
import { calm } from '../../view/calm';
import { world } from '../../view/material';
import type { Person } from '../person';
import { Ctl, Play } from '../play';
import type { Place, World } from '../world';

/** The water organ: eight keys, eight fountains, one note each. */
export const KEYS = ['#ff8aa6', '#ffb088', '#ffe07f', '#a4dd9c', '#84dbd3', '#8cc3f5', '#b5a2f0', '#f0a3df'] as const;
const NOTES = [523.25, 587.33, 659.25, 698.46, 783.99, 880, 987.77, 1046.5] as const;
/** A small minuet of our own for the big show: [beat, key]. */
export const TUNE: readonly (readonly [number, number])[] = [[0, 4], [1, 2], [1.5, 3], [2, 4], [3, 5], [4, 3], [5, 1], [6, 2], [7, 0], [7.5, 1], [8, 2], [9, 3], [10, 1], [11, 0], [12, 4], [13, 7], [13.5, 6], [14, 7], [15, 5], [16, 6], [17, 4], [18, 3], [18.5, 4], [19, 5], [20, 1], [21, 2], [22, 0]];
const BEAT = 0.36;
export interface OrganState { on: number; n: number; show: boolean }
/** What the organ's panel is given. */
export interface Organ { s: Ctl<OrganState>; key(i: number): void; show(): void; stop(): void }

/** Everything that moves in the gardens. The numbers are the ones in tools/fr_versailles.py. */
const F = { x: 0, z: -5.6 }; const JETS: Spot2[] = Array.from({ length: 8 }, (_, i) => { const a = (172 - i * 164 / 7) * Math.PI / 180; return [F.x + Math.cos(a) * 2.65, F.z + Math.sin(a) * 1.5]; });
const POOL = { x: 21.8, z: -4.6, a: 1.95, b: 1.0 }; const MAZE = { x0: -25.4, x1: -14.2, z0: -8.7, z1: -1.35, mid: [-19.8, -5.44] as Spot2 };
/** The plucked string of a harpsichord: bright, quick, and soft enough for a garden. */
export const pluck = (f: number, wait = 0, vol = 0.07): void => { tone(f, f, 0.55, vol, 'sawtooth', wait); tone(f * 2, f * 2, 0.3, vol * 0.5, 'triangle', wait); };

/** Ten jets in one mesh. Each is a thin core that rises and a round curtain that falls. The last two fall from the bowls in the middle. */
function water(): { mesh: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>; high: Float32Array } {
  const pos: number[] = []; const way: number[] = []; const ix: number[] = []; const base = [...JETS.map(([x, z]) => new THREE.Vector4(x, 0.3, z, 0.25)), new THREE.Vector4(F.x, 2.0, F.z, 0.68), new THREE.Vector4(F.x, 1.33, F.z, 1.1)];
  base.forEach((_, n) => { for (const kind of [0, 1]) { const m = kind ? 18 : 6; const rows = kind ? 8 : 3; const o = pos.length / 3; for (let r = 0; r <= rows; r++) for (let i = 0; i <= m; i++) { const a = i / m * Math.PI * 2; pos.push(Math.sin(a), kind, Math.cos(a)); way.push(i / m, r / rows, n); } for (let r = 0; r < rows; r++) for (let i = 0; i < m; i++) { const q = o + r * (m + 1) + i; ix.push(q, q + 1, q + m + 1, q + 1, q + m + 2, q + m + 1); } } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('way', new THREE.Float32BufferAttribute(way, 3)); g.setIndex(ix); const high = new Float32Array(10).fill(0.2);
  const cols = [...KEYS, '#ffffff', '#ffffff'].map((c) => new THREE.Color(c));
  const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uTime: world.uTime, uAmbient: world.uAmbient, uNight: world.uNight, h: { value: high }, b: { value: base }, c: { value: cols } },
    vertexShader: 'attribute vec3 way; uniform float h[10]; uniform vec4 b[10]; uniform vec3 c[10]; varying vec3 u, q; varying float k; void main(){ int i=int(way.z+.5); u=way; q=c[i]; k=position.y; vec4 o=b[i]; float H=h[i]; float v=way.y; float land=i==8?.68:i==9?1.1:.1; float r=k<.5?mix(.05,.025,v):(i==9?.98+.22*v:(.1+H*.2)*sqrt(v)+(i==8?.25*v:0.)); float y=k<.5?v*H:(i==9?-v*v*land:H-(H+land)*v*v); if(i==9&&k<.5) r=0.; gl_Position=projectionMatrix*viewMatrix*vec4(o.x+position.x*r,o.y+y,o.z+position.z*r,1.); }',
    fragmentShader: 'uniform float uTime,uNight; uniform vec3 uAmbient; varying vec3 u,q; varying float k; void main(){ float s=.5+.5*sin(u.y*11.-uTime*9.+sin(u.x*50.27)*1.6); float t=.5+.5*sin(u.x*113.1+sin(u.y*5.)*.7); vec3 c=mix(mix(vec3(.74,.93,.98),q,.3+.5*uNight),vec3(1.),s*.55); float a=k<.5?.5+.4*s:(.14+.3*s*t+.22*t)*smoothstep(0.,.1,u.y+.04); gl_FragColor=vec4(c*mix(uAmbient,vec3(1.),uNight*.75),a); }' });
  const mesh = new THREE.Mesh(g, mat); mesh.frustumCulled = false; mesh.renderOrder = 3; return { mesh, high };
}
const swan = (): Part[] => [{ s: 'ball', d: [0.24, 0.19, 0.42], p: [0, -0.05, 0], c: '#fffdf8', n: 14 }, { s: 'ball', d: [0.1, 0.15, 0.32], p: [0.17, 0.06, -0.06], e: [12, 0, -12], c: '#ffffff', n: 10, mir: 'x' }, { s: 'cone', d: [0.12, 0.26], p: [0, 0.13, -0.34], e: [-68, 0, 0], c: '#fffdf8', n: 8 }, { s: 'tube', d: [0.055], pts: [[0, 0.12, 0.3], [0, 0.34, 0.45], [0, 0.56, 0.36], [0, 0.74, 0.34], [0, 0.82, 0.46]], c: '#fffdf8', n: 14 }, { s: 'ball', d: [0.075, 0.07, 0.1], p: [0, 0.74, 0.48], c: '#fffdf8', n: 10 }, { s: 'cone', d: [0.035, 0.15], p: [0, 0.79, 0.55], e: [100, 0, 0], c: '#f0914a', n: 7 }, { s: 'ball', d: [0.03, 0.025, 0.03], p: [0, 0.82, 0.55], c: '#33302f', n: 6 }];

/** `found` runs when she stands in the middle of the maze. */
export function gardens(w: World, p: Place, found: (fx: Play['fx'], at: [number, number, number]) => void): void {
  const g = new Play(w, p); const { fx } = g; let live = true; p.leave(() => { live = false; }); const slow = calm();

  /* ---------- The great fountain ---------- */
  const { mesh, high } = water(); g.add(mesh); g.keep(mesh.material); const want = new Float32Array(10).fill(0.2); let lively = 0; let on = false; let t0 = -1; let next = 0; let mist = 0; const s = new Ctl<OrganState>({ on: -1, n: 0, show: false });
  const bow = new THREE.RingGeometry(3.0, 3.75, 44, 6, 0, Math.PI); const at = bow.attributes.position!; const col = new Float32Array(at.count * 3); const c = new THREE.Color(); for (let i = 0; i < at.count; i++) { const k = (Math.hypot(at.getX(i), at.getY(i)) - 3) / 0.75; c.setHSL(0.78 * (1 - k), 0.85, 0.7); col.set([c.r, c.g, c.b], i * 3); } bow.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const rainbow = g.add(new THREE.Mesh(bow, g.keep(new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, depthWrite: false })))); rainbow.position.set(F.x, 0.5, F.z - 1.4); rainbow.visible = false; rainbow.renderOrder = 2;
  const leap = (i: number, k = 1): void => { want[i] = 2.7 * k; want[8] = Math.min(2.4, Math.max(want[8]!, 0.9) + 0.18); lively = 70; pluck(NOTES[i]!); const [x, z] = JETS[i]!; fx.burst([x, 2.2 * k, z], { n: 7, cols: [KEYS[i]!, '#ffffff'], up: 1.5, out: 0.9, size: 0.07, secs: 0.9 }); };
  const organ: Organ = { s,
    key: (i) => { if (!on || s.get().show) return; leap(i); const n = s.get().n + 1; s.set({ on: i, n }); if (w.me.doll.pose !== 'work') w.me.doll.pose = 'work'; if (n === 14) organ.show(); },
    show: () => { if (!on || s.get().show) return; s.set({ show: true, on: -1 }); t0 = 0; next = 0; sfx.sparkle(); },
    stop: () => { if (!on) return; on = false; t0 = -1; s.set({ show: false, on: -1, n: 0 }); g.end(); w.me.doll.pose = 'idle'; } };
  const finale = (): void => { want.fill(3.3, 0, 8); want[8] = 3.6; mist = 14; lively = 100; [0, 4, 7, 12, 16].forEach((n, i) => pluck(523.25 * 2 ** (n / 12), i * 0.09, 0.06)); sfx.applause(); for (let i = 0; i < 8; i++) fx.burst([JETS[i]![0], 3, JETS[i]![1]], { n: 12, cols: [KEYS[i]!, '#fff3c4', '#ffffff'], up: 3, out: 1.8, secs: 1.8 }); w.me.act('cheer', 2.6); if (store.once('versailles:fountains')) { store.earn(10, 1); w.say(w.me, ['star', 'coin'], 2.6); } else w.say(w.me, ['fh-organ', 'heart'], 2.4); };
  p.on('organ', () => { on = true; s.set({ on: -1, n: 0, show: false }); w.me.faceAngle(180); g.begin({ at: new THREE.Vector3(0.1, 1.75, -4.6), tall: 5.2, wide: 7.1, pitch: 8, ease: 3.5 }); w.sheet('fr-organ', organ); });

  /* ---------- Swans ---------- */
  const birds = [0, 1].map(() => { const o = g.make(swan()); o.scale.setScalar(1.12); return o; }); const young = g.make([0, 1, 2].flatMap((i): Part[] => { const z = -i * 0.34; const x = (i % 2) * 0.12; return [{ s: 'ball', d: [0.09, 0.075, 0.13], p: [x, -0.03, z], c: '#cfc7bf', n: 9 }, { s: 'cyl', d: [0.026, 0.13], p: [x, 0.07, z + 0.08], c: '#cfc7bf', n: 6 }, { s: 'ball', d: [0.05, 0.046, 0.055], p: [x, 0.16, z + 0.1], c: '#dcd5cd', n: 8 }, { s: 'cone', d: [0.018, 0.06], p: [x, 0.2, z + 0.14], e: [100, 0, 0], c: '#5b5250', n: 5 }]; }));
  let love = 0; const place = birds.map((_, i) => ({ x: POOL.x + (i ? 1 : -1), z: POOL.z, ry: 0 }));
  p.on('swans', () => { w.me.faceAngle(180); w.me.act('hold', 1.2); for (let i = 0; i < 3; i++) g.later(0.3 + i * 0.25, () => { fx.burst([POOL.x + (i - 1) * 0.4, 0.5, POOL.z + 1.1], { n: 5, cols: ['#f3dcae', '#fff3d6'], up: 1.2, out: 0.5, size: 0.05 }); sfx.pop(); }); love = 9; g.later(3.4, () => { sfx.sparkle(); fx.burst([POOL.x, 1.15, POOL.z + 0.3], { n: 14, cols: ['#ff7fa3', '#ffc2d2'], up: 1.1, out: 0.6, fall: 0.5, secs: 2 }); w.say(new THREE.Vector3(POOL.x, 1.5, POOL.z), ['heart'], 2.6); }); });

  /* ---------- The maze: from above while she is in it, a golden rose in the middle ---------- */
  const inside = (): boolean => w.me.x > MAZE.x0 && w.me.x < MAZE.x1 && w.me.z > MAZE.z0 && w.me.z < MAZE.z1; const spot = { x: (MAZE.x0 + MAZE.x1) / 2, z: -4.7, w: MAZE.x1 - MAZE.x0, d: MAZE.z1 - MAZE.z0 };
  w.rooms = [spot]; w.fill = (_, a, b) => (inside() ? { tall: Math.max(7.6, 5.6 * b / a), y: 0.4, pitch: 46 } : null);
  const rose: Part[] = [{ s: 'cyl', d: [0.009, 0.26], c: '#5f9a5a', n: 5 }, { s: 'ball', d: [0.055, 0.05, 0.055], p: [0, 0.23, 0], c: 'gold', n: 10 }, { s: 'ball', d: [0.036, 0.04, 0.036], p: [0.035, 0.235, 0.02], c: '#ffe39a', n: 8 }, { s: 'ball', d: [0.036, 0.04, 0.036], p: [-0.03, 0.235, 0.03], c: '#ffe39a', n: 8 }];
  p.on('maze', () => { const m: [number, number, number] = [MAZE.mid[0], 1.9, MAZE.mid[1]]; w.me.faceAngle(0); fx.burst(m, { n: 30, cols: ['#ff9db5', '#ffd3dd', '#ffffff', '#ffe39a'], up: 1.8, out: 1.6, fall: 1.2, secs: 2.4 }); sfx.sparkle(); fx.hold({ parts: rose, sc: 1.3 }, 14, false); found(fx, m); });

  /* ---------- The sundial turns the day ---------- */
  const rays = g.make([{ s: 'flat', d: [0.3, 0.32, 0.03], shape: 'tri', p: [0, 0, 0], c: 'gold', n: 1 } as Part, ...Array.from({ length: 12 }, (_, i): Part => { const a = i / 12 * Math.PI * 2; return { s: 'box', d: [0.03, 0.02, i % 3 ? 0.05 : 0.1], p: [Math.sin(a) * 0.33, 0, Math.cos(a) * 0.33], e: [0, a * 180 / Math.PI, 0], c: '#b98a3a', r: 0 }; })]); rays.position.set(-9.4, 0.97, -4.6); let spin = 0;
  p.on('dial', () => { spin = 1.4; [0, 2, 4, 7].forEach((n, i) => tone(784 * 2 ** (n / 12), 784 * 2 ** (n / 12), 0.6, 0.05, 'sine', i * 0.12)); fx.burst([-9.4, 1.3, -4.6], { n: 16, cols: ['#ffd95e', '#fff3c4'], up: 1.8 }); g.later(0.9, () => { const l = ['day', 'sunset', 'night'] as const; w.setTime(l[(l.indexOf(store.get().time) + 1) % 3]!); }); });

  /* ---------- People, oranges and roses ---------- */
  let player: Person | null = null; let gardener: Person | null = null; let tune = 0; let playing = 0;
  g.join({ skin: 7, hair: 4, hairCol: 1, eyeCol: 1 }, { dress: { id: 'capelet-gown', col: 3 }, shoes: { id: 'satin-flats', col: 0 } }, [7.6, -3.2], 180, (q) => { player = q; q.sit([7.6, 0.6, -3.24], 180); });
  g.join({ skin: 2, hair: 2, hairCol: 5, eyeCol: 3 }, { top: { id: 'stripe-tee', col: 1 }, bottom: { id: 'cuffed-jeans', col: 0 }, shoes: { id: 'rain-boots', col: 1 } }, [-13.2, -1.0], 20, (q) => { gardener = q; g.later(1, () => { if (live) q.act('wave', 1.6); }); });
  g.join({ skin: 4, hair: 6, hairCol: 3, eyeCol: 2 }, { dress: { id: 'milkmaid-dress', col: 2 }, shoes: { id: 'ribbon-flats', col: 0 } }, [11.4, 0.6], -90, (q) => { q.pace = 0.95; const stroll = (): void => { if (!live) return; q.go(p.grid, [q.x > 8 ? 4.2 : 11.6, 0.2 + Math.random() * 0.8], () => g.later(3 + Math.random() * 5, stroll)); }; g.later(4, stroll); });
  const TUNES = [[0, 4, 7, 12, 7, 4, 5, 9, 12, 9, 7, 5, 4, 7, 2, 0], [7, 5, 4, 5, 7, 12, 11, 12, 9, 7, 5, 4, 2, 5, 4, 0], [0, 2, 4, 0, 5, 4, 2, 7, 5, 4, 9, 7, 12, 11, 7, 12]];
  p.on('music', () => { if (playing > 0) return; playing = 4.2; const l = TUNES[tune++ % 3]!; l.forEach((n, i) => { pluck(523.25 * 2 ** (n / 12), i * 0.24, 0.055); if (i % 2 === 0) pluck(261.63 * 2 ** ([0, 5, 7, 0][Math.floor(i / 4)]! / 12), i * 0.24, 0.04); }); w.me.act('dance', 4.2); w.say(new THREE.Vector3(7.6, 1.9, -3.4), ['note'], 3); g.later(4.2, () => { w.me.faceAngle(180); if (player) w.say(player, ['heart'], 2); }); });
  p.on('rose', () => { if (gardener) { gardener.face(w.me.x, w.me.z); gardener.act('wave', 1.4); } const l = ['#e4708f', '#ffffff', '#ffd978', '#f3a3b6', '#c3b0e2']; const k = l[Math.floor(Math.random() * 5)]!; sfx.pick(); fx.hold({ parts: [{ s: 'cyl', d: [0.009, 0.26], c: '#5f9a5a', n: 5 }, { s: 'flat', d: [0.06, 0.1, 0.01], shape: 'leaf', p: [0.03, 0.08, 0], e: [0, 0, -50], c: '#5f9a5a', n: 2 }, { s: 'ball', d: [0.055, 0.05, 0.055], p: [0, 0.23, 0], c: k, n: 10 }, { s: 'ball', d: [0.035, 0.03, 0.035], p: [0, 0.27, 0.01], c: k, n: 8 }], sc: 1.2 }, 20, false); fx.burst([-12, 1.2, -1], { n: 12, cols: [k, '#ffffff'], up: 1.2, fall: 1.6, secs: 1.6, size: 0.06 }); w.say(w.me, ['fh-rose', 'heart'], 2); });
  const fruit = g.make([{ s: 'ball', d: [0.085], p: [0, 0, 0], c: '#ff9d3c', n: 10 }]); fruit.visible = false; let fall = -1;
  p.on('orange', () => { if (fall >= 0) return; fx.jump(p.built.props.get('orange'), 0.08); sfx.shake(); fall = 0; fruit.visible = true; });

  p.each((dt, t) => {
    // The water: rests low until she plays, then dances on by itself for a while.
    lively = Math.max(0, lively - dt); if (t0 >= 0) { t0 += dt; while (next < TUNE.length && t0 >= TUNE[next]![0] * BEAT) { const k = TUNE[next++]![1]; leap(k); s.set({ on: k }); } if (next >= TUNE.length && t0 > (TUNE[TUNE.length - 1]![0] + 2) * BEAT) { t0 = -1; s.set({ on: -1, show: false, n: 0 }); finale(); } }
    for (let i = 0; i < 9; i++) { const idle = i === 8 ? (lively ? 1.5 : 0.45) : lively && !on ? 1.15 + 0.6 * Math.sin(t * (slow ? 0.4 : 1.1) + i * 0.8) : lively ? 0.5 : 0.2; want[i]! += (idle - want[i]!) * (1 - Math.exp(-dt * (mist > 9 ? 0.12 : i === 8 ? 0.5 : 1.7))); high[i]! += (want[i]! - high[i]!) * (1 - Math.exp(-dt * 7)); }
    mist = Math.max(0, mist - dt); const k = Math.min(1, mist / 3, (14 - mist) / 1.5) * 0.5; rainbow.visible = mist > 0 && k > 0.01; (rainbow.material as THREE.MeshBasicMaterial).opacity = Math.max(0, k);
    // The swans swim round, and meet nose to nose when they are fed: their necks make a heart.
    love = Math.max(0, love - dt); birds.forEach((o, i) => { const q = place[i]!; const a = t * 0.17 + i * 2.5; const e = i ? 1 : -1; const to = love > 0.5 ? [POOL.x + e * 0.72, POOL.z + 0.25] : [POOL.x + Math.cos(a) * POOL.a, POOL.z + Math.sin(a) * POOL.b]; const dx = to[0]! - q.x; const dz = to[1]! - q.z; const d = Math.hypot(dx, dz); const v = Math.min(d, dt * Math.min(0.9, d * 1.6)); if (d > 0.001) { q.x += dx / d * v; q.z += dz / d * v; } const turn = love > 0.5 && d < 0.35 ? -e * Math.PI / 2 : Math.atan2(dx, dz); q.ry += Math.atan2(Math.sin(turn - q.ry), Math.cos(turn - q.ry)) * (1 - Math.exp(-dt * 2.4)); o.position.set(q.x, 0.13 + Math.sin(t * 1.3 + i) * 0.012, q.z); o.rotation.y = q.ry; });
    { const q = place[0]!; young.position.set(q.x - Math.sin(q.ry) * 0.75, 0.12 + Math.sin(t * 2) * 0.01, q.z - Math.cos(q.ry) * 0.75); young.rotation.y = q.ry; }
    spin = Math.max(0, spin - dt); rays.rotation.y += dt * spin * 7;
    playing = Math.max(0, playing - dt);
    if (fall >= 0) { fall += dt; const y = 1.35 - 4.9 * fall * fall; if (y > 0.1) fruit.position.set(5.45, y, -3.75); else if (fall > 0.95) { fall = -1; fruit.visible = false; sfx.pop(); fx.hold({ parts: [{ s: 'ball', d: [0.075], p: [0, -0.02, 0], c: '#ff9d3c', n: 12 }, { s: 'flat', d: [0.05, 0.08, 0.01], shape: 'leaf', p: [0.02, 0.12, 0], e: [0, 0, -40], c: '#5f9a5a', n: 2 }] }, 7); } else fruit.position.y = 0.09 + Math.abs(Math.sin((fall - 0.5) * 9)) * 0.14; }
  });
}
