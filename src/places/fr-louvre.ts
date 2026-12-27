import * as THREE from 'three';
import { sfx, tone } from '../audio/sfx';
import { store } from '../store';
import { paint, toyMaterial, toyWater } from '../view/material';
import { frenchFolk } from '../world/france/folk';
import { show } from '../world/france/masters';
import { cello, bow } from '../world/france/louvre';
import type { Person } from '../world/person';
import { Play } from '../world/play';
import { Hud, night, snap, type Knob } from '../world/rides/kit';
import '../world/france/hud.css';
import type { PlaceCode } from '../world/world';

const PW = 7.4; const PH = 5; const PC = -13.1; const F0 = PC + PW / 2; const JZ = -5.75; const Y = 0.24; // see tools/fr_louvre.py
const N = 8; const GAP = 0.74; const HUES = ['#ff8fb4', '#ffb27a', '#ffd95e', '#a8e08a', '#7fdcd0', '#7fbcff', '#b79af5', '#f59ae0'];
const NOTES = [262, 294, 330, 392, 440, 523, 587, 659];
/** A little waltz of our own for the fountains: which jet, and when (in beats). */
const WALTZ: [number, number][] = [[2, 0], [4, 1], [5, 2], [7, 3], [6, 5], [5, 6], [4, 7], [5, 8], [3, 9], [0, 12], [2, 13], [3, 14], [5, 15], [4, 17], [3, 18], [2, 19], [1, 20], [0, 21], [3, 21], [5, 21]];
const M = new THREE.Matrix4(); const V = new THREE.Vector3(); const Q = new THREE.Quaternion(); const K = new THREE.Vector3();

const code: PlaceCode = (w, p) => {
  const g = new Play(w, p); const hud = new Hud(w.pins.root.parentElement!); p.leave(() => hud.gone()); const tall = (): boolean => w.stage.canvas.clientHeight > w.stage.canvas.clientWidth; let game = ''; const stop = (): void => { game = ''; hud.hide(); g.end(); w.busy = false; w.cam.fov = 26; }; p.leave(() => { if (game) { w.busy = false; w.cam.fov = 26; } });

  // ---------- water in the three pools ----------
  const pool = (pts: number[][]): THREE.Mesh => { const s = new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x!, -z!))); const m = g.add(new THREE.Mesh(paint(new THREE.ShapeGeometry(s).rotateX(-Math.PI / 2), '#7fc8dc'), toyWater)); m.position.y = Y; m.renderOrder = -4; return m; };
  pool([[-3.2, -6.65], [-3.2, -4.85], [3.2, -4.85], [3.2, -6.65]]); for (const s of [-1, 1]) pool([[s * 6.1, -4.5], [s * 14.3, -4.5], [s * 6.1, -9.4]]);

  // ---------- eight jets, played like a harp, and the pyramid that lights up with them ----------
  const DROPS = 26; const flat = g.keep(new THREE.MeshBasicMaterial({ color: '#ffffff' })); const drops = g.add(new THREE.InstancedMesh(new THREE.SphereGeometry(0.042, 5, 4), flat, N * DROPS)); drops.frustumCulled = false; const col = new THREE.Color(); const h = new Float32Array(N).fill(0.5); const kick = new Float32Array(N); const hue = new Float32Array(N); let lastDark = -1;
  const paintDrops = (i: number, dark: number): void => { col.set('#eefaff').lerp(new THREE.Color(HUES[i]!), Math.min(1, hue[i]! * 0.75 + dark * 0.7)); for (let j = 0; j < DROPS; j++) drops.setColorAt(i * DROPS + j, col); };
  for (let i = 0; i < N; i++) paintDrops(i, 0);
  // Diamonds of glass on the front of the pyramid: 36 whole ones, each a slim plate that is only there while it shines.
  const cell: { x: number; y: number; k: number }[] = []; for (let a = 0; a < 9; a++) for (let b = a + 1; b < 9; b++) { const u = (a + b + 1) / 9 - 1; const y = (b - a) / 9; if (y < 0.5 && Math.abs(u) < 0.22) continue; cell.push({ x: u, y, k: 0 }); }
  const hw = PW / 2; const slope = Math.atan2(hw, PH); const dia = new THREE.BufferGeometry(); { const a = hw / 9 * 0.88; const b = Math.hypot(PH, hw) / 9 * 0.88; dia.setAttribute('position', new THREE.Float32BufferAttribute([-a, 0, 0, a, 0, 0, 0, b, 0, -a, 0, 0, 0, -b, 0, a, 0, 0], 3)); }
  const shine = g.keep(new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.86, depthWrite: false })); const tiles = g.add(new THREE.InstancedMesh(dia, shine, cell.length)); tiles.frustumCulled = false; tiles.renderOrder = 3; const lean = new THREE.Quaternion().setFromEuler(new THREE.Euler(-slope, 0, 0)); cell.forEach((_, i) => tiles.setColorAt(i, col.set('#fff')));
  const light = (i: number, c: string, k = 1): void => { cell[i]!.k = k; tiles.setColorAt(i, col.set(c)); tiles.instanceColor!.needsUpdate = true; };
  let plucks = 0; let fest = 0; const at = (i: number): number => (i - (N - 1) / 2) * GAP;
  const pluck = (i: number, vol = 1): void => { kick[i] = 1; hue[i] = 1; const f = NOTES[i]!; tone(f, f, 0.9, 0.075 * vol, 'sine'); tone(f * 2, f * 2, 0.4, 0.022 * vol, 'sine'); tone(f * 3, f * 3, 0.16, 0.008 * vol, 'triangle'); const u = at(i) / (N * GAP / 2); let left = 5; for (const [j] of cell.map((q, k) => [k, Math.abs(q.x - u) + Math.random() * 0.25] as const).sort((a, b) => a[1] - b[1])) { if (left-- <= 0) break; light(j, HUES[i]!, 1.15); } };
  const joy = (): void => { fest = 5; sfx.star(); cell.forEach((q, i) => g.later(q.y * 0.9, () => light(i, HUES[i % 8]!, 2.6))); for (let i = 0; i < 6; i++) g.later(i * 0.3, () => { g.fx.burst([(Math.random() - 0.5) * 6, 2.6 + Math.random() * 2, -7], { n: 24, up: 1.8, out: 1.8, cols: HUES, size: 0.12, secs: 1.8 }); }); for (const q of [w.me, ...w.life.meeting.mates.map((m) => m.n.p)]) q.act('cheer', 2.4); if (store.once('fr-harp')) g.later(1.4, () => { store.earn(10, 1); w.say(w.me, ['star', 'coin'], 2.4); }); else g.later(1, () => w.say(w.me, ['heart', 'fl-harp'], 2)); };
  const count = (n = 1): void => { plucks += n; if (plucks >= 18) { plucks = -20; g.later(0.5, () => { if (game === 'play') joy(); }); } };
  p.each((dt, t) => {
    const dark = night() ? 1 : store.get().time === 'sunset' ? 0.35 : 0; fest = Math.max(0, fest - dt);
    for (let i = 0; i < N; i++) { kick[i]! *= Math.exp(-dt * 1.15); const calm = 0.55 + 0.16 * Math.sin(t * 0.9 + i * 0.7); const up = calm + kick[i]! * 2.5 + (fest > 0 ? (1.5 + Math.sin(t * 5 + i * 0.8)) * Math.min(1, fest) * 0.8 : 0); h[i]! += (up - h[i]!) * Math.min(1, dt * 7); const old = hue[i]!; hue[i] = Math.max(fest > 0 ? 0.8 : 0, old - dt * 0.55); if (old !== hue[i] || dark !== lastDark) paintDrops(i, dark);
      for (let j = 0; j < DROPS; j++) { const q = (t * (0.95 - h[i]! * 0.12) + j / DROPS) % 1; const a = j * 2.4 + i; const r = q * q * (0.05 + h[i]! * 0.05) + 0.012; const s = (0.85 + h[i]! * 0.22) * (q < 0.06 ? q / 0.06 : 1); drops.setMatrixAt(i * DROPS + j, M.compose(V.set(at(i) + Math.sin(a) * r, Y + h[i]! * 4 * q * (1 - q), JZ + Math.cos(a) * r), Q.identity(), K.set(s, s * 1.25, s))); } }
    lastDark = dark; drops.instanceMatrix.needsUpdate = true; if (drops.instanceColor) drops.instanceColor.needsUpdate = true;
    let any = false; cell.forEach((q, i) => { q.k = Math.max(0, q.k - dt * 0.75); if (q.k) any = true; const s = Math.min(1, q.k * 1.6); const z = F0 - q.y * hw + 0.06; tiles.setMatrixAt(i, M.compose(V.set(q.x * hw, q.y * PH, z), lean, K.set(s, s, 1))); }); tiles.visible = any; tiles.instanceMatrix.needsUpdate = true;
    // At night a slow twinkle runs over the glass by itself.
    if (dark && game !== 'play' && Math.random() < dt * 1.6) light(Math.floor(Math.random() * cell.length), ['#fff4c8', '#ffe08a', '#ffffff'][Math.floor(Math.random() * 3)]!, 0.8);
    if (game) { w.busy = true; hud.tick(); }
  });
  p.on('play', () => {
    if (w.busy) return; game = 'play'; w.busy = true; plucks = 0; sfx.pop(); w.me.put([-3.1, -3.7], 60); w.me.doll.pose = 'idle'; g.begin({ at: new THREE.Vector3(0, tall() ? 2.75 : 2.4, JZ), tall: tall() ? 11.6 : 7, wide: 6.3, pitch: 7, ease: 4 }); let last = -1;
    const hit = (q: { x: number; y: number; moved: number }): void => { const r = w.aim(q).ray; const s = (JZ - r.origin.z) / r.direction.z; const x = r.origin.x + r.direction.x * s; const i = Math.max(0, Math.min(N - 1, Math.round(x / GAP + (N - 1) / 2))); if (i === last) return; const from = last < 0 ? i : last; last = i; const d = Math.sign(i - from); for (let j = from + d, n = 0; d && j !== i; j += d, n++) { const k = j; g.later(n * 0.03, () => pluck(k, 0.6)); } pluck(i); count(); if (w.me.doll.pose !== 'dance') { w.me.act('dance', 1.6); } };
    w.grab = { down: (q) => { last = -1; hit(q); return true; }, drag: (q) => hit(q), up: () => { last = -1; }, tap: () => true };
    const free = (): boolean => game === 'play'; const run = (l: [number, number][], beat: number): void => { for (const [i, b] of l) g.later(b * beat, () => { if (free()) pluck(i, 0.9); }); w.me.act('dance', Math.max(2, l.at(-1)![1] * beat)); }; let song = 0;
    const knobs: Knob[] = [{ pic: 'fl-wave', label: 'Wave', tap: () => { run([0, 1, 2, 3, 4, 5, 6, 7, 6, 5, 4, 3, 2, 1, 0].map((i, b): [number, number] => [i, b]), 0.085); count(4); } }, { pic: 'fl-song', label: 'Song', big: true, tap: () => { const now = performance.now(); if (now - song < 7000) return; song = now; run(WALTZ, 0.3); g.later(6.8, () => { if (free()) joy(); }); } }, { pic: 'fl-rain', label: 'Sparkle', tap: () => { run(Array.from({ length: 12 }, (_, b): [number, number] => [Math.floor(Math.random() * N), b]), 0.1); count(4); } }];
    hud.show(knobs, { pic: 'fe-off', label: 'Done', tap: () => { sfx.pop(); g.calm(); stop(); w.me.put([-2.2, -3.6], 0); w.me.act('wave', 1.2); } });
  });

  // ---------- the clever photo: the tip of the pyramid between two fingers, or on her head as a hat ----------
  const BX = -2.3; const BZ = 0.9; const TOP = 0.5; const D = 3.2; const tip = new THREE.Vector3(0, PH + 0.02, PC); let hat = false; const off = new THREE.Vector2(); let good = false; let done = false; const palm = new THREE.Vector3(); const eye = new THREE.Vector3(); const lens = { fov: 66 };
  /** Where the camera has to be for the far thing to sit exactly on the near one: on the line through both. */
  const ideal = (): THREE.Vector3 => { if (hat) palm.set(w.me.x, TOP + 1.63, w.me.z + 0.02); else w.me.doll.palm(palm); const far = hat ? eye.set(0, 0.15, F0) : eye.copy(tip); return palm.clone().add(palm.clone().sub(far).normalize().multiplyScalar(D)); };
  const aim = (): void => { const c = ideal(); const a = Math.atan2(c.x - palm.x, c.z - palm.z); c.x += off.x; c.y = Math.max(0.35, c.y + off.y); const f = w.focus; if (!f) return; const y = tall() ? 1.45 + (hat ? 0.35 : 0) : 1.55 + (hat ? 0.3 : 0); const e = Math.asin(Math.max(-0.6, Math.min(0.6, (c.y - y) / D))); f.tall = D * 2 * Math.tan(13 * Math.PI / 180); f.pitch = e * 180 / Math.PI; f.yaw = a * 180 / Math.PI; f.at.set(c.x - Math.sin(a) * Math.cos(e) * D, y, c.z - Math.cos(a) * Math.cos(e) * D); };
  /** Nobody walks into the picture. */
  const alone = (on: boolean): void => { for (const q of p.people) { if (q === w.me) continue; if (on) { q.doll.group.visible = false; q.doll.group.position.y = Math.min(-40, q.doll.group.position.y); } else if (q.doll.group.position.y < -20) { q.doll.group.visible = true; q.doll.group.position.y = q === still ? 0.59 : q === player ? 0.47 : 0; } } };
  p.on('trick', () => {
    if (w.busy) return; w.busy = true; void w.blink(() => {
      game = 'trick'; hat = false; done = false; good = false; w.me.put([BX, BZ], 0); w.me.sit([BX, TOP, BZ], 0, 'pinch'); w.me.doll.seated = false; g.begin({ at: new THREE.Vector3(BX, 1.4, BZ), tall: 2, pitch: 0, clear: 3, ease: 7 }); w.cam.fov = lens.fov; off.set(0.75, -0.3); g.later(0.05, () => { if (w.focus) w.focus.ease = 6; });
      w.grab = { down: () => true, tap: () => true, up: () => {}, drag: (_q, dx, dy) => { off.x = THREE.MathUtils.clamp(off.x - dx * 0.0042, -1.4, 1.4); off.y = THREE.MathUtils.clamp(off.y + dy * 0.0042, -0.9, 1.2); } };
      hud.show([{ pic: 'fl-pinch', label: 'Hold it', lit: () => !hat, tap: () => { hat = false; w.me.doll.pose = 'pinch'; off.set(-0.7, 0.35); sfx.tap(); } }, { pic: 'camera', label: 'Photo', big: true, lit: () => good, tap: () => shoot() }, { pic: 'fl-hat', label: 'Hat', lit: () => hat, tap: () => { hat = true; w.me.doll.pose = 'model'; off.set(0.7, 0.4); sfx.tap(); } }], { pic: 'fe-off', label: 'Done', tap: () => { sfx.pop(); leave(); } });
    });
  });
  const leave = (): void => { void w.blink(() => { stop(); alone(false); w.me.stand(); w.me.put([BX - 0.95, BZ + 0.5], 0); }); };
  const shoot = (): void => { if (done) return; done = true; const f = w.focus!; const url = snap(w, { at: [f.at.x, f.at.y, f.at.z], tall: tall() ? 1.2 : 1.3, pitch: f.pitch, yaw: f.yaw, clear: 3, fov: lens.fov }); w.cam.fov = lens.fov; sfx.camera(); const l = [url]; if (good) { sfx.giggle(); w.me.doll.pose = 'laugh'; } g.later(0.9, () => { leave(); g.later(0.8, () => { w.sheet('fr-river', { urls: l }); if (good && store.once('fr-trick')) g.later(0.5, () => { store.earn(8, 1); w.say(w.me, ['star', 'coin'], 2.4); }); }); }); };
  p.each((dt) => { if (game !== 'trick') return; alone(true); if (done) return; w.cam.fov = lens.fov; const near = Math.hypot(off.x, off.y); if (near < 0.2) off.multiplyScalar(Math.exp(-dt * 5)); const now = near < 0.1; if (now && !good) { sfx.sparkle(); g.fx.burst([palm.x, palm.y, palm.z + 0.1], { n: 16, up: 0.7, out: 0.6, fall: 0.6, cols: ['#ffffff', '#ffe08a', '#bfe9ff'], size: 0.02, secs: 1 }); } good = now; aim(); });

  // ---------- the advertising column: pictures from the museum go round ----------
  const c3 = document.createElement('canvas'); c3.width = 840; c3.height = 400; { const x = c3.getContext('2d')!; [4, 6, 1].forEach((n, i) => { x.save(); x.translate(i * 280, 0); x.fillStyle = ['#f0627f', '#34517f', '#e9b64c'][i]!; x.fillRect(0, 0, 280, 400); x.fillStyle = '#fff6e4'; x.fillRect(16, 16, 248, 368); x.save(); x.translate(26, 26); x.scale(228 / 480, 285 / 600); show(x, n); x.restore(); x.fillStyle = ['#34517f', '#f0627f', '#34517f'][i]!; x.fillRect(26, 326, 228, 16); x.fillRect(70, 352, 140, 10); x.restore(); }); }
  const map = g.keep(new THREE.CanvasTexture(c3)); map.colorSpace = THREE.NoColorSpace; map.anisotropy = 4; const paper = g.keep(toyMaterial({ map, soft: true })); const drum = g.add(new THREE.Mesh(paint(new THREE.CylinderGeometry(0.54, 0.54, 1.98, 30, 1, true), '#ffffff'), paper)); drum.position.set(-7.4, 1.32, -0.9); let roll = 0.4; p.leave(() => { c3.width = c3.height = 0; });
  p.each((dt) => { roll += (0.22 - roll) * Math.min(1, dt * 1.2); drum.rotation.y += roll * dt; }); let turns = 0; p.on('column', () => { roll = 7; sfx.whoosh(); w.say(w.me, [['f-canvas', 'heart'], ['f-canvas', 'star'], ['fl-column']][turns++ % 3]!, 1.8); if (turns === 4) g.fx.secret('fr-column', [-7.4, 3.3, -0.6]); });

  // ---------- a cellist, a living statue, people who walk by ----------
  const PHRASE: [number, number][][] = [[[196, 0], [247, 0.45], [294, 0.9], [392, 1.35], [370, 2.25], [330, 2.7], [294, 3.15]], [[220, 0], [262, 0.3], [330, 0.6], [440, 0.9], [392, 1.5], [330, 1.8], [349, 2.1], [294, 2.7], [262, 3.3]], [[147, 0], [220, 0.4], [294, 0.8], [349, 1.2], [330, 2], [294, 2.4], [247, 2.8], [294, 3.4]]];
  const MX = 5.5; const MZ = -0.7; const box = g.make(cello); box.position.set(MX - 0.05, 0.02, MZ + 0.36); box.rotation.set(-0.2, 0.1, 0.12); const stick = g.make(bow, box); stick.position.set(0, 0.42, 0.17); let song = 0; let bowing = 0; let player: Person | null = null; const folk = (court = false): ReturnType<typeof frenchFolk> => frenchFolk(store.get().season, court);
  g.join({ skin: 2, hair: 7, tex: 0, hairCol: 2, eyeCol: 1, lipCol: 1 }, { dress: { id: 'little-black-dress', col: 0 }, shoes: { id: 'cap-toe-flats', col: 1 } }, [MX, MZ + 0.5], 0, (q) => { player = q; q.sit([MX, 0.47, MZ + 0.05], 0, 'sit'); });
  p.on('cello', () => { if (bowing > 0.5) return; const l = PHRASE[song++ % 3]!; bowing = l.at(-1)![1] + 1.1; if (player) { player.doll.pose = 'work'; w.say(player, ['note', 'heart'], 2.6); } for (const [f, d] of l) { tone(f, f * 1.003, 0.62, 0.05, 'triangle', d); tone(f / 2, f / 2, 0.7, 0.035, 'sine', d); } w.me.act('dance', bowing); for (let i = 0; i < 4; i++) g.later(i * 0.9, () => g.fx.burst([MX, 1.5, MZ + 0.4], { n: 5, up: 1.3, out: 0.7, fall: -0.4, cols: ['#ffd95e', '#ff8fb4', '#fff'], size: 0.07, secs: 1.5 })); g.later(bowing, () => { if (player) player.doll.pose = 'sit'; }); });
  p.each((dt, t) => { bowing = Math.max(0, bowing - dt); stick.position.x = bowing ? Math.sin(t * 4.4) * 0.2 : 0.1; });
  const VX = 9.6; const VZ = -0.7; let still: Person | null = null; let awake = 0;
  g.join({ skin: 0, hair: 9, tex: 0, hairCol: 9, eyeCol: 2, lipCol: 2 }, { ...folk(true).outfit }, [VX, VZ], 0, (q) => { still = q; q.sit([VX, 0.59, VZ], -8, 'model'); q.doll.seated = false; const run = q.update.bind(q); let old = 0; q.update = (dt, t) => { if (awake > 0 || old < 1.2) { run(dt, t); old += dt; } }; });
  const ACTS = ['dance', 'wave', 'cheer', 'laugh'] as const; let nth = 0;
  p.on('statue', () => { const q = still; if (!q || awake > 0) return; const s = store.get(); if (!s.free && s.coins > 0) store.set({ coins: s.coins - 1 }); sfx.coin(); g.fx.burst([VX + 0.9, 0.5, VZ + 0.75], { n: 8, up: 1.2, out: 0.5, cols: ['#ffcf5c', '#fff0b0'], size: 0.06 }); awake = 3.4; g.later(0.45, () => { q.doll.pose = ACTS[nth++ % 4]!; sfx.sparkle(); w.say(q, [['Merci!'], ['heart'], ['Bonjour!'], ['laugh']][nth % 4]!, 2.2); g.fx.burst([VX, 2.4, VZ + 0.3], { n: 26, up: 1.6, out: 1.4, cols: ['#fff4d8', '#ffd0de', '#cfe6ff'], size: 0.08, secs: 1.4 }); w.me.act('laugh', 1.6); }); g.later(2.8, () => { q.doll.pose = nth % 2 ? 'pinch' : 'model'; }); });
  p.each((dt) => { awake = Math.max(0, awake - dt); });
  p.on('wish', () => { const s = store.get(); if (!s.free && s.coins > 0) store.set({ coins: s.coins - 1 }); w.me.act('wave', 1.2); const c = g.make([{ s: 'cyl', d: [0.07, 0.02], c: '#ffcf5c', n: 12 }]); let u = 0; const x0 = w.me.x; sfx.whoosh(); let live = true; p.each((dt) => { if (!live) return; u += dt * 1.5; c.position.set(x0 + 0.5 * u, 1.1 + Math.sin(Math.min(1, u) * Math.PI) * 1.4 - u * 0.86, w.me.z - u * 2); c.rotation.set(u * 14, 0, u * 5); if (u >= 1) { live = false; const at: [number, number, number] = [c.position.x, Y + 0.1, c.position.z]; g.drop(c); sfx.splash(); g.fx.burst(at, { n: 18, up: 2.2, out: 0.9, cols: ['#ffffff', '#bfe9ff', '#ffe08a'], size: 0.07 }); g.later(0.5, () => { sfx.sparkle(); w.say(w.me, [['heart', 'star'], ['f-gown', 'heart'], ['f-macaron', 'heart'], ['f-canvas', 'star'], ['people', 'heart']][Math.floor(Math.random() * 5)]!, 2.4); }); } }); });
  p.on('splash', () => { sfx.splash(); w.me.act('laugh', 1.5); for (let i = 0; i < 3; i++) g.later(i * 0.16, () => g.fx.burst([w.me.x + (i - 1) * 0.5, Y + 0.1, -4.9], { n: 14, up: 2.6, out: 1.1, cols: ['#ffffff', '#bfe9ff', '#8fd6ef'], size: 0.07 })); });
  // One guest has just had the same idea about the pyramid, and two go for a walk.
  const a = folk(); g.join(a.look, a.outfit, [-12.6, 2.2], 0, (q) => { let n = 3; p.each((dt) => { if (q.walking || (n -= dt) > 0) return; n = 5 + Math.random() * 5; if (game !== 'trick' && Math.random() < 0.5) q.act('pinch', 4); else q.act('laugh', 1.6); }); });
  const b = folk(); const way: [number, number][] = [[12.6, 2.6], [7.4, 1.6], [4.3, -3.6], [-4.4, -3.4], [-7.2, 2.2], [-16.5, 1.6]]; g.join(b.look, b.outfit, way[0]!, -90, (q) => { let i = 1; let n = 4; p.each((dt) => { if (!q.walking && (n -= dt) < 0) { n = 5 + Math.random() * 7; q.go(p.grid, way[i++ % way.length]!); } }); });
  if (import.meta.env.DEV) Object.assign(window as unknown as Record<string, unknown>, { fl: { pluck, joy, off, good: () => good, shoot, still: () => still } });
};
export default code;
