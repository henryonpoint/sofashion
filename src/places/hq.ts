import * as THREE from 'three';
import { sfx, tone } from '../audio/sfx';
import { play } from '../audio/tunes';
import balcony from '../data/rooms/hqbalcony.json';
import closet from '../data/rooms/hqcloset.json';
import front from '../data/rooms/hqfront.json';
import office from '../data/rooms/hq.json';
import type { Part, Placed, RoomDef } from '../game/types';
import { store } from '../store';
import { ITEMS } from '../view/build';
import { cutout } from '../view/cutout';
import { drawEmblem, colorOf } from '../view/emblem';
import { airship, HighSky } from '../view/highsky';
import { OUTLOOK } from '../view/shell';
import type { Decorator } from '../world/decorate';
import { makeHouse } from '../world/house';
import { company, flag, grew, hasPlace, lift, liftDoors, Menu, nameplate, sign, suits } from '../world/hq';
import { thin } from '../world/hospital';
import { Play } from '../world/play';
import { react } from '../world/reactions';
import { B, S } from '../world/rides/kit';
import { FRIDAY, nextWork, Team } from '../world/secretaries';
import type { PlaceCode } from '../world/world';

/** The top floor of her company: two secretaries out front, the giant office with the city on two sides, a balcony over the clouds and a closet behind the books. */
const R = (d: unknown): RoomDef => d as RoomDef; const GLOW = ['#ff5fa2', '#4fc3f7', '#ffd95e', '#9be86c', '#b48cff'];
/** Which delight the red button gives next. It goes round, and starts somewhere else each time. */
let press = Math.floor(Math.random() * 5); let greeted = '';

const code: PlaceCode = async (w, p) => {
  // The glass comes first: every window of these rooms looks through it. ('curtain' is in makeHouse.)
  const c = company(); const k = colorOf(c); const sky = new HighSky({ badge: (x) => airship(x, k.hex, k.deep, (q, l, t, s) => drawEmblem(q, c, { x: l, y: t, size: s })) }); OUTLOOK.high = sky.mat; sky.look(store.get().time);
  const house = makeHouse(w, p, [{ def: R(front), name: 'Front office', icon: 'hq-lift' }, { def: R(office), name: 'My office', icon: 'hq-office' }, { def: R(balcony), name: 'Balcony', icon: 'terrace' }, { def: R(closet), name: 'Closet', icon: 'hanger' }], { out: hasPlace('hqlobby') ? 'hqlobby.lift' : 'avenue', outer: '#dfe6e8' });
  delete OUTLOOK.high; w.pins.root.parentElement!.querySelector('.home-go .homes-go')?.remove();
  const g = new Play(w, p); const { fx } = g; const [hall, big, out] = house.rooms as [Decorator, Decorator, Decorator]; const host = w.pins.root.parentElement!; const menu = new Menu(host);
  // The open air round the balcony is the same city.
  const far = g.add(new THREE.Mesh(new THREE.CylinderGeometry(26, 26, 40, 40, 1, true, Math.PI * 0.62, Math.PI * 0.76), sky.mat)); (sky.mat as THREE.Material).side = THREE.DoubleSide; far.position.set(out.at.x, 0, 4); far.renderOrder = -5; far.frustumCulled = false;
  p.each((dt) => { sky.look(store.get().time); sky.update(dt); far.visible = out.group.visible; }); p.leave(() => { sky.dispose(); menu.gone(); play(-1); });

  // ---------- the elevator and the boardroom ----------
  const doors = liftDoors(p); p.on('out', () => {
    if (w.busy) return; sfx.ding(); doors.open(1); w.busy = true; const at = p.def.arrive.lift!.at; g.later(0.35, () => w.me.go(p.grid, [at[0], at[1] - 0.6], () => w.me.faceAngle(0))); g.later(1.2, () => { doors.open(0); }); g.later(1.6, () => { w.busy = false; lift.riding = true; void w.go(hasPlace('hqlobby') ? 'hqlobby.lift' : 'avenue'); });
  });
  if (hasPlace('boardroom')) { const o = p.built.props.get('doors')!; let open = 0; let want = 0; p.each((dt) => { open += (want - open) * (1 - Math.exp(-dt * 5)); for (const q of o.children) if (q.userData.g === 'l' || q.userData.g === 'r') { const s = q.userData.g === 'l' ? -1 : 1; const a = s * open * 1.2; const x0 = s * 0.83; q.rotation.y = a; q.position.set(x0 - x0 * Math.cos(a), 0, x0 * Math.sin(a)); } }); p.on('board', () => { if (w.busy) return; sfx.door(); want = 1; w.busy = true; g.later(0.6, () => { w.busy = false; void w.go('boardroom'); }); }); }
  else { p.untap('board'); p.built.props.get('doors')!.visible = false; }

  // ---------- the glass: slim brass bars, and a little of the room mirrored in it ----------
  const panes = new THREE.Group(); big.group.add(panes); const D = big.room.d; const bars: Part[] = []; const back = big.room.window; const side = big.room.arch!.windows![0]! as { x: number; y: number; w: number; h: number };
  const bar = (w0: number, h0: number, x: number, y: number, right = false): void => { bars.push({ s: 'box', d: right ? [0.05, h0, w0] : [w0, h0, 0.05], p: right ? [big.room.w / 2 - 0.05, y, x] : [x, y, -D / 2 + 0.05], c: '#c9a25c', r: 0, f: 'metal' } as Part); };
  for (const [q, right] of [[back, false], [side, true]] as const) { const n = Math.round(q.w / 1.5); const lo = q.y - q.h / 2; for (let i = 0; i <= n; i++) bar(i % n ? 0.045 : 0.08, q.h, q.x - q.w / 2 + i * q.w / n, lo, right); for (const y of [lo, lo + q.h * 0.7, lo + q.h - 0.05]) bar(q.w, 0.05, q.x, y, right); }
  const frame = g.make(bars, null); panes.add(frame);
  const shine = document.createElement('canvas'); shine.width = 512; shine.height = 256; { const x = shine.getContext('2d')!; for (const [u, v, a] of [[60, 70, 0.5], [150, 18, 0.32], [300, 110, 0.42], [440, 26, 0.3]] as const) { const q = x.createLinearGradient(u, 0, u + v, 0); q.addColorStop(0, 'rgba(255,255,255,0)'); q.addColorStop(0.3, `rgba(255,255,255,${a})`); q.addColorStop(0.75, `rgba(255,255,255,${a * 0.7})`); q.addColorStop(1, 'rgba(255,255,255,0)'); x.save(); x.transform(1, 0, -0.55, 1, 70, 0); x.fillStyle = q; x.fillRect(u, 0, v, 256); x.restore(); } x.globalCompositeOperation = 'destination-in'; const f = x.createLinearGradient(0, 0, 0, 256); f.addColorStop(0, 'rgba(0,0,0,.9)'); f.addColorStop(1, 'rgba(0,0,0,.35)'); x.fillStyle = f; x.fillRect(0, 0, 512, 256); }
  const gleam = g.keep(new THREE.CanvasTexture(shine)); const glassy = g.keep(new THREE.MeshBasicMaterial({ map: gleam, transparent: true, opacity: 0.4, depthWrite: false, toneMapped: false })); for (const [q, right] of [[back, false], [side, true]] as const) { const m = g.add(new THREE.Mesh(new THREE.PlaneGeometry(q.w, q.h), glassy), panes); if (right) { m.rotation.y = -Math.PI / 2; m.position.set(big.room.w / 2 - 0.035, q.y, q.x); } else m.position.set(q.x, q.y, -D / 2 + 0.035); m.renderOrder = 2; }
  p.each((dt) => { const n = { day: 0.4, sunset: 0.32, night: 0.2 }[store.get().time]; glassy.opacity += (n - glassy.opacity) * Math.min(1, dt * 3); });

  // ---------- a power suit with one tap ----------
  suits(w, p, g, 'suit'); thin(w, p);

  // ---------- her name on the wall ----------
  const plate = sign(g, 2.3, 1.0, 200, (x, W, H) => nameplate(x, W, H), { clear: true }).mesh; plate.position.set(hall.at.x + 0.68, 3.36, hall.at.z - hall.room.d / 2 + 0.03); hall.group.add(plate); plate.position.sub(hall.at);

  // ---------- her portrait ----------
  const STYLES = [['hq-art1', 'Classic'], ['hq-art2', 'Pop'], ['hq-art3', 'Gold'], ['hq-art4', 'Hero']] as const; const PW = 440; const PH = 580;
  const shot = (): HTMLCanvasElement => cutout(w.stage, w.me.doll, { pose: ['idle', 'laugh', 'model', 'cheer'][store.get().portrait % 4] as 'idle', turn: [18, -10, 78, 0][store.get().portrait % 4]!, at: 0.7, w: PW, h: PH, tall: 1.12, mid: 1.22, pitch: 2 });
  const art = sign(g, 1.08, 1.42, 400, (x, W, H) => { x.fillStyle = '#6b4a35'; x.fillRect(0, 0, W, H); }, {}); art.mesh.visible = false;
  const paint = (): void => {
    const n = store.get().portrait % 4; const she = shot(); const m = art.mesh.material.map!; const e = m.image as HTMLCanvasElement; const x = e.getContext('2d')!; const [W, H] = [e.width, e.height]; const flat = (col: string): HTMLCanvasElement => { const o = document.createElement('canvas'); o.width = PW; o.height = PH; const q = o.getContext('2d')!; q.drawImage(she, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = col; q.fillRect(0, 0, PW, PH); return o; }; x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
    if (n === 0) { const q = x.createRadialGradient(W * 0.45, H * 0.36, 20, W / 2, H / 2, H * 0.75); q.addColorStop(0, '#b98a5c'); q.addColorStop(0.55, '#6b4531'); q.addColorStop(1, '#2c1b17'); x.fillStyle = q; x.fillRect(0, 0, W, H); x.fillStyle = k.deep; x.globalAlpha = 0.75; x.beginPath(); x.moveTo(0, 0); x.lineTo(W * 0.42, 0); x.bezierCurveTo(W * 0.3, H * 0.2, W * 0.2, H * 0.35, 0, H * 0.5); x.fill(); x.globalAlpha = 1; x.drawImage(she, 0, 0, W, H); x.globalCompositeOperation = 'soft-light'; x.fillStyle = '#d99a4a'; x.globalAlpha = 0.55; x.fillRect(0, 0, W, H); x.globalCompositeOperation = 'source-over'; for (let i = 0; i < 420; i++) { x.globalAlpha = 0.05; x.fillStyle = i % 2 ? '#fff3d6' : '#2c1b17'; x.fillRect((i * 97) % W, (i * 61) % H, 26, 2); } }
    if (n === 1) { const pal = [['#ff5fa2', '#ffd95e'], ['#3fc3c9', '#ff7a4a'], ['#ffd95e', '#7a5bd0'], ['#7a5bd0', '#8ff0d0']]; pal.forEach(([a, b], i) => { const u = (i % 2) * W / 2; const v = Math.floor(i / 2) * H / 2; x.fillStyle = a!; x.fillRect(u, v, W / 2, H / 2); x.fillStyle = b!; for (let r = 0; r < 9; r++) for (let s = 0; s < 7; s++) { x.beginPath(); x.arc(u + 14 + s * 32 + (r % 2) * 16, v + 14 + r * 34, 5.5, 0, 7); x.fill(); } x.drawImage(flat(b!), u + 9, v + 5, W / 2, H / 2); x.drawImage(she, u, v, W / 2, H / 2); x.globalCompositeOperation = 'soft-light'; x.globalAlpha = 0.5; x.fillStyle = a!; x.fillRect(u, v, W / 2, H / 2); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; }); }
    if (n === 2) { x.fillStyle = '#1f4a3e'; x.fillRect(0, 0, W, H); x.strokeStyle = '#e0bf7a'; x.lineWidth = 5; x.beginPath(); x.ellipse(W / 2, H / 2, W * 0.42, H * 0.43, 0, 0, 7); x.stroke(); x.save(); x.beginPath(); x.ellipse(W / 2, H / 2, W * 0.4, H * 0.415, 0, 0, 7); x.clip(); x.fillStyle = '#2b5f50'; x.fillRect(0, 0, W, H); x.drawImage(flat('#e6c57c'), W * 0.06, H * 0.09, W * 0.9, H * 0.9); x.restore(); }
    if (n === 3) { for (let i = 0; i < 24; i++) { x.fillStyle = i % 2 ? k.hex : k.pale; x.beginPath(); x.moveTo(W / 2, H * 0.45); x.arc(W / 2, H * 0.45, H, i / 24 * 6.2832, (i + 1) / 24 * 6.2832); x.fill(); } x.drawImage(flat('#fffaf4'), -9, -9, W + 18, H + 18); x.drawImage(she, 0, 0, W, H); for (const [u, v] of [[0.14, 0.12], [0.86, 0.16], [0.1, 0.62], [0.9, 0.6]] as const) { x.fillStyle = '#f0c96f'; x.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2; const r = i % 2 ? 15 : 36; x.lineTo(u * W + Math.cos(a) * r, v * H + Math.sin(a) * r); } x.fill(); } }
    x.globalAlpha = 1; m.needsUpdate = true;
  };
  const hang = (): void => { let on = false; for (const d of [hall, big]) { const i = d.state.items.find((q) => q.item === 'hq-portrait'); if (!i || on) continue; on = true; const l = d.furniture.live.get(i.id)?.o; const q = d.furniture.pose(i); const a = q.rot * Math.PI / 2; const [x, y, z] = l ? [l.position.x, l.position.y, l.position.z] : [q.x, q.y, q.z]; art.mesh.position.set(d.at.x + x + Math.sin(a) * 0.045, y, d.at.z + z + Math.cos(a) * 0.045); art.mesh.rotation.y = a; art.mesh.scale.setScalar(l?.scale.x ?? 1); art.mesh.visible = d.group.visible; } if (!on) art.mesh.visible = false; };
  g.later(0.05, paint); p.each(hang);
  const pose = (d: Decorator, i: Placed): void => {
    if (w.busy) return; sfx.pop(); const q = d.furniture.pose(i); const a = q.rot * Math.PI / 2; g.begin({ at: new THREE.Vector3(d.at.x + q.x + Math.sin(a) * 0.2, q.y - 0.12, d.at.z + q.z + Math.cos(a) * 0.2), tall: 2.7, wide: 2.1, pitch: 4 }); const done = (): void => { menu.hide(); g.end(); };
    const row = (): void => menu.show(STYLES.map(([pic, label], n) => ({ pic, label, big: n === store.get().portrait % 4, tap: () => { store.set({ portrait: n }); paint(); sfx.camera(); fx.burst(art.mesh.position.clone().add(new THREE.Vector3(0, 0.3, 0.2)), { n: 22, up: 0.8, out: 1.2, cols: ['#f0c96f', '#fff3d6', k.hex] }); row(); } })), { pic: 'fe-off', label: 'Lovely', tap: () => { done(); w.me.act('model', 2); } }); row(); w.grab = { down: () => false, drag: () => {}, up: () => {}, tap: () => { done(); return true; } };
  };

  // ---------- the closet behind the books ----------
  const inner = big.room.inner![0]!; const hinge = new THREE.Group(); hinge.position.set(big.at.x + inner.x - 0.95, 0, big.at.z - big.room.d / 2 + 0.24); const shelf = g.make({ use: 'hq-library', col: 0 }); shelf.position.set(0.95, 0, 0); hinge.add(shelf); g.add(hinge); let swing = 0; let was = big.state.wall.id;
  p.each((dt) => { hinge.visible = big.group.visible; const want = big.shell.inner === 'hqcloset' ? 1 : 0; swing += (want - swing) * (1 - Math.exp(-dt * (want ? 8 : 4))); hinge.rotation.y = -swing * 1.1; if (was !== big.state.wall.id) was = big.state.wall.id; });
  let inside = false; p.each(() => { const now = house.rooms[3]!.holds(w.me.x, w.me.z); if (now && !inside) g.later(0.9, () => { if (house.rooms[3]!.holds(w.me.x, w.me.z)) fx.secret('hq-shelf', [w.me.x, 1.8, w.me.z]); }); inside = now; });

  // ---------- the two of them ----------
  const team = new Team(w, p, g, hall, () => {
    if (!grew(w, p, g, 1)) g.later(0.8, () => team.hello()); const day = new Date().toDateString(); if (greeted !== day && hall.holds(w.me.x, w.me.z)) { greeted = day; g.later(FRIDAY ? 14 : 3.4, () => { if (!w.busy && !w.focus && !team.menu) team.bring(team.rafi, 'coffee'); }); }
  }); p.each(() => { if (team.ready && !hall.on) { const s = `${hall.version}`; if (s !== seen) { seen = s; team.taps(); } } }); let seen = '';
  // Plants to water, and visitors by the elevator.
  const green = (): [number, number][] => [hall, big].flatMap((d) => (d.group.visible ? d.state.items.filter((i) => /tree|palm|plant|fig|topiary/.test(i.item)).map((i): [number, number] => { const q = d.furniture.pose(i); return [d.at.x + q.x, d.at.z + q.z]; }) : [])); team.door = (k) => doors.open(k); const gate = p.def.arrive.lift!.at; p.each((dt) => team.idle(dt, green, [gate[0], gate[1]], hall.holds(w.me.x, w.me.z) || big.holds(w.me.x, w.me.z)));
  // Opal comes in with the folder of the day, once.
  let brought = false; p.each(() => { if (brought || !nextWork || !team.ready || w.busy || w.focus || !big.holds(w.me.x, w.me.z) || w.me.walking) return; brought = true; if (store.get().today.n['hq:folder']) return; w.life.bump('hq:folder'); g.later(4, () => { if (!w.busy && !w.focus) team.bring(team.opal, 'hq-next'); }); });

  // ---------- the chair spins ----------
  let spin: { d: Decorator; i: string; a: number; v: number } | null = null;
  const chair = (d: Decorator, i: Placed): void => { if (!spin || spin.i !== i.id) { d.hold(i.id, true); spin = { d, i: i.id, a: 0, v: 0 }; } spin.v = 13; sfx.whoosh(); w.say(w.me, ['crown', 'heart'], 1.8); };
  p.each((dt) => {
    if (!spin) return; const { d } = spin; const i = d.item(spin.i); const l = d.furniture.live.get(spin.i); if (!i || !l || (spin.v < 12.9 && !w.me.sitting)) { const id = spin.i; spin = null; d.hold(id, false); return; }
    spin.v *= Math.exp(-dt * 0.95); if (spin.v < 1.2) { spin.a += (Math.round(spin.a / 6.2832) * 6.2832 - spin.a) * (1 - Math.exp(-dt * 3)); } else spin.a += spin.v * dt; const q = d.furniture.pose(i); const a = q.rot * Math.PI / 2 + spin.a; l.o.rotation.y = a; w.me.sit([d.at.x + q.x + Math.sin(a) * 0.08, q.y + 0.52, d.at.z + q.z + Math.cos(a) * 0.08], a * 180 / Math.PI, spin.v > 4 ? 'cheer' : 'sit');
  });

  // ---------- the big red button ----------
  const lamps: { at: THREE.Vector3; col: string; r: number }[] = []; let disco = 0; const ball = g.make([S(0.34, 0.34, 0.34, 0, -0.34, 0, '#e9edf5', 12, { f: 'metal' }), B(0.02, 1.2, 0.02, 0, 0.3, 0, '#d8b26a')]); ball.visible = false; ball.position.set(big.at.x + 2.7, 6, big.at.z + 1.2);
  const lights = (on: boolean): void => { for (const l of lamps) { const n = w.extraLamps.indexOf(l); if (n >= 0) w.extraLamps.splice(n, 1); } lamps.length = 0; if (on) for (let i = 0; i < 4; i++) { const l = { at: new THREE.Vector3(big.at.x, 1.5, 0), col: GLOW[i]!, r: 4.2 }; lamps.push(l); w.extraLamps.push(l); } };
  p.each((dt, t) => { if (disco <= 0) return; disco -= dt; ball.position.y = 3.65 + Math.max(0, 1 - disco) * 1.8 + Math.max(0, disco - 9.2) * 2; ball.rotation.y = t * 1.6; lamps.forEach((l, i) => { const a = t * 1.5 + i * 1.57; l.at.set(big.at.x + 0.6 + Math.cos(a) * 3.6, 1.4 + Math.sin(t * 2 + i), Math.sin(a) * 1.8); l.col = GLOW[(i + Math.floor(t * 2)) % 5]!; }); if (disco <= 0) { ball.visible = false; lights(false); } });
  const win = big.room.window; const banner = sign(g, win.w - 0.3, win.h - 0.1, 110, flag).mesh; banner.geometry.translate(0, -(win.h - 0.1) / 2, 0); banner.position.set(big.at.x + win.x, win.y + win.h / 2 - 0.05, big.at.z - big.room.d / 2 + 0.16); banner.visible = false; let drop = 0; let hold = 0;
  p.each((dt) => { hold = Math.max(0, hold - dt); drop += ((hold > 0 ? 1 : 0) - drop) * (1 - Math.exp(-dt * 3.4)); banner.visible = drop > 0.01 && big.group.visible; banner.scale.y = Math.max(0.01, drop); });
  const button = (d: Decorator, i: Placed): void => {
    d.play1(i.id, 0.4, (q, l) => { const m = l.parts.get('o'); if (m) m.position.y = -Math.sin(q * Math.PI) * 0.035; }); tone(180, 90, 0.18, 0.12, 'square'); const at = d.top(i).add(d.at); fx.burst(at, { n: 14, up: 1, out: 0.6, cols: ['#ff8f9d', '#e5273f', '#fff3d6'] }); w.say(w.me, ['hq-button', 'wow'], 1.4); const n = press++ % 5;
    g.later(0.35, () => {
      if (n === 0) { sfx.applause(); for (let q = 0; q < 6; q++) g.later(q * 0.28, () => { for (const x of [-3, 0.4, 3.6]) fx.burst([big.at.x + x + Math.random(), 4.4, big.at.z + Math.random() * 2 - 0.4], { n: 12, up: 0.4, out: 2.2, fall: 0.7, secs: 3.2, size: 0.1, cols: [k.hex, k.pale, '#f0c96f', '#fffaf4', '#ff8fb8'] }); }); w.me.act('cheer', 2); }
      if (n === 1) { disco = 10; ball.visible = true; lights(true); if (team.ready) team.dance(9); else play(3); }
      if (n === 2) { hold = 9; sfx.zip(); g.later(0.8, () => { sfx.sparkle(); w.me.act('cheer', 1.8); }); }
      if (n === 3) { sky.fly(); sfx.whoosh(); w.say(w.me, ['hq-ship', 'question'], 2.4); }
      if (n === 4) { sfx.giggle(); const l = d.state.items.filter((q) => ['hq-sofa', 'hq-chair', 'quiet-lounge', 'loft-big-palm', 'loft-fig-tree', 'globe', 'hq-scooter', 'quiet-coffee', 'hq-bar'].includes(q.item)); l.forEach((q, j) => g.later(j * 0.12, () => { if (spin?.i !== q.id && ride?.id !== q.id) d.play1(q.id, 1.5, (e, o) => { const u = Math.abs(Math.sin(e * Math.PI * 3)) * (1 - e); const y = d.furniture.pose(q).y; o.o.position.y = y + u * 0.42; o.o.rotation.y = q.rot * Math.PI / 2 + Math.sin(e * Math.PI * 6) * 0.12 * (1 - e); }); })); w.me.act('laugh', 2.4); }
    });
  };

  // ---------- the intercom ----------
  const intercom = (d: Decorator, i: Placed): void => {
    if (w.busy || !team.ready) return; const done = (): void => { menu.hide(); g.end(); }; tone(880, 880, 0.12, 0.06, 'sine'); tone(660, 660, 0.18, 0.06, 'sine', 0.14); w.say(d.top(i).add(d.at), ['hand', 'crown', 'question'], 2.2); const s = w.me; g.begin({ at: new THREE.Vector3(s.x, 1.15, s.z - 0.3), tall: 3.6, wide: 2.8, pitch: 10 }); const ask = (pic: string, label: string, who: 'opal' | 'rafi'): { pic: string; label: string; tap: () => void } => ({ pic, label, tap: () => { done(); tone(660, 880, 0.14, 0.06, 'sine'); w.say(d.top(i).add(d.at), [pic, 'thumbs'], 1.6); team.bring(team[who], pic); } });
    menu.show([ask('coffee', 'Coffee', 'rafi'), ask('hq-lunch', 'Lunch', 'rafi'), ask('hq-flowers', 'Flowers', 'rafi'), ...(nextWork ? [{ pic: 'hq-next', label: "What's next?", tap: () => { done(); nextWork!(w); } }] : []), { pic: 'music', label: 'Dance', tap: () => { done(); team.dance(9); } }], { pic: 'fe-off', label: 'Hang up', tap: done }); w.grab = { down: () => false, drag: () => {}, up: () => {}, tap: () => { done(); return true; } };
  };

  // ---------- down the hall on the scooter ----------
  let ride: { d: Decorator; id: string; pace: number } | null = null; p.ground((x, z) => (ride && Math.hypot(x - w.me.x, z - w.me.z) < 0.15 ? 0.135 : 0));
  const off = (): void => { if (!ride) return; const { d, id, pace } = ride; ride = null; w.me.halt(); w.me.gait = 'walk'; w.me.pace = pace; w.me.doll.pose = 'idle'; d.hold(id, false); d.puff(d.top(d.item(id) ?? d.state.items[0]!), { n: 10, up: 0.6, out: 0.7, cols: ['#fff3d6', k.pale] }); menu.hide(); };
  const scoot = (d: Decorator, i: Placed): void => {
    if (ride) { off(); return; } d.hold(i.id, true); ride = { d, id: i.id, pace: w.me.pace }; w.me.gait = 'idle'; w.me.pace = 5.4; sfx.zip(); w.say(w.me, ['hq-scooter', 'fast!'], 1.8); menu.show([{ pic: 'hq-intercom', label: 'Ring ring', big: true, tap: () => { tone(1320, 1320, 0.12, 0.08, 'sine'); tone(1320, 1320, 0.2, 0.08, 'sine', 0.16); for (const s of team.ready ? [team.opal, team.rafi] : []) if (!s.away && Math.abs(s.q.x - w.me.x) < 7) { s.q.doll.pose = 'cheer'; team.hush(s, 1.8); w.say(s.q, ['hq-scooter', 'wow'], 1.6); } } }], { pic: 'fe-off', label: 'Hop off', tap: off });
  };
  p.each(() => { if (!ride) return; const l = ride.d.furniture.live.get(ride.id); if (!l || w.me.sitting || !!w.focus || ride.d.on) { off(); return; } l.o.position.set(w.me.x - ride.d.at.x, 0, w.me.z - ride.d.at.z); l.o.rotation.y = w.me.ry; if (w.me.walking && Math.random() < 0.12) fx.burst([w.me.x, 0.1, w.me.z], { n: 2, up: 0.4, out: 0.4, size: 0.07, secs: 0.7, cols: [k.pale, '#fffaf4'] }); });
  p.leave(() => { if (ride) { w.me.gait = 'walk'; w.me.pace = ride.pace; ride = null; } lights(false); });

  // ---------- things with an idea of their own ----------
  const DO: Record<string, (d: Decorator, i: Placed) => void> = { 'hq-portrait': pose, 'hq-chair': chair, 'hq-button': button, 'hq-intercom': intercom, 'hq-scooter': scoot };
  for (const d of [hall, big]) p.on(`thing ${d.id}`, (t) => { const i = d.item(t.id.slice(d.id.length + 1)); if (!i) return; const f = DO[i.item]; if (f) f(d, i); else react(d, i, ITEMS[i.item]!); });
  // Outside there is always something: the airship is a surprise.
  const look = (): void => { if (sky.flying) g.later(0.6, () => fx.secret('hq-ship', [w.me.x, 2, w.me.z])); w.say(w.me, sky.flying ? ['hq-ship', 'wow'] : [{ day: 'sun', sunset: 'sunset', night: 'moon' }[store.get().time], 'hq-tower', 'heart'], 2); w.me.faceAngle(180); }; p.on('curtain', () => { const s = big.shell; if (big.state.curtain.id !== 'none') { s.curtain = s.curtain > 0.5 ? 0 : 1; sfx.zip(); if (s.curtain) return; } sfx.pop(); look(); });
  await team.here; const from = lift.came; lift.came = false; if (from) g.later(0.5, () => { if (!w.me.walking && !w.busy) w.me.go(p.grid, [hall.at.x + 0.55, 0.5], () => w.me.faceAngle(180)); });
};
export default code;
