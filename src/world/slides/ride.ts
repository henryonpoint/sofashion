import * as THREE from 'three';
import { sfx } from '../../audio/sfx';
import { RAFT_UP, frameAt, inside, pathOf, SLIDE_IDS, SLIDES, slip, smooth, STAIRS, START_RIDE, type Rider, type SlideId } from '../../game/slides';
import type { Spot2, Vec3 } from '../../game/types';
import { store } from '../../store';
import { calm } from '../../view/calm';
import type { Person } from '../person';
import { BOAT, carry, type Park } from './park';
import { slideMesh } from './tubes';

const D = 180 / Math.PI; const wrap = (a: number, near: number): number => a - Math.round((a - near) / 360) * 360;
/** Everyone on one slide sits here. `n` 0 is the front seat of the player; the others are free for a friend. Metres ahead, across, and above the bottom. */
export const seats: Record<SlideId, Vec3[]> = { comet: [[0, 0, 0.03], [1.9, 0, 0.03]], coral: [[0, 0, 0.2], [1.75, 0, 0.2]], raft: SLIDES.raft.seats };
const FAST: Record<SlideId, string> = { comet: '', coral: 'Slide to lean', raft: '' };

export function rides(k: Park) {
  const { w, p, hud } = k; const rideable = Object.fromEntries(SLIDE_IDS.map((id) => [id, slideMesh(id)])) as Record<SlideId, ReturnType<typeof slideMesh>>; const plain = SLIDE_IDS.map((id) => slideMesh(id, true)); const meshes = [...Object.values(rideable), ...plain]; for (const m of meshes) p.built.root.add(m); p.each(() => { SLIDE_IDS.forEach((id, i) => { const near = now === id && phase !== 'climb'; rideable[id].visible = near; plain[i]!.visible = !near; }); }); p.leave(() => { for (const m of meshes) { m.geometry.dispose(); m.material.dispose(); } });
  for (const id of SLIDE_IDS) for (const c of SLIDES[id].posts) { const q = pathOf(id).at(c * pathOf(id).len); if (q[1] < 2.2 || q[2] > -9.5) p.grid.block(q[0], q[2], 0.22, 0.22); }
  const boat = k.k.make(BOAT); boat.visible = false; const ring = k.ringOf(0); const ring2 = k.ringOf(5); ring.visible = ring2.visible = false; const E = new THREE.Euler(0, 0, 0, 'YXZ');
  /** Put somebody (and what they sit on) at one spot of a slide. */
  const place = (id: SlideId, q: Rider, n: number, who: Person | null, under: THREE.Object3D | null, seat: Vec3): void => {
    const L = pathOf(id).len; const f = frameAt(id, q.s + (id === 'raft' ? 0 : seats[id][n]![0])); const r = SLIDES[id].r; const base = inside(f, r, q.a, 0); const head = Math.atan2(f.t[0], f.t[2]) * D; const nose = Math.asin(-f.t[1]) * (q.s > L - 1.4 ? smooth(L, L - 1.4, q.s) : 1); const bank = Math.atan2(-f.right[1], Math.hypot(f.right[0], f.right[2])) - q.a; const u: Vec3 = [f.up[0] * Math.cos(q.a) - f.right[0] * Math.sin(q.a), f.up[1] * Math.cos(q.a) - f.right[1] * Math.sin(q.a), f.up[2] * Math.cos(q.a) - f.right[2] * Math.sin(q.a)];
    const [a, b, h] = id === 'raft' ? seats.raft[n]! : [0, 0, seats[id][n]![2]]; seat[0] = base[0] + f.t[0] * a + f.right[0] * b + u[0] * h; seat[1] = base[1] + f.t[1] * a + f.right[1] * b + u[1] * h; seat[2] = base[2] + f.t[2] * a + f.right[2] * b + u[2] * h;
    if (who) { if (!who.sitting || who.doll.pose !== 'float' && who.doll.pose !== 'cheer') carry(who, seat, head); who.ry = head / D; const g = who.doll.group; g.rotation.order = 'YXZ'; g.rotation.x = nose; g.rotation.z = bank; g.position.set(...seat); g.rotation.y = head / D; }
    if (under) { under.position.set(base[0] + u[0] * 0.13, base[1] + u[1] * 0.13, base[2] + u[2] * 0.13); if (id === 'raft') under.position.set(base[0] + u[0] * RAFT_UP, base[1] + u[1] * RAFT_UP, base[2] + u[2] * RAFT_UP); under.rotation.copy(E.set(nose, head / D, bank)); }
  };
  const off = (q: Person): void => { const g = q.doll.group; g.rotation.x = g.rotation.z = 0; };

  /* ---------- She rides ---------- */
  let now: SlideId | null = null; let phase: 'climb' | 'top' | 'go' | 'pool' = 'climb'; let t = 0; let me: Rider = { ...START_RIDE }; let lean = 0; let pull = 0; let photo = ''; let shot = false; let rush = 0; let pal = false; let bud: Person | null = null; const mine: Vec3 = [0, 0, 0]; const other: Vec3 = [0, 0, 0]; let home: Spot2 = [0, 0]; let yaw = 0; const eye = new THREE.Vector3(); const aim = new THREE.Vector3(); let was: { at: Spot2; ry: number; sit: Vec3 | null } | null = null; let first = true;
  const keysDown = new Set<string>(); const down = (e: KeyboardEvent): void => { if (now && /^(Arrow(Left|Right)|Key[AD])$/.test(e.code)) { keysDown.add(e.code); e.preventDefault(); } }; const up = (e: KeyboardEvent): void => { keysDown.delete(e.code); }; addEventListener('keydown', down); addEventListener('keyup', up); p.leave(() => { removeEventListener('keydown', down); removeEventListener('keyup', up); now = null; });
  const mate = (): Person | null => (pal || now === 'raft' ? bud : null);
  const release = (): void => { const m = bud; if (m && was) { off(m); if (m !== k.mate) { m.doll.group.rotation.order = 'XYZ'; k.apart(); was = null; return; } m.put(was.at, was.ry); if (was.sit) carry(m, was.sit, was.ry, 'sit'); was = null; } };
  const stop = (): void => { if (!now) return; const id = now; now = null; boat.visible = ring.visible = ring2.visible = false; off(w.me); w.me.stand(); w.me.put(phase === 'climb' ? home : SLIDES[id].out, 0); w.me.doll.group.rotation.order = 'XYZ'; release(); hud.off(); k.end('ride'); photo = ''; };
  const leave = (): void => { void w.blink(stop); };
  const start = async (id: SlideId): Promise<void> => {
    if (now) return; home = [w.me.x, w.me.z]; now = id; const n = k.pals()[0]; if (n) pal = true; else if (bud && bud !== k.mate) pal = false; bud = n?.p ?? k.mate; phase = 'climb'; t = 0; me = { ...START_RIDE }; lean = pull = 0; photo = ''; shot = false; rush = 0; first = true; void k.suit.wear();
    k.begin('ride', stop, { drag: (dx) => { pull = Math.max(-1, Math.min(1, pull + dx / 90)); }, up: () => { pull = 0; } }); hud.keys([], 'Up we go'); sfx.pop();
  };
  const top = (): void => {
    if (!now) return; const id = now; phase = 'top'; t = 0; me = { ...START_RIDE }; shot = false; photo = ''; first = true; w.me.stand(); off(w.me); boat.visible = id === 'raft'; ring.visible = id === 'coral'; ring2.visible = id === 'coral' && pal;
    const m = mate(); if (m && m !== k.mate) k.take(k.pals()[0]); if (m && !was) was = { at: [m.x, m.z], ry: m.ry * D, sit: m.sitting ? [...m.doll.group.position.toArray()] as Vec3 : null }; if (!m) release();
    hud.keys([{ label: 'Go', pic: `wp-${id}`, main: true, f: () => { if (phase !== 'top') return; phase = 'go'; t = 0; sfx.whoosh(); hud.keys([{ label: 'Get off', pic: 'wp-out', f: leave }], FAST[id]); if (FAST[id]) hud.hint('side'); } }, ...(id === 'raft' || !bud ? [] : [{ label: pal ? 'Go alone' : 'Bring a friend', pic: 'people', f: () => { pal = !pal; top(); } }]), { label: 'Not now', pic: 'wp-out', f: leave }], '');
  };
  /** A picture just before the splash, from the front. */
  const cam = new THREE.PerspectiveCamera(34, 1, 0.3, 90); const snapshot = (id: SlideId): void => {
    const r = w.stage.renderer; const c = w.stage.canvas; const f = frameAt(id, me.s); const side = Math.sign(f.t[0]); const g = w.me.doll.group.position; const [cw, ch] = [c.width, c.height]; const h = Math.min(ch, cw * 4 / 3); const wd = h * 0.75;
    cam.aspect = cw / ch; cam.fov = 2 * Math.atan(Math.tan(17 / D) * ch / h) * D; w.me.doll.group.updateMatrixWorld(); if (id === 'raft') { const b = boat.position; cam.position.set(b.x + side * 3.7, b.y + 2.5, b.z + 0.7); cam.lookAt(b.x + side * 0.1, b.y + 0.6, b.z); } else { cam.position.set(g.x + side * 3.3, g.y + 1.5, g.z + 1.9); cam.lookAt(w.me.doll.group.localToWorld(new THREE.Vector3(0, 0.45, 0.1))); } cam.updateProjectionMatrix(); r.render(w.scene, cam);
    const o = document.createElement('canvas'); o.width = 420; o.height = 560; const x = o.getContext('2d')!; x.drawImage(c, (cw - wd) / 2, (ch - h) / 2, wd, h, 0, 0, 420, 560);
    // Drops on the lens and a small stamp of the park.
    x.fillStyle = '#ffffff'; for (let i = 0; i < 26; i++) { const a = i * 2.399; const q = 0.62 + (i % 5) * 0.09; const s = 3 + (i * 7) % 9; x.globalAlpha = 0.35 + (i % 3) * 0.15; x.beginPath(); x.ellipse(210 + Math.cos(a) * 210 * q * 1.35, 280 + Math.sin(a) * 280 * q * 1.25, s * 0.8, s, a, 0, 7); x.fill(); } x.globalAlpha = 1; x.lineWidth = 16; x.strokeStyle = '#fff'; x.strokeRect(8, 8, 404, 544); photo = o.toDataURL('image/jpeg', 0.82); o.width = o.height = 0; sfx.camera();
  };
  const landed = (id: SlideId): void => {
    phase = 'pool'; t = 0; hud.hint(''); const e = pathOf(id).at(pathOf(id).len); k.splash(e[0], e[2], id === 'coral' ? 1.6 : 2.4); sfx.splash(); hud.splash(); w.cam.fov = 26; navigator.vibrate?.(30); boat.visible = id === 'raft'; const m = mate(); w.me.doll.group.rotation.order = 'XYZ'; off(w.me); if (m) off(m);
    if (store.once(`slide:${id}`)) { store.earn(10, 1); setTimeout(() => { if (now) { w.say(w.me, ['star', 'coin'], 2.4); sfx.star(); } }, 900); } else setTimeout(() => { if (now) w.say(w.me, [['laugh', 'heart'], ['wp-wave', 'heart'], ['laugh', `wp-${id}`]][Math.floor(Math.random() * 3)]!, 2.2); }, 800);
    hud.keys([{ label: 'Again', pic: `wp-${id}`, main: true, f: () => { void w.blink(top); } }, ...(photo ? [{ label: 'Photo', pic: 'camera', f: () => w.sheet('water', { kind: 'photo', url: photo }) }] : []), { label: 'Done', pic: 'wp-out', f: leave }], '');
  };
  p.each((dt, time) => {
    if (!now) return; const id = now; const d = SLIDES[id]; const L = pathOf(id).len; const f = w.me; t += dt;
    if (phase === 'climb') { // the first steps, then the last ones
      const cut = 1.15; const late = t > cut + 0.42; const u = late ? 0.55 + (t - cut - 0.42) * 0.42 : t * 0.5; const [a, b] = late && id !== 'raft' ? [STAIRS[4]!, STAIRS[5]!] : late ? [STAIRS[2]!, STAIRS[3]!] : [STAIRS[0]!, STAIRS[1]!]; const q = Math.min(1, u); const at: Vec3 = [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q, a[2] + (b[2] - a[2]) * q]; carry(f, at, b[0] > a[0] ? 90 : -90, 'walk'); f.doll.group.position.set(...at); f.doll.group.rotation.y = f.ry;
      w.focus = { at: new THREE.Vector3(at[0], at[1] + 1, at[2]), tall: 4.4, wide: 3, yaw: 0, pitch: 8, ease: late ? 1000 : 6 }; if (first && t > cut) { first = false; void w.blink(() => {}); } if (t > cut + 1.35) { phase = 'top'; void w.blink(top); } return;
    }
    const mates = mate(); const soft = calm();
    if (phase === 'top' || phase === 'go') {
      const key = +(keysDown.has('ArrowRight') || keysDown.has('KeyD')) - +(keysDown.has('ArrowLeft') || keysDown.has('KeyA')); lean += ((key || pull) - lean) * (1 - Math.exp(-dt * 8)); if (phase === 'go') me = slip(id, me, dt, lean, soft); else { me.s = START_RIDE.s; me.a = Math.sin(time * 1.3) * 0.03; me.v = 0.4; }
      place(id, me, 0, f, id === 'raft' ? boat : id === 'coral' ? ring : null, mine); if (mates) place(id, me, 1, mates, id === 'coral' ? ring2 : null, other);
      const quick = me.v / d.top; if (phase === 'go') { if ((rush -= dt) < 0) { rush = 0.5; if (me.v > 2) { sfx.whoosh(); if (Math.random() < 0.4) sfx.bubbles(); } } f.doll.pose = quick > 0.8 && id !== 'coral' ? 'cheer' : 'float'; if (mates) mates.doll.pose = quick > 0.7 ? 'cheer' : 'float'; const b = frameAt(id, me.s + 0.7); if (Math.random() < quick * 0.8) k.fx.burst([b.p[0], b.p[1] + 0.12, b.p[2]], { n: 2, cols: ['#ffffff', '#cdf6fa'], up: 1.6, out: 0.8, size: 0.05, secs: 0.5 }); }
      // The camera rides along behind her, a little above; from the side when she asked for less movement.
      const far = id === 'comet' ? 3.3 : id === 'raft' ? 4.1 : 2.6; const c = frameAt(id, Math.max(0.3, me.s - far)); const back = Math.max(0, far + 0.3 - me.s); const h = id === 'coral' ? 1.5 : id === 'comet' ? 2.0 : 2.9; const to = frameAt(id, me.s + 1.5); const E1 = new THREE.Vector3(c.p[0] - c.t[0] * back, c.p[1] + h, c.p[2] - c.t[2] * back); if (id === 'raft') E1.y = Math.min(E1.y, 7.0 + Math.max(0, me.s - 4.6) * 0.9); const A1 = new THREE.Vector3(to.p[0], to.p[1] + (id === 'coral' ? 0.75 : 0.45), to.p[2]);
      if (soft) { w.cam.fov = 26; w.focus = { at: new THREE.Vector3(mine[0], mine[1] + 0.3, mine[2]), tall: 6.5, wide: 4.6, yaw: 0, pitch: 14, ease: first ? 1000 : 3 }; first = false; }
      else { const s = first ? 1 : 1 - Math.exp(-dt * 11); eye.lerp(E1, s); aim.lerp(A1, s); const v = eye.clone().sub(aim); const dist = v.length(); const y1 = Math.atan2(v.x, v.z) * D; yaw = first ? y1 : wrap(y1, yaw); const wide = w.stage.canvas.clientWidth > w.stage.canvas.clientHeight; w.cam.fov = (wide ? 54 : 74) + quick * 6; w.focus = { at: aim.clone(), tall: dist * 0.46174, yaw, pitch: Math.asin(v.y / dist) * D, ease: 1000 }; first = false; }
      if (!shot && phase === 'go' && me.s > L - (id === 'comet' ? 3.4 : 2.6)) { shot = true; f.doll.pose = 'cheer'; f.doll.update(0.4, time); snapshot(id); }
      if (phase === 'go' && me.s >= L - 0.05) landed(id); return;
    }
    // Down: up to her waist in the pool, laughing.
    const e = pathOf(id).at(L); const dir = Math.sign(pathOf(id).dir(L)[0]); const go = 1 - Math.exp(-t * 2.2); const x = e[0] + dir * go * (id === 'raft' ? 0.15 : 1.3); const z = e[2]; const bob = Math.sin(time * 1.9) * 0.02; const sink = Math.sin(Math.min(1, t * 1.4) * Math.PI) * 0.35;
    if (id === 'comet') { carry(f, mine, 0, t < 1.8 ? 'cheer' : 'idle'); mine[0] = x; mine[1] = -0.74 - sink; mine[2] = z + 0.2; if (mates) { carry(mates, other, 10, t < 2.2 ? 'cheer' : 'idle'); other[0] = x + 0.8; other[1] = -0.74 - sink * 0.6; other[2] = z; } }
    else { const turn = dir * 90 * (1 - go * 0.85); if (id === 'raft') { boat.position.set(x, 0.0 + bob - sink * 0.2, z); boat.rotation.set(bob, turn / D, 0); } else { ring.position.set(x, 0.05 + bob - sink * 0.2, z); ring.rotation.set(0, turn / D, 0); ring2.position.set(x + dir * 1.2, 0.05 - bob, z + 0.1); } const r = turn / D; const put = (q: Person, s: Vec3, dx: number, dz: number, y: number): void => { carry(q, s, turn, t < 1.6 ? 'cheer' : 'float'); q.doll.seated = true; s[0] = x + dx * Math.cos(r) + dz * Math.sin(r); s[1] = y + bob - sink * 0.2; s[2] = z - dx * Math.sin(r) + dz * Math.cos(r); };
      if (id === 'raft') { put(f, mine, -0.4, -0.1, 0.36); if (mates) put(mates, other, 0.4, -0.1, 0.36); } else { put(f, mine, 0, 0, 0.12); if (mates) { put(mates, other, 0, 0, 0.12); other[0] = x + dir * 1.2; other[2] = z + 0.1; ring2.rotation.set(0, turn / D, 0); } } }
    w.focus = { at: new THREE.Vector3(x, 0.55, z), tall: 4.2, wide: 3.4, yaw: id === 'raft' ? -8 : 0, pitch: id === 'comet' ? 26 : 50, ease: t < 0.1 ? 1000 : 4 };
  });

  /* ---------- A guest goes down now and then ---------- */
  let g: Person | null = null; let gid: SlideId = 'coral'; let gr: Rider = { ...START_RIDE }; let wait = 3; let gp = 0; const gs: Vec3 = [0, 0, 0]; const gring = k.ringOf(1); gring.visible = false;
  p.each((dt, time) => {
    if (!g) return; const L = pathOf(gid).len;
    if (gp === 0 && now === gid) { gid = gid === 'coral' ? 'comet' : 'coral'; } if (gp === 0) { gring.visible = gid === 'coral'; gr = { ...START_RIDE, a: 0 }; if ((wait -= dt) < 0 && now !== gid) gp = 1; } else if (gp === 1) { gr = slip(gid, gr, dt, Math.sin(time * 1.7) * 0.7); if (gr.s >= L - 0.05) { gp = 2; wait = 5; k.splash(gs[0], gs[2], 1.4); if (Math.hypot(w.me.x - gs[0], w.me.z - gs[2]) < 7) sfx.splash(); } }
    if (gp < 2) { place(gid, gr, 0, g, gid === 'coral' ? gring : null, gs); return; }
    off(g); const e = pathOf(gid).at(L); const dir = Math.sign(pathOf(gid).dir(L)[0]); carry(g, gs, 20, wait > 3.4 ? 'cheer' : 'idle'); gs[0] = e[0] + dir * 1.1; gs[1] = -0.74 + Math.sin(time * 2) * 0.02; gs[2] = e[2] + 0.35; gring.position.set(e[0] + dir * 1.9, 0.05, e[2] - 0.4); gring.rotation.set(0, time * 0.2, 0);
    if ((wait -= dt) < 0) { gp = 0; gid = gid === 'coral' ? 'comet' : 'coral'; if (now === gid) gid = gid === 'coral' ? 'comet' : 'coral'; wait = 2.5; }
  });
  return { start, seats, stop, guest: (q: Person): void => { g = q; }, riding: (): SlideId | null => now, debug: (id: SlideId, s: number, a = 0): void => { now = id; phase = 'go'; first = true; me = { s, v: 3, a, w: 0 }; } };
}
