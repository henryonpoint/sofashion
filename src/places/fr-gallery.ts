import * as THREE from 'three';
import { sfx, tone } from '../audio/sfx';
import { kit, someGuy } from '../game/guys';
import { store } from '../store';
import { paintingsFrom } from '../view/paintings';
import type { Pose } from '../view/poses';
import { paintAt } from '../world/easel';
import { frenchFolk } from '../world/france/folk';
import { MASTERS, show, sunday } from '../world/france/masters';
import type { Person } from '../world/person';
import { Hud, snap } from '../world/rides/kit';
import '../world/france/hud.css';
import { shopkit } from '../world/shopkit';
import type { PlaceCode } from '../world/world';

const Z = -2.9; const AT = { x: 3.2, y: 1.43, z: 0.546 }; // see tools/fr_gallery.py
const WHERE = [...Array.from({ length: 8 }, (_, i) => ({ x: -2.62 + (i % 4) * 1.02, y: i < 4 ? 2.86 : 1.62, w: 0.76, h: 0.95 })), { x: 1.9, y: 3.29, w: 1.44, h: 0.72 }];
const BOX = { x: 1.9, y: 1.54, w: 1.72, h: 2.15 }; const SCENES = [1, 4, 5, 7, 3] as const; const POSES: Pose[] = ['model', 'dance', 'pinch', 'wave', 'laugh', 'hold'];

paintingsFrom(() => store.get().paintings);

const code: PlaceCode = (w, p) => {
  const k = shopkit(w, p); const { fx } = k; const hud = new Hud(w.pins.root.parentElement!); const crowd: Person[] = []; let mode = ''; let clock = 0; const tall = (): boolean => w.stage.canvas.clientHeight > w.stage.canvas.clientWidth;
  p.leave(() => { hud.gone(); if (mode) w.busy = false; });
  const stop = (): void => { const m = mode; mode = ''; hud.hide(); w.busy = false; k.end(m); };

  // ---------- the pictures on the wall: one canvas for all of them ----------
  const wall = k.canvas(1280, 1312); for (let i = 0; i < 8; i++) { const { x } = wall; x.save(); x.translate((i % 4) * 320, i < 4 ? 0 : 400); x.scale(2 / 3, 2 / 3); show(x, i); x.restore(); } { const { x } = wall; x.save(); x.beginPath(); x.rect(0, 800, 1024, 512); x.clip(); x.translate(0, 800); x.scale(1024 / 960, 1024 / 960); sunday(x); x.restore(); } wall.redraw();
  const flat = WHERE.map((q, i) => { const m = k.keep(k.sheet(wall, q.w, q.h, i < 8 ? [(i % 4) / 4, (i < 4 ? 0 : 400) / 1312, 0.25, 400 / 1312] : [0, 800 / 1312, 0.8, 512 / 1312])); m.position.set(q.x, q.y, Z + 0.03); return m; });

  // ---------- a picture that wakes up when she comes close ----------
  const live = k.canvas(480, 600); const wide = k.canvas(720, 360); const pane = k.keep(k.sheet(live, 0.76, 0.95)); const pano = k.keep(k.sheet(wide, 1.44, 0.72)); pane.visible = pano.visible = false; let see = 0; let touch = 0; let wait = 0;
  const draw = (): void => { if (see < 8) { show(live.x, see, { t: clock, k: touch }); live.redraw(); } else { const { x } = wide; x.save(); x.scale(0.75, 0.75); sunday(x, clock, touch); x.restore(); wide.redraw(); } };
  const seen = (): number => WHERE.filter((_, i) => store.get().done.includes(`fr-see:${i}`)).length;
  const look = (i: number): void => { see = i; touch = 0; wait = 0; const q = WHERE[i]!; pane.visible = i < 8; pano.visible = i === 8; const m = i < 8 ? pane : pano; m.position.set(q.x, q.y, Z + 0.04); flat.forEach((f, j) => { f.visible = j !== i; }); draw(); w.focus = { at: new THREE.Vector3(q.x, q.y - (tall() ? 0.1 : i < 8 ? 0.16 : 0.2), Z), tall: i < 8 ? (tall() ? 1.62 : 1.42) : tall() ? 1.9 : 1.4, wide: i < 8 ? 0.98 : 1.62, pitch: 0, ease: 5, clear: 0.3 }; };
  const poke = (x: number, y: number): void => { const q = WHERE[see]!; const m = MASTERS[see]; const c = m?.c ?? '#fff0b0'; const f = m?.hz ?? 349; touch = 0.001; [1, 1.25, 1.5, 2].forEach((r, i) => tone(f * r, f * r, 0.5, 0.05, i % 2 ? 'triangle' : 'sine', i * 0.11)); fx.burst([x, y, Z + 0.12], { n: 16, up: 0.5, out: 0.5, fall: 0.5, cols: [c, '#ffffff', '#ffe08a'], size: 0.03, secs: 1.1 });
    if (store.once(`fr-see:${see}`)) { sfx.sparkle(); const n = seen(); hud.count(WHERE.map((_, i) => (store.get().done.includes(`fr-see:${i}`) ? 1 : 0))); if (n === WHERE.length) k.later(1.3, () => { store.earn(15, 1); sfx.star(); fx.burst([q.x, q.y + 0.2, Z + 0.3], { n: 40, up: 1.4, out: 1.2, secs: 1.8 }); }); } };
  const visit = (i: number): void => {
    if (w.busy) return; mode = 'see'; w.busy = true; k.begin('see'); sfx.pop(); look(i); const step = (d: number) => (): void => { sfx.tap(); look((see + d + WHERE.length) % WHERE.length); };
    const hit = (q: Parameters<typeof w.aim>[0]): boolean => { const r = w.aim(q).ray; const s = (Z + 0.04 - r.origin.z) / r.direction.z; poke(r.origin.x + r.direction.x * s, r.origin.y + r.direction.y * s); return true; };
    let far = 0; w.grab = { down: () => { far = 0; return true; }, drag: (_q, dx) => { far += dx; }, up: () => { if (Math.abs(far) > 60) step(far > 0 ? -1 : 1)(); }, tap: hit };
    hud.show([{ pic: 'star', label: 'Wake it', big: true, tap: () => { const q = WHERE[see]!; poke(q.x, q.y); } }, { pic: 'next', label: 'Next', tap: step(1) }, { pic: 's-mx-brush', label: 'Paint it', gone: () => see > 7, tap: () => { const n = see; close(); pick = n; choose(); } }], { pic: 'fe-off', label: 'Done', tap: () => { sfx.pop(); close(); w.me.act('laugh', 1); } }); hud.count(WHERE.map((_, j) => (store.get().done.includes(`fr-see:${j}`) ? 1 : 0)));
  };
  const close = (): void => { pane.visible = pano.visible = false; for (const f of flat) f.visible = true; stop(); };
  ['see:0', 'see:1', 'see:2', 'see:3', 'see:4', 'see:5', 'see:6', 'see:7', 'see:8'].forEach((act, i) => p.on(act, () => visit(i)));

  // ---------- the easel: copy a master, or color one in, and take it home ----------
  const page = k.canvas(480, 600); const leaf = k.keep(k.sheet(page, 0.8, 1)); leaf.position.set(AT.x, AT.y, AT.z + 0.004); let pick = 3; let lines = true; const sheet = (): void => { page.x.fillStyle = '#fffdf6'; page.x.fillRect(0, 0, 480, 600); show(page.x, pick, { line: lines }); page.redraw(); }; sheet();
  const paint = paintAt(w, p, k, AT, { crowd: () => crowd });
  const choose = (): void => {
    mode = 'choose'; w.busy = true; k.begin('choose'); sfx.pop(); leaf.visible = true; sheet(); w.me.put([AT.x - 0.86, AT.z + 0.27], 52); w.focus = { at: new THREE.Vector3(AT.x - (tall() ? 0.03 : 0.2), AT.y - (tall() ? 0.12 : 0.14), AT.z), tall: tall() ? 1.75 : 1.5, wide: 1.1, pitch: 2, ease: 5, clear: 0.5 };
    const turn = (d: number) => (): void => { pick = (pick + d + 8) % 8; sfx.brush(); sheet(); }; let far = 0; w.grab = { down: () => { far = 0; return true; }, drag: (_q, dx) => { far += dx; }, up: () => { if (Math.abs(far) > 50) turn(far > 0 ? -1 : 1)(); }, tap: () => { turn(1)(); return true; } };
    const kind = (l: boolean) => (): void => { lines = l; sfx.tap(); sheet(); };
    hud.show([{ pic: 'next', label: 'Next', tap: turn(1) }, { pic: 's-mx-brush', label: 'Paint', big: true, tap: () => { stop(); leaf.visible = false; paint(lines ? { lines: page.c } : { under: page.c }); } }, { pic: 'fl-lines', label: 'Color in', gone: () => lines, tap: kind(true) }, { pic: 'fl-full', label: 'Repaint', gone: () => !lines, tap: kind(false) }], { pic: 'fe-off', label: 'Done', tap: () => { sfx.pop(); stop(); } });
  };
  p.on('paint', () => { if (!w.busy) choose(); });

  // ---------- the big empty frame: she is the painting ----------
  const back = k.canvas(480, 600); const drop = k.keep(k.sheet(back, BOX.w, BOX.h)); drop.position.set(BOX.x, BOX.y, Z + 0.04); let scene = 0; let pose = 0; const set = (): void => { const n = SCENES[scene]!; show(back.x, n, { bg: true, t: clock }); back.redraw(); }; set(); let shot = false;
  const strike = (): void => { w.me.doll.pose = POSES[pose]!; };
  p.on('pose', () => { if (w.busy) return; w.busy = true; void w.blink(() => {
    mode = 'pose'; shot = false; k.begin('pose'); w.me.put([BOX.x, Z + 0.4], 0); w.me.sit([BOX.x, 0.41, Z + 0.36], 0, POSES[pose]!); w.me.doll.seated = false; w.focus = { at: new THREE.Vector3(BOX.x, tall() ? 1.32 : 1.4, Z + 0.4), tall: tall() ? 3.4 : 2.9, wide: 2.25, pitch: 1, ease: 8, clear: 0.8 }; w.grab = { down: () => true, drag: () => {}, up: () => {}, tap: () => { pose = (pose + 1) % POSES.length; strike(); sfx.pop(); return true; } };
    hud.show([{ pic: 'fl-scene', label: 'Scene', tap: () => { scene = (scene + 1) % SCENES.length; set(); sfx.whoosh(); fx.burst([BOX.x, 1.6, Z + 0.3], { n: 22, up: 1, out: 1.2, cols: [MASTERS[SCENES[scene]!]!.c, '#ffffff'], size: 0.05, secs: 1 }); } }, { pic: 'camera', label: 'Photo', big: true, tap: () => { if (shot) return; shot = true; const url = snap(w, { at: [BOX.x, BOX.y - 0.02, Z + 0.4], tall: 2.56, pitch: 0, clear: 0.8 }); sfx.camera(); k.later(0.5, () => { out(() => { w.sheet('fr-river', { urls: [url] }); if (store.once('fr-pose')) store.earn(8, 1); }); }); } }, { pic: 'fe-dance', label: 'Pose', tap: () => { pose = (pose + 1) % POSES.length; strike(); sfx.pop(); } }], { pic: 'fe-off', label: 'Done', tap: () => { sfx.pop(); out(); } });
  }); });
  const out = (then?: () => void): void => { void w.blink(() => { stop(); w.me.stand(); w.me.put([BOX.x - 0.4, -1.0], 0); then?.(); }); };
  p.each((dt) => { clock += dt; if (mode === 'see') { if (touch > 0) { touch += dt / 1.7; if (touch >= 1) touch = 0; } if ((wait -= dt) <= 0) { wait = see < 8 ? 0.08 : 0.13; draw(); } } if (mode === 'pose' && (wait -= dt) <= 0) { wait = 0.1; set(); } if (mode) { w.busy = true; hud.tick(); } });

  // ---------- two statues ----------
  const wings = p.built.props.get('wings'); const dancer = p.built.props.get('dancer'); let flap = 0; let spin = 0;
  p.on('wings', () => { flap = 1; sfx.whoosh(); w.me.act('cheer', 2); [392, 494, 587, 784].forEach((f, i) => tone(f, f, 0.6, 0.05, 'sine', i * 0.12)); fx.burst([3.95, 2.1, Z + 0.7], { n: 34, up: 1.5, out: 1.6, fall: 0.5, cols: ['#ffffff', '#fbf4ea', '#ffe9b0'], size: 0.09, secs: 2.2 }); w.say(w.me, ['star', 'heart']); });
  let steps = 0; p.on('dancer', () => { spin = 9; w.me.act('dance', 2.6); [523, 659, 587, 698, 659, 784].forEach((f, i) => { tone(f, f, 0.4, 0.05, 'sine', i * 0.2); tone(f * 2, f * 2, 0.2, 0.015, 'triangle', i * 0.2); }); if (++steps === 3) fx.secret('fr-dancer', [-4.15, 2, 0.35]); });
  p.each((dt) => { flap = Math.max(0, flap - dt * 0.6); if (wings) { const s = 1 + Math.sin(flap * 18) * flap * 0.07; wings.scale.set(s, 1 + flap * 0.03, s); } spin *= Math.exp(-dt * 0.9); if (dancer) dancer.rotation.y += spin * dt; });

  // ---------- people: one who looks at everything, and one who minds the rooms ----------
  const { season } = store.get(); const a = frenchFolk(season);
  k.join(a.look, a.outfit, [-0.4, -1.5], 180, (q) => { crowd.push(q); let n = 5; p.each((dt) => { if (q.walking || (n -= dt) > 0) return; n = 6 + Math.random() * 6; if (Math.random() < 0.4) { w.say(q, [['f-canvas', 'heart'], ['star'], ['heart']][Math.floor(Math.random() * 3)]!, 1.8); return; } q.go(p.grid, [-2.6 + Math.floor(Math.random() * 4) * 1.02, -1.5], () => { q.ry = Math.PI; }); }); });
  k.join(someGuy(season).look, kit(['oxford-shirt:0', 'big-blazer:4', 'pleated-trousers:0', 'brogues:2']), [-3.1, 1.5], 40, (q) => { crowd.push(q); q.act('wave', 1.6); w.say(q, ['Bonjour!'], 2); });
  if (import.meta.env.DEV) Object.assign(window as unknown as Record<string, unknown>, { gl: { visit, choose, look, poke, sheet, crowd } });
};
export default code;
