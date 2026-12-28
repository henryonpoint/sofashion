import * as THREE from 'three';
import { sfx } from '../../../audio/sfx';
import type { StopDef } from '../../../game/roads';
import type { Spot2 } from '../../../game/types';
import { FOAMS, rainbow } from '../../../game/stops';
import { paint, toyMade, toyTown } from '../../../view/material';
import type { Company } from '../along';
import type { Driving } from '../index';
import { mold } from '../mesh';
import { lots, Site } from './kit';

type Mode = 'foam' | 'brush' | 'rinse' | 'dry'; const N = 320; const RAIN = ['#ff6f8f', '#ffb04a', '#ffe15e', '#7fe0a0', '#6fc4ff', '#b79bff'];
/** A big round brush of soft bristles in two colors, lying along y. */
const brush = (r: number, h: number, a: string, b: string): THREE.BufferGeometry => mold((m) => { m.fade = 0; m.cyl(r * 0.45, r * 0.45, h, 0, 0, 0, b, 10); const rows = Math.round(h / 0.17); for (let i = 0; i < rows; i++) for (let k = 0; k < 14; k++) { const q = (k + (i % 2) / 2) / 14 * Math.PI * 2; m.ball(r * 0.32, 0.1, 0.085, Math.sin(q) * r * 0.72, (i + 0.5) * h / rows, Math.cos(q) * r * 0.72, i % 4 < 2 ? a : b, 5); } }).geometry();
/** The car wash: foam in three colors, big soft brushes, a rainbow rinse and warm wind, in any order. A finger moves the arch along the car. */
export function wash(d: Driving, c: Company, stop: StopDef): void {
  const site = new Site(d, c, stop, [-128, 128]); const { w } = d;
  site.still((m) => {
    m.fade = 0; m.box(4.4, 0.06, 11, 0, 0, 0, '#cfe9f2', { kind: 'tile' }); for (const x of [-2.2, 2.2]) m.box(0.2, 0.16, 11, x, 0, 0, '#fff6ec'); for (const x of [-1.62, 1.62]) m.box(0.09, 0.1, 8.4, x, 0.05, 0, '#8f8aa8');
    m.box(3.4, 0.05, 8, 0.6, 0, -8.6, '#a49cba', { kind: 'road' });
    // A low tiled wall behind, with bubbles on it.
    m.box(0.25, 2.5, 9.4, -3, 0, 0, '#ffd1e4').box(0.34, 0.22, 9.6, -3, 2.5, 0, '#fff6ec').box(0.3, 0.5, 9.5, -2.98, 0, 0, '#8fd6e8'); for (let i = 0; i < 13; i++) { const r = 0.16 + (i * 7 % 5) * 0.075; m.cyl(r, r, 0.05, 0, 0, 0, '#fff', 3, { from: 0, to: 0.0001 }); m.ball(0.05, r, r, -2.86, 0.85 + (i * 5 % 7) * 0.2, -4.2 + i * 0.7, ['#ffffff', '#c9f1ff', '#ffb3d1', '#d8c9ff'][i % 4]!, 12); }
    // Two candy arches.
    for (const z of [-5, 5]) { for (const x of [-2.35, 2.35]) for (let i = 0; i < 7; i++) m.cyl(0.24, 0.24, 0.44, x, i * 0.44, z, i % 2 ? '#ff8fb8' : '#fff6ec', 12, { cap: i === 6 }); m.box(5.4, 0.7, 0.5, 0, 3.05, z, '#6fcbe0', { under: true }).box(5.5, 0.12, 0.56, 0, 3.75, z, '#fff6ec'); for (let i = 0; i < 8; i++) for (const s of [-1, 1]) m.ball(0.09, 0.09, 0.09, -2.3 + i * 0.66, 3.4, z + s * 0.28, i % 2 ? '#ffe2a0' : '#ffb3d1', 6, { kind: 'neon' }); }
    // On top, facing the road: a car in the bubbles.
    for (const [x, y, r] of [[-1.5, 4.1, 0.42], [-0.9, 4.5, 0.32], [1.45, 4.15, 0.45], [0.95, 4.65, 0.28], [0, 5.05, 0.3]] as const) m.ball(r, r, r, x, y, -5, '#ffffff', 10); m.box(1.7, 0.42, 0.5, 0, 3.98, -5, '#ff6f9f').box(1, 0.36, 0.46, -0.05, 4.4, -5, '#bfeaff', { lean: 0.8 }); for (const x of [-0.5, 0.5]) m.ball(0.2, 0.2, 0.3, x, 3.98, -5, '#54306b', 9);
  });
  // ---------- the arch that moves ----------
  const arch = d.g.add(new THREE.Group(), site.root); site.still((m) => { m.fade = 0; for (const x of [-1.62, 1.62]) m.box(0.3, 2.72, 0.42, x, 0.12, 0, '#7a6be0').box(0.34, 0.2, 0.5, x, 0.1, 0, '#54428f'); m.box(3.6, 0.32, 0.46, 0, 2.7, 0, '#7a6be0', { under: true }).box(3.7, 0.08, 0.5, 0, 3.02, 0, '#fff6ec'); for (let i = 0; i < 9; i++) m.cyl(0.04, 0.05, 0.12, -1.3 + i * 0.325, 2.58, 0, '#fff6ec', 6, { under: true }); }, arch); arch.position.z = -3;
  const sides = [1, -1].map((s) => { const o = d.g.add(new THREE.Mesh(brush(0.52, 1.5, s > 0 ? '#ff8fb8' : '#6fcbe0', '#fff6ec'), toyTown), arch); o.position.set(s * 1.25, 0.18, 0); return o; }); const top = d.g.add(new THREE.Group(), arch); const roll = d.g.add(new THREE.Mesh(brush(0.42, 1.9, '#c3aaff', '#fff6ec').translate(0, -0.95, 0).rotateZ(Math.PI / 2), toyTown), top); top.position.y = 2.35; void roll;
  const air = [1, -1].map((s) => { const o = site.still((m) => { m.fade = 0; m.cyl(0.26, 0.2, 0.3, 0, 0, 0, '#ffd45e', 12, { under: true }).cyl(0.2, 0.2, 0.02, 0, -0.01, 0, '#54428f', 12, { under: true }); }, arch); o.position.set(s * 0.6, 2.42, 0.1); return o; });
  // ---------- foam on the real shape of the car, water and wind ----------
  const dot = (col: string): THREE.BufferGeometry => paint(new THREE.IcosahedronGeometry(1, 1), col); const foam = FOAMS.map((f) => { const o = lots(site, dot(f), toyMade, N, site.root); o.visible = false; return o; }); const P: { p: THREE.Vector3; z: number; now: number; want: number; r: number; col: number; seed: number }[] = [];
  const drops = lots(site, new THREE.BoxGeometry(0.018, 0.34, 0.018), d.g.keep(new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.72 })), 150, arch); const wind = lots(site, new THREE.BoxGeometry(0.02, 0.5, 0.02), d.g.keep(new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.5 })), 40, arch); drops.visible = wind.visible = false; for (let i = 0; i < 150; i++) drops.setColorAt(i, new THREE.Color(RAIN[Math.floor(i % 30 / 5)]!)); 
  const bow = d.g.add(new THREE.Mesh(new THREE.RingGeometry(2.2, 3.1, 40, 1, 0, Math.PI), d.g.keep(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { k: { value: 0 } }, vertexShader: 'varying vec2 p; void main(){ p=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'uniform float k; varying vec2 p; void main(){ float t=(length(p)-2.2)/.9; vec3 c=.55+.45*cos(6.283*(t*.85+vec3(.0,.33,.67)+.0)); c=mix(c,vec3(1.),.25); float a=sin(t*3.1416); gl_FragColor=vec4(c,a*k*.8*smoothstep(0.,.8,p.y)); }' }))), site.root) as THREE.Mesh<THREE.RingGeometry, THREE.ShaderMaterial>; bow.position.set(-1.9, 0.9, 0); bow.rotation.y = Math.PI / 2; bow.visible = false;
  const heights: number[] = []; const M = new THREE.Matrix4(); const Q = new THREE.Quaternion(); const V = new THREE.Vector3(); const S = new THREE.Vector3();
  /** Feels along the car from all sides, a few rays a frame, so that foam and brushes follow its shape. */
  const ray = new THREE.Raycaster(); const feel = (n: number): void => {
    const [len, , wide] = d.car.size; const inv = d.car.group.matrixWorld.clone().invert(); const solid: THREE.Object3D[] = []; d.car.group.traverse((o) => { if (o instanceof THREE.Mesh && !(o instanceof THREE.InstancedMesh) && o.visible && !(o.material as THREE.Material).transparent && !d.car.seats.some((s) => s.who && isIn(o, s.who.doll.group))) solid.push(o); });
    for (let i = 0; i < n && P.length < N; i++) { const k = P.length + i * 0; const u = (k * 0.618034) % 1; const v = (k * 0.7548777) % 1; const side = k % 5; const z = (u - 0.5) * len * 1.02; const from = side < 2 ? V.set((side ? 1 : -1) * (wide / 2 + 1), 0.25 + v * (d.car.size[1] - 0.2), z) : side === 2 ? V.set((v - 0.5) * wide, 0.35 + u * 0.8, (k % 2 ? 1 : -1) * (len / 2 + 1)) : V.set((v - 0.5) * wide * 0.96, 4, z); const dir = side < 2 ? S.set(side ? -1 : 1, 0, 0) : side === 2 ? S.set(0, 0, k % 2 ? -1 : 1) : S.set(0, -1, 0);
      const at = from.clone().applyMatrix4(d.car.group.matrixWorld); ray.set(at, dir.clone().transformDirection(d.car.group.matrixWorld)); const h = ray.intersectObjects(solid, false)[0]; const p = h ? h.point.clone() : at.clone().setY(-9); site.root.worldToLocal(p); P.push({ p, z: p.z, now: 0, want: 0, r: 0.07 + (k * 13 % 7) * 0.012, col: 0, seed: k * 1.7 }); }
    void inv; if (P.length >= N && !heights.length) for (let i = 0; i <= 24; i++) { const z = -L + i / 24 * L * 2; const l = P.filter((q) => Math.abs(q.z - z) < 0.42 && q.p.y > 0); heights.push(l.length ? Math.max(...l.map((q) => q.p.y)) : 0.5); }
  };
  const over = (z: number): number => { const k = Math.min(24, Math.max(0, (z + L) / (2 * L) * 24)); const i = Math.floor(k); return heights.length ? heights[i]! + ((heights[i + 1] ?? heights[i]!) - heights[i]!) * (k - i) : 1.6; };
  let mode: Mode | null = null; let col = 0; let sweep = 0; /** How far the arch goes to each side: just past the car. */ const L = Math.max(3, d.car.size[0] / 2 + 0.95); let z = -L; let to = -L; let hand = 0; let sound = 0; let push = 0; let ready = false; const used = new Set<number>(); let shine = 0; let leaving = false; let next: (() => void) | null = null;
  const start = (m: Mode, k = col): void => { if (leaving) return; if (!ready) { next = () => start(m, k); return; } col = k; mode = m; sweep = 0; sfx.pop(); if (m === 'foam') { used.add(k); w.life.speak(c.her, ['t-bubbles', 'heart'], 1.4); } else if (m === 'brush') c.act('laugh', 2.2, true); else if (m === 'rinse') w.life.speak(c.her, ['k-rainbow', 'wow'], 1.6); else c.act('cheer', 1.6, true); hand = 0; };
  const menu = (): void => site.hud.show([...FOAMS.map((_, i) => ({ pic: `c-foam${i}`, label: 'Foam', tap: () => start('foam', i), lit: () => mode === 'foam' && col === i })), { pic: 'c-roller', label: 'Brush', tap: () => start('brush'), lit: () => mode === 'brush' }, { pic: 'c-rinse', label: 'Rinse', tap: () => start('rinse'), lit: () => mode === 'rinse' }, { pic: 'c-dry', label: 'Dry', tap: () => start('dry'), lit: () => mode === 'dry' }], { pic: 'go-out', label: 'Drive on', tap: () => {
    if (leaving) return; leaving = true; mode = null; for (const q of P) q.want = 0; sfx.pop(); site.hud.hide(); d.g.later(0.7, () => { w.life.bump('wash'); if (rainbow(used)) d.g.fx.secret('car-rainbow', c.her); site.end([[0, 5], [0.6, 8.6], [4.6, 10], [7.6, 6.4], [7.4, -1], [5.4, -8.6], [stop.at[0] - site.o[0], stop.at[1] - site.o[1]]] as Spot2[], () => { leaving = false; ready = false; }); }); } });
  site.enter = () => {
    P.length = 0; heights.length = 0; used.clear(); ready = false; site.begin(); site.look({ at: [0, 1.15, 0], tall: 5.4, wide: Math.max(5.6, d.car.size[0] + 1.5), yaw: 52, pitch: 13, ease: 1.8 });
    site.drive([[1.4, -10], [0.2, -6], [0, -2.5], [0, 0]], 4.5, () => { site.free = false; menu(); d.g.later(0.05, () => { d.car.group.updateWorldMatrix(true, true); }); sfx.ding(); });
    let on = false; const grab = { down: () => { on = true; return true; }, drag: (_: unknown, dx: number) => { if (on && mode) { to = Math.min(L, Math.max(-L, to - dx * 0.014)); hand = 1.6; } }, up: () => { on = false; }, tap: () => { if (mode) return true; d.g.fx.burst(site.world((Math.random() - 0.5) * 2, 2, (Math.random() - 0.5) * 3), { n: 8, up: 1.4, cols: ['#ffffff', '#c9f1ff'] }); sfx.bubbles(); return true; } }; site.touch(grab as unknown as NonNullable<Driving['w']['grab']>);
  };
  d.also((dt, t) => {
    if (!site.on) { if (foam[0]!.visible) { for (const f of foam) f.visible = false; drops.visible = wind.visible = bow.visible = false; } return; }
    const still = Math.abs(d.s.v) < 0.01 && Math.abs(d.s.z - site.o[1]) < 0.2; if (still && !ready && !leaving) { feel(60); if (P.length >= N) { ready = true; next?.(); next = null; } }
    // The arch goes there and back by itself, or where her finger wants it.
    if (mode) { hand -= dt; if (hand <= 0) { sweep += dt; to = -L * Math.cos(Math.min(1, sweep / 5.2) * Math.PI * 2); if (sweep > 5.4) { mode = null; to = -L; if (shine <= 0 && P.every((q) => q.want < 0.05)) { sfx.sparkle(); shine = 2.4; } } } } z += (to - z) * (1 - Math.exp(-dt * 6)); arch.position.z = z;
    const wide = d.car.size[2] / 2; push += ((mode === 'brush' ? 1 : 0) - push) * (1 - Math.exp(-dt * 4)); sides.forEach((o, i) => { const s = i ? -1 : 1; o.position.x = s * (1.3 + (wide + 0.3 - 1.3) * push * (Math.abs(z) < d.car.size[0] / 2 + 0.3 ? 1 : 0.4)); o.rotation.y += s * dt * (1 + push * 9); }); top.position.y += ((mode === 'brush' ? over(z) + 0.3 : 2.35) - top.position.y) * (1 - Math.exp(-dt * 7)); top.rotation.x += dt * (1 + push * 9);
    for (const o of air) o.scale.setScalar(mode === 'dry' ? 1.12 + Math.sin(t * 40) * 0.05 : 0.8);
    const n = [0, 0, 0]; for (const f of foam) f.visible = true;
    for (const q of P) {
      const near = Math.abs(q.z - z) < 0.55; if (near && mode === 'foam') { q.want = 1; q.col = col; } else if (near && mode === 'brush') q.want = Math.min(q.want, 0.4); else if (near && (mode === 'rinse' || mode === 'dry')) q.want = 0; q.now += (q.want - q.now) * (1 - Math.exp(-dt * (q.want ? 5 : 7))); if (q.now < 0.02 || q.p.y < 0) continue;
      const i = n[q.col]!++; const r = q.r * q.now * (1 + Math.sin(t * 2.4 + q.seed) * 0.06) * 1.55; M.compose(V.copy(q.p), Q.identity(), S.set(r, r * 0.9, r)); foam[q.col]!.setMatrixAt(i, M);
    }
    foam.forEach((f, i) => { f.count = n[i]!; f.instanceMatrix.needsUpdate = true; });
    drops.visible = mode === 'rinse'; if (drops.visible) { for (let i = 0; i < 150; i++) { const k = (t * (1.7 + (i * 7 % 5) * 0.09) + i * 0.377) % 1; const x = (i % 30) / 29 * 2.7 - 1.35; const floor = Math.abs(x) < wide ? over(z) : 0.1; M.compose(V.set(x, 2.55 - k * (2.5 - floor), Math.sin(i * 3.1) * 0.16), Q.identity(), S.set(1, 1, 1)); drops.setMatrixAt(i, M); } drops.instanceMatrix.needsUpdate = true; if (Math.random() < dt * 24) d.g.fx.burst(site.world((Math.random() - 0.5) * 1.6, over(z) + 0.05, z), { n: 3, up: 1, out: 0.8, secs: 0.5, cols: RAIN }); }
    wind.visible = mode === 'dry'; if (wind.visible) { for (let i = 0; i < 40; i++) { const k = (t * 2.6 + i * 0.29) % 1; const s = i % 2 ? 1 : -1; const y = 2.4 - k * (2.2 - over(z) * 0.8); M.compose(V.set(s * 0.6 + Math.sin(i * 2.3) * (0.1 + k * 0.5), y, Math.cos(i * 1.9) * (0.1 + k * 0.7)), Q.identity(), S.set(1, 1 - k * 0.6, 1)); wind.setMatrixAt(i, M); } wind.instanceMatrix.needsUpdate = true; d.car.group.rotation.z += Math.sin(t * 34) * 0.006; }
    const rk = bow.material.uniforms.k!; rk.value += ((mode === 'rinse' ? 1 : 0) - rk.value) * (1 - Math.exp(-dt * 1.4)); bow.visible = rk.value > 0.02;
    if (shine > 0) { shine -= dt; if (Math.random() < dt * 14) { const q = P[Math.floor(Math.random() * P.length)]; if (q && q.p.y > 0) d.g.fx.burst(site.world(q.p.x, q.p.y, q.p.z), { n: 3, up: 0.7, out: 0.5, secs: 0.8, cols: ['#ffffff', '#fff3b0'] }); } }
    if (mode && (sound -= dt) < 0) { sound = mode === 'brush' ? 0.32 : 0.95; if (mode === 'foam') { sound = 0.4; sfx.bubbles(); } else if (mode === 'brush') sfx.brush(); else if (mode === 'rinse') sfx.water(); else sfx.dryer(); if (mode === 'foam' && Math.random() < 0.6) d.g.fx.burst(site.world((Math.random() - 0.5) * 2, over(z), z), { n: 4, up: 1.8, secs: 1.6, cols: ['#ffffff', FOAMS[col]!] }); }
  });
}
const isIn = (o: THREE.Object3D, g: THREE.Object3D): boolean => { for (let q: THREE.Object3D | null = o; q; q = q.parent) if (q === g) return true; return false; };
