import * as THREE from 'three';
import { sfx, tone } from '../audio/sfx';
import { Milk, MILKS, praise, type Fold, type Tool } from '../game/latte';
import type { Part } from '../game/types';
import { store } from '../store';
import { paint, toyMaterial, world as light } from '../view/material';
import { backroom, Panel } from '../world/backroom';
import type { Person } from '../world/person';
import type { PlaceCode } from '../world/world';

/** What the latte panel sees and can do. */
export interface LatteState { milk: number; fold: Fold; tool: Tool; cup: number; phase: 'draw' | 'look' | 'done'; word: string; coins: number; any: boolean }
export interface LatteCtl { get(): LatteState; sub(f: () => void): () => void; set(n: Partial<LatteState>): void; clear(): void; done(): void; again(): void; stop(): void }
export const CUPS = ['#fff4ea', '#ff9db0', '#7fcfc2', '#ffd37a', '#6f5a8c'];
/** Her last cup stays on the bar while the game is open. */
let shown: { px: Uint8Array; cup: number } | null = null;
const AT: [number, number, number] = [1.35, 0.97, -2.3]; const R = 0.17; const TOP = 0.13;
const cupParts = (c: string): Part[] => [{ s: 'lathe', d: [40], c, pts: [[0.001, 0.012], [0.08, 0.012], [0.09, 0.02], [0.15, 0.07], [0.182, 0.145], [0.176, 0.15], [0.17, 0.143], [0.15, 0.1], [0.001, 0.09]] }, { s: 'torus', d: [0.05, 0.015], p: [0.2, 0.085, 0], c, n: 14 }, { s: 'lathe', d: [40], c, pts: [[0.001, 0], [0.12, 0], [0.25, 0.022], [0.255, 0.032], [0.001, 0.012]] }];
const PITCHER: Part[] = [{ s: 'lathe', d: [18], c: '#d8d2dc', pts: [[0.001, 0], [0.055, 0], [0.062, 0.02], [0.045, 0.1], [0.056, 0.135], [0.05, 0.135], [0.04, 0.1], [0.001, 0.02]] }, { s: 'cone', d: [0.022, 0.05], p: [-0.055, 0.105, 0], c: '#d8d2dc', n: 6, e: [0, 0, 60] }, { s: 'torus', d: [0.035, 0.009], p: [0.07, 0.07, 0], c: '#b8b0c0', n: 12 }];
const STICK: Part[] = [{ s: 'cyl', d: [0.004, 0.22, 0.007], c: '#c98a57', n: 6 }, { s: 'ball', d: [0.013, 0.013, 0.013], p: [0, 0.22, 0], c: '#ff8fa8', n: 8 }];
const marsh = (c: string): Part[] => [{ s: 'cyl', d: [0.007, 0.42], p: [0, -0.05, 0.02], c: '#9a5f3f', n: 5, e: [62, 0, 0] }, { s: 'cyl', d: [0.04, 0.07], p: [0, 0.12, 0.36], c, n: 12, r: 0.014, e: [62, 0, 0] }];
const mugOf = (c: string, top: string): Part[] => [{ s: 'cyl', d: [0.05, 0.1, 0.056], c, n: 14 }, { s: 'torus', d: [0.03, 0.009], p: [0.068, 0.05, 0], c, n: 10 }, { s: 'ball', d: [0.045, 0.028, 0.045], p: [0, 0.095, 0], c: top, n: 10 }];
const APRON: Part[] = [{ s: 'box', d: [0.25, 0.36, 0.02], p: [0, 0.48, 0.125], c: '#2fa79a', r: 0.02, e: [-6, 0, 0] }, { s: 'flat', shape: 'heart', d: [0.09, 0.085, 0.02], p: [0, 0.68, 0.142], c: '#fff4ea', e: [-6, 0, 0] }];
/** The pads of the open mic, low to high. */
const PADS = [392, 440, 523.25, 587.33, 659.25, 783.99, 880, 1046.5]; const PADC = ['#ff6f91', '#ff9a6b', '#ffd05e', '#b6d95f', '#6fd3b0', '#6fc1ee', '#9a95f0', '#d58be8'];

const code: PlaceCode = (w, p) => {
  const { fx, join, make, drop, keep, later, play, guest, light: noShadow, extra } = backroom(w, p); const prop = (id: string): THREE.Object3D | undefined => p.built.props.get(id);

  // ---------- latte art ----------
  const milk = new Milk(); const px = new Uint8Array(milk.n * milk.n * 4); const tex = new THREE.DataTexture(px, milk.n, milk.n); tex.magFilter = tex.minFilter = THREE.LinearFilter; const mat = toyMaterial({ map: tex }); extra.push(tex, mat);
  // The picture is drawn with y going down, towards her.
  const disc = (): THREE.Mesh => { const g = paint(new THREE.CircleGeometry(R, 44), '#ffffff'); const uv = g.getAttribute('uv') as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setY(i, 1 - uv.getY(i)); return new THREE.Mesh(g.rotateX(-Math.PI / 2), mat); };
  const spot = keep(new THREE.Group()); spot.position.set(...AT); let cup: THREE.Group | null = null; const top = keep(disc(), spot); top.position.y = TOP; const show = (i: number): void => { drop(cup); cup = make(cupParts(CUPS[i]!), spot); };
  const redraw = (): void => { milk.paint(px); tex.needsUpdate = true; }; if (shown) { px.set(shown.px); tex.needsUpdate = true; } else { milk.stroke('pour', [0, -0.35], [0, 0.4], 2, MILKS[0].c); milk.stroke('pour', [0.28, -0.3], [0.1, 0.2], 2, MILKS[0].c); milk.stroke('swirl', [0, -0.8], [0, 0.8], 1, ''); redraw(); } show(shown?.cup ?? 0);
  const jug = make(PITCHER, spot); const stick = make(STICK, spot); jug.visible = stick.visible = false; jug.rotation.z = 0.7; const stream = keep(new THREE.Mesh(paint(new THREE.CylinderGeometry(0.007, 0.01, 1, 8).translate(0, 0.5, 0), '#ffffff'), new THREE.MeshBasicMaterial()), spot); extra.push(stream.material as THREE.Material); stream.visible = false;
  const ui = new Panel<LatteState>({ milk: 0, fold: 2, tool: 'pour', cup: shown?.cup ?? 0, phase: 'draw', word: '', coins: 0, any: false }); let on = false; let last: [number, number] | null = null; let sound = 0; let held: THREE.Group | null = null; let heldT = 0;
  const near = (): void => { w.focus = { at: new THREE.Vector3(AT[0], AT[1] + 0.1, AT[2]), tall: 0.62, wide: 0.52, pitch: 63, clear: 0.42 }; };
  const letGo = (): void => { if (held) { w.me.doll.give(null); drop(held); held = null; } }; p.leave(letGo); p.each((dt) => { if (held && (heldT -= dt) <= 0) letGo(); });
  const place = (q: Parameters<typeof w.floor>[0]): [number, number] | null => { const f = w.floor(q, AT[1] + TOP); return f ? [(f.x - AT[0]) / R, (f.z - AT[2]) / R] : null; };
  const tool = (at: [number, number] | null): void => { const { tool: k, phase } = ui.s; const v = !!at && phase === 'draw'; jug.visible = stream.visible = v && k === 'pour'; stick.visible = v && k === 'swirl'; if (!at) return; const [x, z] = [at[0] * R, at[1] * R]; jug.position.set(x + 0.115, TOP + 0.075, z); stream.position.set(x, TOP, z); stream.scale.y = 0.11; stick.position.set(x, TOP - 0.01, z); stick.rotation.set(0.35, 0, -0.35); (stream.material as THREE.MeshBasicMaterial).color.set(MILKS[ui.s.milk]!.c); };
  const go = (to: [number, number], from: [number, number]): void => { const { tool: k, fold, milk: m } = ui.s; milk.stroke(k, from, to, fold, MILKS[m]!.c); redraw(); if (!ui.s.any) ui.set({ any: true }); if (performance.now() - sound > 420) { sound = performance.now(); if (k === 'pour') sfx.water(); else sfx.brush(); } };
  const ctl: LatteCtl = {
    get: ui.get, sub: ui.sub, set: (n) => { ui.set(n); sfx.tap(); if (n.cup !== undefined) { show(n.cup); fx.jump(spot, 0.08); } }, clear: () => { milk.clear(); redraw(); sfx.undo(); ui.set({ any: false }); },
    done: () => {
      if (ui.s.phase !== 'draw') return; const r = praise(milk); tool(null); ui.set({ phase: 'look', word: r.word, coins: r.coins }); shown = { px: px.slice(), cup: ui.s.cup }; sfx.ding(); w.focus = { at: new THREE.Vector3(1.6, 1.3, -2.1), tall: 2.5, wide: 2.1, pitch: 12, ease: 3 }; w.me.put([1.35, -1.62], 0);
      letGo(); held = new THREE.Group(); const c = make(cupParts(CUPS[ui.s.cup]!), held); c.position.y = -0.06; const d = keep(disc(), held); d.position.y = TOP - 0.06; held.scale.setScalar(0.72); held.rotation.x = 0.35; heldT = 60; w.me.doll.give(held); spot.visible = false; w.me.act('hold', 5);
      later(0.7, () => { if (barista) { barista.act('cheer', 2.6); w.say(barista, r.pics, 3.2); } fx.burst([1.35, 1.5, -1.5], { n: 30, up: 3, out: 1.1, fall: 3.2, secs: 1.6, size: 0.07 }); sfx.applause(); store.earn(r.coins, store.once('latte') ? 1 : 0); });
      later(1.7, () => { sfx.coin(); if (on) ui.set({ phase: 'done' }); });
    },
    again: () => { letGo(); spot.visible = true; milk.clear(); redraw(); ui.set({ phase: 'draw', any: false }); near(); w.me.put([1.35, -1.68], 180); }, stop: () => { if (!on) return; on = false; spot.visible = true; tool(null); w.grab = null; w.focus = null; w.hidePins(false); if (ui.s.phase === 'draw') { if (shown) { px.set(shown.px); tex.needsUpdate = true; show(shown.cup); } } else { w.me.act('hold', 2.4); w.say(w.me, ['s-latteheart', 'yum']); } },
  };
  p.on('latte', () => {
    on = true; letGo(); milk.clear(); redraw(); ui.set({ phase: 'draw', any: false }); near(); w.hidePins(true); w.sheet('latte', ctl);
    w.grab = { down: (q) => { if (ui.s.phase !== 'draw') return true; last = place(q); if (last) { tool(last); if (ui.s.tool === 'pour') go(last, last); } return true; }, drag: (q) => { if (ui.s.phase !== 'draw') return; const at = place(q); if (!at) return; tool(at); if (last && Math.hypot(at[0] - last[0], at[1] - last[1]) < 0.02) return; go(at, last ?? at); last = at; }, up: () => { last = null; tool(null); }, tap: () => true };
  });

  // ---------- people ----------
  let barista: Person | null = null; let friend: Person | null = null;
  void join({ skin: 5, hair: 3, hairCol: 4, fringe: 2, eyeCol: 4, freckles: 1, blush: 1 }, { top: { id: 'stripe-tee', col: 1 }, bottom: { id: 'wide-trousers', col: 0 }, shoes: { id: 'sneakers', col: 0 }, jewelry: { id: 'hoop-earrings', col: 0 } }, [2.0, -3.1], 0, (q) => { barista = q; make(APRON, q.doll.group); noShadow(q); if (Math.random() < 0.8) later(1, () => { q.act('wave', 1.6); w.say(q, ['s-latteheart', 'heart']); }); });
  const g = guest(true); void join(g.look, g.outfit, [-4.1, 0.54], 90, (q) => { friend = q; q.sit([-4.62, 0.45, 0.54], 80); noShadow(q); p.untap('s2'); });
  let chat = 8; p.each((dt) => { if (on || singing || (chat -= dt) > 0) return; chat = 9 + Math.random() * 9; const q = Math.random() < 0.5 ? barista : friend; if (!q) return; w.say(q, q === barista ? [['coffee', 'heart'], ['s-latteheart'], ['s-mic', 's-wow']][Math.floor(Math.random() * 3)]! : [['s-marsh', 'heart'], [store.get().time === 'night' ? 'moon' : 'sun', 'heart'], ['laugh']][Math.floor(Math.random() * 3)]!); if (q === barista) q.act('work', 2.4); });

  // ---------- open mic ----------
  let singing = false; const stage = (x: number, z: number): number => (Math.hypot(x - 3.55, z - 0.95) < 1.02 ? 0.165 : 0); p.ground(stage); const pads: THREE.Group[] = []; const padAt = PADS.map((_, i) => { const a = Math.PI * (0.94 - i / 7 * 0.88); return new THREE.Vector3(3.55 + Math.cos(a) * 1.08, 1.28 + Math.sin(a) * 0.98, 1.25); }); const v = new THREE.Vector3(); let hit = -1; let sung = 0;
  const note = (i: number): void => { if (i === hit) return; hit = i; if (i < 0) return; sung++; const f = PADS[i]!; tone(f, f * 1.004, 0.55, 0.13, 'triangle'); tone(f / 2, f / 2, 0.4, 0.05); fx.jump(pads[i], 0.3); fx.burst(padAt[i]!, { n: 7, up: 1.6, out: 0.7, fall: 1.5, secs: 0.9, size: 0.06, cols: [PADC[i]!, '#ffffff'] }); if (sung % 6 === 1) { w.me.act(sung % 12 === 1 ? 'dance' : 'cheer', 3); friend?.sitting || friend?.act('dance', 3); } };
  const touch = (q: { x: number; y: number }): void => { const c = w.stage.canvas; let best = -1; let far = Math.max(34, c.clientHeight * 0.075); padAt.forEach((a, i) => { v.copy(a).project(w.cam); const d = Math.hypot((v.x + 1) / 2 * c.clientWidth - q.x, (1 - v.y) / 2 * c.clientHeight - q.y); if (d < far) { far = d; best = i; } }); note(best); };
  const endSong = (): void => { if (!singing) return; singing = false; hit = -1; for (const o of pads) drop(o); pads.length = 0; w.grab = null; w.focus = null; w.hidePins(false); w.busy = false; w.me.act('cheer', 2.2); sfx.applause(); fx.burst([3.55, 1.9, 1.1], { n: 40, up: 3.4, out: 1.6, fall: 3, secs: 1.9, size: 0.08 }); if (barista) { barista.act('cheer', 2.4); w.say(barista, ['s-wow', 'heart']); } if (friend) w.say(friend, ['s-mic', 'heart']); store.earn(5, store.once('open-mic') ? 1 : 0); later(0.7, () => sfx.coin()); };
  p.on('sing', () => {
    if (singing) return; letGo(); fx.drop(); singing = true; sung = 0; w.busy = true; w.hidePins(true); w.me.put([3.55, 0.82], 0); w.me.act('hold', 2); sfx.pop(); w.focus = { at: new THREE.Vector3(3.55, 1.32, 1.1), tall: 3.0, wide: 2.75, pitch: 6 };
    PADC.forEach((c, i) => { const o = make([{ s: 'ball', d: [0.125, 0.125, 0.125], p: [0, -0.125, 0], c, n: 16, g: 'glow' }, { s: 'flat', shape: 'star', d: [0.12, 0.12, 0.02], p: [0, 0, 0.12], c: '#ffffff', g: 'glow' }], p.built.root, padAt[i]!.toArray() as [number, number, number]); o.scale.setScalar(0.01); pads.push(o); later(0.25 + i * 0.09, () => play(0.3, (k) => o.scale.setScalar(Math.max(0.01, k * (1 + Math.sin(k * 3.1) * 0.3))), () => { o.scale.setScalar(1); })); later(0.3 + i * 0.09, () => { if (singing) tone(PADS[i]!, PADS[i]!, 0.3, 0.06, 'triangle'); }); });
    w.grab = { down: (q) => { hit = -1; touch(q); return true; }, drag: (q) => touch(q), up: () => { hit = -1; }, tap: () => true };
    // A soft beat to sing along to.
    const BASS = [131, 165, 175, 196]; for (let i = 0; i < 44; i++) later(1 + i * 0.4, () => { if (!singing) return; if (i % 4 === 0) tone(BASS[(i / 4) % 4]!, BASS[(i / 4) % 4]!, 0.7, 0.09); else sfx.tap(); fx.jump(prop('speaker'), 0.05); }); later(18.8, endSong);
  });

  // ---------- small things ----------
  p.on('fire', () => { if (toast) return; const on1 = marshOn('#fff8ee'); toast = true; w.me.faceAngle(-120); let o = on1; later(1.6, () => { o = marshOn('#f0c48a'); sfx.steam(); fx.burst([-2.9, 0.8, 0.25], { n: 10, up: 1.6, out: 0.3, fall: -0.4, secs: 1, size: 0.05, cols: ['#ffb35e', '#ffd98a'] }); }); later(3, () => { o = marshOn('#c98a4a'); sfx.munch(); w.say(w.me, ['s-marsh', 'yum']); }); later(5, () => { w.me.doll.give(null); drop(o); drop(stickHeld); stickHeld = null; toast = false; }); });
  let toast = false; let stickHeld: THREE.Group | null = null; const marshOn = (c: string): THREE.Group => { letGo(); fx.drop(); w.me.doll.give(null); drop(stickHeld); const o = make(marsh(c)); o.removeFromParent(); stickHeld = o; w.me.doll.give(o); w.me.act('hold', 2.4); return o; }; p.leave(() => { if (stickHeld) w.me.doll.give(null); });
  let mug = 0; p.on('machine', () => { letGo(); const i = mug++ % 3; sfx.coffee(); fx.jump(prop('bar'), 0.02); fx.burst([2.43, 1.6, -2.4], { n: 9, up: 0.9, out: 0.2, fall: -0.2, secs: 1.4, size: 0.13, cols: ['#ffffff'] }); later(0.7, () => { sfx.ding(); fx.hold({ parts: mugOf(['#ff9db0', '#7fcfc2', '#ffd37a'][i]!, ['#fff6e8', '#a9cf7c', '#ffd9e6'][i]!) }, 12); }); });
  p.on('scope', () => { w.me.act('hold', 1.2); fx.jump(prop('scope'), 0.06); sfx.pick(); w.sheet('scope'); });
  p.on('herbs', () => { fx.jump(prop('herbs'), 0.12); sfx.shuffle(); fx.burst([0.05, 0.6, -3.4], { n: 16, up: 1.7, out: 0.6, cols: ['#7cc48c', '#a8dcae', '#c8a8f0'], size: 0.06 }); later(0.3, () => fx.hold({ parts: [{ s: 'cyl', d: [0.006, 0.16], c: '#4f9f6c', n: 5 }, ...[0, 1, 2, 3, 4].map((i): Part => ({ s: 'ball', d: [0.034, 0.014, 0.024], p: [i % 2 ? 0.03 : -0.03, 0.05 + i * 0.026, 0], c: i % 2 ? '#7cc48c' : '#5fae7c', n: 7 }))] }, 6, false)); });
  const bulbs = [0, 1, 2].map((i) => prop(`bulbs${i}`)); let lit = 0; const lamp = (): void => bulbs.forEach((o, i) => { if (o) o.visible = i === lit; }); lamp(); p.on('lights', () => { lit = (lit + 1) % 3; lamp(); sfx.sparkle(); for (const x of [-3, 0.3, 3]) fx.burst([x, 2.9, -2.6], { n: 7, up: 0.6, out: 0.8, fall: 2, size: 0.05 }); if (store.get().time === 'day') w.say(w.me, ['moon', 's-wow'], 2); });
  const birds = [0, 1].map((i) => prop(`bird${i}`)); let away = false; p.on('birds', () => { if (away) return; away = true; sfx.whoosh(); birds.forEach((o, i) => { if (!o) return; const at = o.position.clone(); const s = i ? 1 : -1; play(2.2, (k) => { o.position.set(at.x + s * k * 7, at.y + k * 3.4 + Math.abs(Math.sin(k * 26)) * 0.15, at.z - k * 3); o.rotation.z = Math.sin(k * 40) * 0.3; }, () => later(3 + i, () => play(1.8, (k) => { const q = 1 - k; o.position.set(at.x + s * q * q * 6, at.y + q * 3, at.z - q * 2); o.rotation.z = Math.sin(q * 34) * 0.3 * q; }, () => { o.position.copy(at); o.rotation.z = 0; if (i) { away = false; sfx.pop(); } }))); }); });
  // Tap the big cup three times and it boils over with stars.
  let taps = 0; p.on('sign', (t) => { const k = ++taps % 3; fx.jump(prop('sign'), k ? 0.07 : 0.14); sfx.bubbles(); fx.burst([-3.1, 1.65, -3.2], { n: k ? 14 : 60, up: k ? 1.8 : 4.4, out: k ? 0.6 : 1.7, fall: k ? 1 : 4.6, secs: k ? 1.3 : 2, size: k ? 0.14 : 0.1, cols: k ? ['#ffffff', '#ffe3ee'] : ['#8a5240', '#fff4ea', '#ffd37a', '#ff8fa8'] }); if (!k) { sfx.splash(); fx.secret('cafeup-cup', fx.mid(t)); } });
  // Steam from the big cup, sparks from the fire, and flames that flicker.
  let puff = 0; const fire = prop('fire'); p.each((dt, t) => { if (fire) fire.scale.y = 1 + Math.sin(t * 9) * 0.015; if ((puff -= dt) > 0) return; puff = 0.5; if (light.uNight.value > 0.3 || Math.random() < 0.3) fx.burst([-2.9, 0.75, 0.25], { n: 1, up: 1.5, out: 0.25, fall: -0.1, secs: 1.5, size: 0.035, cols: ['#ffb35e'] }); });
};
export default code;
