import * as THREE from 'three';
import { sfx, tone } from '../audio/sfx';
import { after, bitParts, cookieAt, cookieParts, crust, freeSlot, ICINGS, lump, PIZZA, praise, SLOTS, sliceParts, worked, type Bake, type Bit, type Cookie, type CutId, type Phase, type TopId } from '../game/dough';
import type { Part } from '../game/types';
import { store } from '../store';
import { paint, toy, toyMaterial } from '../view/material';
import { backroom, Panel } from '../world/backroom';
import type { Person } from '../world/person';
import { takeaway } from '../world/stairs';
import type { PlaceCode } from '../world/world';

/** What the baking panel sees and can do. `k` is how far the step by hand has got, 0-1. */
export interface BakeState { bake: Bake; phase: Phase; k: number; top: TopId; cut: CutId; ice: number; n: number; word: string; coins: number }
export interface BakeCtl { get(): BakeState; sub(f: () => void): () => void; pick(b: Bake): void; set(n: Partial<BakeState>): void; next(): void; undo(): void; again(): void; take(): void; stop(): void }
const AT = new THREE.Vector3(0.35, 0.894, 0.45); const OVEN = new THREE.Vector3(-2.75, 1.09, -1.62);
const PIN: Part[] = [{ s: 'cyl', d: [0.042, 0.34], p: [0, -0.17, 0], c: '#e0a566', n: 14, r: 0.01 }, { s: 'cap', d: [0.018, 0.5], p: [0, -0.25, 0], c: '#b5623a' }];
const LADLE: Part[] = [{ s: 'ball', d: [0.05, 0.022, 0.05], p: [0, 0, 0], c: '#c98a57', n: 12 }, { s: 'ball', d: [0.04, 0.012, 0.04], p: [0, 0.014, 0], c: '#d9503c', n: 10 }, { s: 'cap', d: [0.01, 0.3], p: [0.09, 0.02, -0.09], c: '#c98a57', e: [-50, 0, -45] }];
const PEEL: Part[] = [{ s: 'cyl', d: [0.31, 0.014], p: [0, -0.018, 0], c: '#e9c08c', n: 26 }, { s: 'box', d: [0.07, 0.014, 0.9], p: [0, -0.018, 0.7], c: '#d3a266', r: 0.005 }];
const TRAY: Part[] = [{ s: 'box', d: [0.52, 0.008, 0.5], p: [0, 0.001, 0], c: '#b9b0b8', r: 0.004 }, { s: 'box', d: [0.48, 0.003, 0.46], p: [0, 0.008, 0], c: '#fff4e2', r: 0 }];
const APRON: Part[] = [{ s: 'box', d: [0.25, 0.36, 0.02], p: [0, 0.48, 0.13], c: '#7fae96', r: 0.02, e: [-6, 0, 0] }, { s: 'box', d: [0.13, 0.09, 0.02], p: [0, 0.58, 0.148], c: '#fff4e2', r: 0.015, e: [-6, 0, 0] }];

const code: PlaceCode = (w, p) => {
  const { fx, join, make, drop, keep, later, play, guest, light, extra } = backroom(w, p); const prop = (id: string): THREE.Object3D | undefined => p.built.props.get(id);
  const ui = new Panel<BakeState>({ bake: 'pizza', phase: 'pick', k: 0, top: 'cheese', cut: 'heart', ice: 1, n: 0, word: '', coins: 0 }); let on = false;

  // ---------- what lies on the table ----------
  const food = keep(new THREE.Group()); food.position.copy(AT); const lumpGeo = new THREE.SphereGeometry(1, 30, 16, 0, Math.PI * 2, 0, Math.PI * 0.62).translate(0, 0.36, 0).scale(1, 1 / 1.36, 1); const round = Float32Array.from(lumpGeo.getAttribute('position').array); const ball = keep(new THREE.Mesh(paint(lumpGeo, crust(0)), toy), food); ball.visible = false;
  /** Dough of this size: the points move, not the object, so the light falls on it as it should. */
  const mould = (x: number, y: number, z: number): void => { const a = lumpGeo.getAttribute('position') as THREE.BufferAttribute; for (let i = 0; i < a.count; i++) a.setXYZ(i, round[i * 3]! * x, round[i * 3 + 1]! * y, round[i * 3 + 2]! * z); a.needsUpdate = true; lumpGeo.computeVertexNormals(); };
  // The pizza's face is painted: dough, sauce, melting cheese, brown spots.
  const cv = document.createElement('canvas'); cv.width = cv.height = 320; const x2 = cv.getContext('2d')!; const tex = new THREE.CanvasTexture(cv); const faceMat = toyMaterial({ map: tex }); extra.push(tex, faceMat); const face = keep(new THREE.Mesh(paint(new THREE.CircleGeometry(PIZZA, 48), '#ffffff').rotateX(-Math.PI / 2), faceMat), food); face.position.y = 0.0195; face.visible = false; let rim: THREE.Group | null = null; let base: THREE.Group | null = null;
  const px = (v: number): number => 160 + v / PIZZA * 160; const sauce: [number, number, number][] = []; const shreds: [number, number, number][] = []; let bits: Bit[] = []; let cookies: Cookie[] = []; let done = 0;
  const redraw = (): void => {
    x2.globalAlpha = 1; x2.fillStyle = crust(done * 0.7); x2.fillRect(0, 0, 320, 320); x2.fillStyle = done > 0.5 ? '#c94330' : '#d9503c'; for (const [x, z, r] of sauce) { x2.beginPath(); x2.arc(px(x), px(z), r, 0, 7); x2.fill(); } x2.globalAlpha = 0.25; x2.fillStyle = '#ff8a6a'; for (const [x, z, r] of sauce) { x2.beginPath(); x2.arc(px(x) - r * 0.2, px(z) - r * 0.3, r * 0.45, 0, 7); x2.fill(); } x2.globalAlpha = 1;
    // Shreds first, a golden sheet once it is hot.
    x2.lineCap = 'round'; if (done > 0) for (const pass of [0, 1]) { x2.fillStyle = pass ? '#ffe08a' : '#f3b850'; for (const [x, z] of shreds) { x2.beginPath(); x2.arc(px(x), px(z), (pass ? 8 : 12) * done + 1, 0, 7); x2.fill(); } } if (done < 0.7) { x2.lineWidth = 4.5; for (const [x, z, a] of shreds) { x2.strokeStyle = a % 2 > 1 ? '#fff3c4' : '#ffdf7e'; x2.beginPath(); x2.moveTo(px(x) - Math.cos(a) * 9, px(z) - Math.sin(a) * 9); x2.lineTo(px(x) + Math.cos(a) * 9, px(z) + Math.sin(a) * 9); x2.stroke(); } }
    if (done > 0.6) { x2.globalAlpha = (done - 0.6) * 1.1; x2.fillStyle = '#b8692c'; for (let i = 0; i < 26; i++) { const a = i * 2.4; const r = 30 + (i * 37) % 105; x2.beginPath(); x2.ellipse(160 + Math.cos(a) * r, 160 + Math.sin(a) * r, 3 + i % 4, 2 + i % 3, a, 0, 7); x2.fill(); } x2.globalAlpha = 1; }
    if (ui.s.phase === 'share' || ui.s.phase === 'done') { x2.strokeStyle = '#8a4a24'; x2.lineWidth = 3; for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4 + 0.39; x2.beginPath(); x2.moveTo(160 + Math.cos(a) * 160, 160 + Math.sin(a) * 160); x2.lineTo(160 - Math.cos(a) * 160, 160 - Math.sin(a) * 160); x2.stroke(); } } tex.needsUpdate = true;
  };
  const crusts = (): void => { drop(rim); drop(base); const c = crust(done); rim = make([{ s: 'torus', d: [PIZZA + 0.006, 0.021], p: [0, 0.02, 0], c, n: 40, e: [90, 0, 0] }], food); base = make([{ s: 'cyl', d: [PIZZA, 0.016], p: [0, 0.001, 0], c, n: 40 }], food); const k = 1 + done * 0.35; rim.scale.y = k; };
  let tops: THREE.Group | null = null; let newest: THREE.Group | null = null; const showBits = (pop: boolean): void => { drop(tops); drop(newest); tops = newest = null; const l = pop ? bits.slice(0, -1) : bits; if (l.length) tops = make(l.flatMap((b) => bitParts(b)), food); const b = pop ? bits.at(-1) : null; if (b) { const o = newest = make(bitParts({ ...b, x: 0, z: 0 }), food, [b.x, 0, b.z]); play(0.28, (k) => { if (newest === o) { o.position.y = (1 - k) ** 2 * 0.16; o.scale.setScalar(1 + Math.sin(k * 3.14) * 0.35); } }); } };
  const plates = new Map<number, THREE.Group>(); const showCookie = (c: Cookie, pop = 0.3): void => { drop(plates.get(c.slot)); const [x, z] = SLOTS[c.slot]!; const o = make(cookieParts(c, crust(done)), food, [x, 0.011, z]); o.scale.y = 1 + done * 0.5; plates.set(c.slot, o); if (pop) fx.jump(o, pop); };
  const wipe = (): void => { for (const o of plates.values()) drop(o); plates.clear(); for (const o of [tops, newest, rim, base, tray]) drop(o); tops = newest = rim = base = tray = null; sauce.length = shreds.length = 0; bits = []; cookies = []; done = 0; face.visible = ball.visible = false; food.position.copy(AT); food.rotation.set(0, 0, 0); food.scale.setScalar(1); squash.set(1, 1); lean = 0; }; let tray: THREE.Group | null = null;
  // Tools that follow the finger.
  const pin = make(PIN, p.built.root); const ladle = make(LADLE, p.built.root); pin.visible = ladle.visible = false; pin.rotation.order = 'YXZ';

  // ---------- dough that gives ----------
  const squash = new THREE.Vector2(1, 1); let lean = 0; let turn = 0; const shape = (): void => { const [r, h] = lump(ui.s.phase === 'knead' ? 0 : ui.s.phase === 'roll' ? ui.s.k : 1); mould(r * squash.x, h * (ui.s.phase === 'knead' ? 1.35 / (squash.x * squash.y) : 1), r * squash.y); ball.rotation.y = turn; ball.rotation.z = lean; };
  p.each((dt) => { if (!on) return; const k = Math.exp(-dt * 7); squash.set(1 + (squash.x - 1) * k, 1 + (squash.y - 1) * k); lean *= k; if (ball.visible) shape(); if (ui.s.phase !== 'share' && ui.s.phase !== 'done' && ui.s.phase !== 'bake') w.me.doll.pose = down ? 'work' : 'idle'; });
  const near = (): void => { w.focus = { at: new THREE.Vector3(AT.x, AT.y + 0.03, AT.z - 0.01), tall: 0.86, wide: 0.74, pitch: 58, clear: 0.42 }; };
  const enter = (ph: Phase): void => {
    ui.set({ phase: ph, k: 0, n: 0 }); const b = ui.s.bake; pin.visible = ladle.visible = false;
    if (ph === 'knead') { wipe(); ball.visible = true; squash.set(0.7, 0.7); shape(); near(); fx.burst(AT, { n: 18, up: 1, out: 0.7, fall: 1.4, secs: 1, size: 0.07, cols: ['#ffffff', '#fff3dc'] }); sfx.pop(); }
    if (ph === 'sauce') { ball.visible = false; face.visible = true; crusts(); redraw(); fx.jump(food, 0.1); sfx.pop(); }
    if (ph === 'top') ui.set({ top: 'cheese' });
    if (ph === 'bake') void bakeIt();
    if (ph === 'share') { if (b === 'pizza') { redraw(); sfx.snip(); fx.jump(food, 0.1); } share(); }
  };
  const next = (): void => { const { bake, phase, n } = ui.s; if (phase === 'knead' && ui.s.k < 1) ui.set({ k: 1 }); if (phase === 'cut') { if (!n) return; const o = ball; play(0.35, (k) => { const q = Math.max(0.001, 1 - k); o.scale.set(q, 1, q); }, () => { o.visible = false; o.scale.setScalar(1); }); tray = make(TRAY, food); sfx.whoosh(); } if (phase === 'roll') { ui.set({ k: 1 }); shape(); } enter(after(bake, phase)); };
  const bakeIt = async (): Promise<void> => {
    const o = food; const from = AT.clone(); const peel = make(ui.s.bake === 'pizza' ? PEEL : [], o); w.focus = { at: new THREE.Vector3(-2.68, 1.24, -1.7), tall: 1.4, wide: 1.25, pitch: 20, ease: 3.2 }; w.me.put([-1.75, -0.95], -140); w.me.act('hold', 9); sfx.whoosh(); baker?.act('cheer', 1.5);
    play(1.1, (k) => { const e = k * k * (3 - 2 * k); o.position.lerpVectors(from, OVEN, e); o.position.y += Math.sin(k * Math.PI) * 0.5; o.rotation.x = e * 0.5; }, () => {
      drop(peel); if (!on) return; sfx.steam(); let step = 0; play(5.2, (k) => { const s = Math.floor(k * 8); if (s !== step) { step = s; done = Math.min(1, k * 1.05); if (ui.s.bake === 'pizza') { redraw(); crusts(); } else for (const c of cookies) showCookie(c, 0); fx.burst([OVEN.x, OVEN.y + 0.25, OVEN.z + 0.15], { n: 5, up: 1, out: 0.35, fall: -0.4, secs: 1.4, size: 0.1, cols: ['#ffffff', '#fff1dc'] }); sfx.tap(); } o.scale.set(1, 1 + Math.sin(k * 2) * 0.55, 1); ui.set({ k }); }, () => {
        if (!on) return; done = 1; sfx.ding(); fx.burst([OVEN.x, 1.3, OVEN.z + 0.2], { n: 22, up: 2.4, out: 1, cols: ['#ffd95e', '#ff9dbb', '#ffffff'], size: 0.06 }); play(1, (k) => { const e = k * k * (3 - 2 * k); o.position.lerpVectors(OVEN, from, e); o.position.y += Math.sin(k * Math.PI) * 0.5; o.rotation.x = (1 - e) * 0.5; }, () => { if (!on) return; o.rotation.x = 0; o.position.copy(AT); w.me.put([0.35, -0.42], 0); if (ui.s.bake === 'cookies') near(); enter(after(ui.s.bake, 'bake')); });
      }); });
  };
  // ---------- sharing ----------
  let hand: THREE.Group[] = []; const treat = (i: number): Part[] => (ui.s.bake === 'pizza' ? sliceParts(bits, shreds.length > 0) : cookieParts({ ...cookies[i % cookies.length]! }, crust(1)).map((q) => ({ ...q, p: [q.p?.[0] ?? 0, (q.p?.[1] ?? 0) * 1.4, q.p?.[2] ?? 0] as [number, number, number] }))); const mine = (): Part[] => treat(0);
  const clearHands = (): void => { for (const q of [baker, friend]) q?.doll.give(null); for (const o of hand) drop(o); hand = []; };
  const share = (): void => {
    const r = praise(ui.s.bake, ui.s.bake === 'pizza' ? bits.length : cookies.length); w.focus = { at: new THREE.Vector3(0.6, 1.2, 0.15), tall: 2.75, wide: 2.5, pitch: 13, ease: 3 }; w.me.put([0.35, -0.42], 0); w.me.act('cheer', 2); fx.burst([AT.x, 1.1, AT.z], { n: 34, up: 3.2, out: 1.2, fall: 3.3, secs: 1.7, size: 0.07 }); sfx.applause(); baker?.go(p.grid, [-0.55, -0.42], () => baker?.faceAngle(20));
    later(1.1, () => { clearHands(); [baker, friend].forEach((q, i) => { if (!q) return; const o = make(treat(i + 1)); o.removeFromParent(); o.scale.setScalar(0.85); hand.push(o); q.doll.give(o); if (!q.sitting) q.act('hold', 4); w.say(q, i ? ['yum', 'heart'] : ['s-wow', 'heart'], 3.4); }); sfx.munch(); });
    later(1.9, () => { store.earn(r.coins, store.once(`bake:${ui.s.bake}`) ? 1 : 0); sfx.coin(); if (on) ui.set({ phase: 'done', word: r.word, coins: r.coins }); }); later(9, () => { clearHands(); baker?.go(p.grid, POST, () => baker?.faceAngle(30)); });
  };
  // Carried out of the kitchen, through the shop and on to the street.
  let carry = 0; let bag: Part[] | null = null; p.each((dt) => { carry = Math.max(0, carry - dt); }); p.leave(() => { takeaway.parts = carry > 3 ? bag : null; clearHands(); });

  // ---------- the finger ----------
  let down = false; let last: THREE.Vector3 | null = null; let noise = 0; let dropped = new THREE.Vector2(9, 9); const spot = (q: { x: number; y: number }): THREE.Vector3 | null => w.floor(q as Parameters<typeof w.floor>[0], AT.y + 0.02); const hush = (ms: number, f: () => void): void => { if (performance.now() - noise > ms) { noise = performance.now(); f(); } };
  const lay = (x: number, z: number): void => {
    const { top } = ui.s; if (Math.hypot(x, z) > PIZZA * 0.93) return; if (top === 'cheese') { for (let i = 0; i < 7 && shreds.length < 520; i++) { const a = Math.random() * 6.28; const r = Math.random() * 0.045; const [u, v] = [x + Math.cos(a) * r, z + Math.sin(a) * r]; if (Math.hypot(u, v) < PIZZA * 0.9) shreds.push([u, v, Math.random() * 3.1]); } redraw(); hush(90, sfx.tap); ui.set({ n: ui.s.n + 1 }); return; }
    if (bits.length > 44 || dropped.distanceTo(new THREE.Vector2(x, z)) < 0.055) return; dropped.set(x, z); const r = Math.hypot(x, z); const k = Math.min(1, PIZZA * 0.84 / Math.max(r, 0.001)); bits.push({ id: top, x: x * k, z: z * k, a: Math.random() * 360 }); showBits(true); sfx.pop(); ui.set({ n: bits.length });
  };
  const act = (v: THREE.Vector3, was: THREE.Vector3): void => {
    const x = v.x - AT.x; const z = v.z - AT.z; const len = Math.hypot(v.x - was.x, v.z - was.z); const { phase, k } = ui.s;
    if (phase === 'knead' && k < 1) { if (Math.hypot(x, z) > 0.32) return; const a = Math.atan2(v.x - was.x, v.z - was.z); turn = a; squash.set(Math.max(0.72, squash.x - len * 1.6), Math.min(1.75, squash.y + len * 3.2)); lean = Math.max(-0.3, Math.min(0.3, lean + (v.x - was.x))); const n = worked(k, len, 'knead'); ui.set({ k: n }); hush(260, () => { sfx.shake(); fx.burst([v.x, AT.y + 0.1, v.z], { n: 4, up: 0.7, out: 0.5, fall: 1.5, secs: 0.6, size: 0.04, cols: ['#ffffff', '#fff3dc'] }); }); if (n >= 1) { sfx.ding(); later(0.6, () => { if (on && ui.s.phase === 'knead') enter('roll'); }); } }
    if (phase === 'roll' && k < 1) { pin.position.set(v.x, AT.y + 0.05 + lump(k)[1], v.z); const n = worked(k, len, 'roll'); ui.set({ k: n }); hush(300, sfx.brush); if (n >= 1) { sfx.ding(); later(0.5, () => { if (on && ui.s.phase === 'roll') enter(after(ui.s.bake, 'roll')); }); } }
    if (phase === 'sauce') { ladle.position.set(v.x, AT.y + 0.05, v.z); if (Math.hypot(x, z) < PIZZA * 0.86) { for (let i = 0; i <= Math.min(5, len / 0.025); i++) { const m = i / Math.max(1, Math.min(5, len / 0.025)); const u = was.x + (v.x - was.x) * m - AT.x; const y = was.z + (v.z - was.z) * m - AT.z; if (Math.hypot(u, y) < PIZZA * 0.86) sauce.push([u, y, 25 + Math.random() * 9]); } if (sauce.length > 900) sauce.splice(0, 200); redraw(); hush(320, sfx.water); ui.set({ n: ui.s.n + 1 }); } }
    if (phase === 'top') lay(x, z);
  };
  const press = (v: THREE.Vector3): void => {
    const x = v.x - AT.x; const z = v.z - AT.z; const { phase, cut, ice } = ui.s; if (phase === 'cut') { if (Math.hypot(x, z) > 0.32) return; const i = freeSlot(cookies, x, z); if (i === null) return; const c: Cookie = { cut, slot: i, ice: null, dots: false }; cookies.push(c); showCookie(c); sfx.snip(); ui.set({ n: cookies.length }); if (cookies.length === SLOTS.length) later(0.7, () => { if (on && ui.s.phase === 'cut') next(); }); }
    if (phase === 'ice') { const c = cookieAt(cookies, x, z); if (!c) return; if (ice < 0) c.dots = !c.dots; else c.ice = c.ice === ice ? null : ice; showCookie(c, 0.2); if (ice < 0) sfx.shuffle(); else sfx.drop(); fx.burst([AT.x + SLOTS[c.slot]![0], AT.y + 0.05, AT.z + SLOTS[c.slot]![1]], { n: 6, up: 0.6, out: 0.3, fall: 2, size: 0.03, secs: 0.5, cols: ice < 0 ? ['#ff5a92', '#ffd95e', '#6fc1ee'] : [ICINGS[ice]!] }); ui.set({ n: ui.s.n + 1 }); }
  };
  const ctl: BakeCtl = {
    get: ui.get, sub: ui.sub, set: (n) => { ui.set(n); sfx.tap(); }, pick: (b) => { ui.set({ bake: b }); sfx.pick(); enter('knead'); }, next: () => { sfx.tap(); next(); },
    undo: () => { const { phase, top } = ui.s; sfx.undo(); if (phase === 'sauce') { sauce.length = 0; redraw(); ui.set({ n: 0 }); } if (phase === 'top') { if (top === 'cheese') { shreds.length = 0; redraw(); } else { bits.pop(); dropped.set(9, 9); showBits(false); } } if (phase === 'cut') { const c = cookies.pop(); if (c) { drop(plates.get(c.slot)); plates.delete(c.slot); } ui.set({ n: cookies.length }); } },
    again: () => { wipe(); near(); w.me.put([0.35, -0.42], 0); ui.set({ phase: 'pick', k: 0, n: 0 }); sfx.tap(); }, take: () => { bag = mine(); carry = 50; fx.hold({ parts: bag, sc: 0.9 }, 50); ui.set({ word: 'took' }); }, stop: () => stop(),
  };
  const stop = (): void => { if (!on) return; on = false; w.grab = null; w.focus = null; w.busy = false; w.hidePins(false); pin.visible = ladle.visible = false; if (ui.s.phase !== 'done') { wipe(); w.me.doll.pose = 'idle'; if (Math.hypot(w.me.x - 0.35, w.me.z + 0.42) > 0.05) w.me.put([0.35, -0.42], 0); } else if (carry > 48) w.me.act('hold', 2.4); };
  p.on('bake', () => {
    on = true; fx.drop(); wipe(); ui.set({ phase: 'pick', k: 0, n: 0 }); near(); w.hidePins(true); w.sheet('oven', ctl);
    w.grab = {
      down: (q) => { const v = spot(q); down = true; last = v; if (!v) return true; dropped.set(9, 9); const { phase } = ui.s; if (phase === 'roll') { pin.visible = true; pin.rotation.set(0, 0, Math.PI / 2); } if (phase === 'sauce') ladle.visible = true; if (phase === 'top' || phase === 'sauce' || phase === 'roll') act(v, v); press(v); return true; },
      drag: (q) => { const v = spot(q); if (!v) return; if (last) act(v, last); last = v; }, up: () => { down = false; last = null; pin.visible = ladle.visible = false; }, tap: () => true,
    };
  });

  // ---------- people ----------
  const POST: [number, number] = [-1.6, -1.15]; let baker: Person | null = null; let friend: Person | null = null;
  void join({ guy: 1, skin: 8, hair: 1, hairCol: 1, eyeCol: 1, beard: 2, fringe: 3, lash: 0, tex: 0 }, { top: { id: 'stripe-tee', col: 0 }, bottom: { id: 'cuffed-jeans', col: 0 }, shoes: { id: 'sneakers', col: 0 } }, POST, 30, (q) => { baker = q; make(APRON, q.doll.group); light(q); if (Math.random() < 0.8) later(0.9, () => { q.act('wave', 1.6); w.say(q, ['s-pizza', 's-cookie']); }); });
  const g = guest(false, 'cozy'); void join(g.look, g.outfit, [3.72, 0.95], -50, (q) => { friend = q; q.sit([3.7, 0.66, 0.95], -55); light(q); });
  let chat = 9; p.each((dt) => { if (on || (chat -= dt) > 0) return; chat = 9 + Math.random() * 8; if (Math.random() < 0.5 && friend) w.say(friend, [['s-cookie', 'yum'], ['s-pizza', 'heart'], ['laugh']][Math.floor(Math.random() * 3)]!); else if (baker) { baker.act('work', 2.6); sfx.brush(); } });

  // ---------- small things ----------
  const fire = prop('fire'); const ember = (): void => fx.burst([-2.75, 1.25, -1.5], { n: 9, up: 1.8, out: 0.4, fall: -0.4, secs: 1.1, size: 0.045, cols: ['#ffb35e', '#ffe08a'] }); p.each((_dt, t) => { if (fire) fire.scale.y = 1 + Math.sin(t * 11) * 0.02 + Math.sin(t * 7.3) * 0.02; }); p.on('oven', () => { ember(); sfx.steam(); w.say(w.me, ['s-oven', 's-wow'], 2); });
  p.on('pot', () => { fx.jump(prop('pot'), 0.1); sfx.bubbles(); fx.burst([-1.1, 1.2, -2.5], { n: 9, up: 1, out: 0.25, fall: -0.2, secs: 1.4, size: 0.12, cols: ['#ffffff'] }); later(0.5, () => { fx.hold({ parts: [{ s: 'cap', d: [0.011, 0.26], c: '#c98a57' }, { s: 'ball', d: [0.035, 0.02, 0.045], p: [0, 0.26, 0.01], c: '#d9503c', n: 9 }] }, 3, false); sfx.munch(); w.say(w.me, ['yum', 'heart'], 2); }); });
  p.on('sink', () => { sfx.water(); for (let i = 0; i < 6; i++) later(i * 0.18, () => fx.burst([0.28, 1.12, -2.52], { n: 7, up: 0.3, out: 0.25, fall: 5, secs: 0.6, size: 0.04, cols: ['#bfe8f8', '#ffffff'] })); later(1, () => { sfx.bubbles(); fx.burst([0.28, 1.1, -2.4], { n: 12, up: 0.8, out: 0.4, fall: -0.4, secs: 2, size: 0.1, ring: true, cols: ['#ffffff', '#cfeaff'] }); }); });
  let mix = 0; p.on('mixer', () => { mix = 2; sfx.dryer(); fx.burst([1.28, 1.4, -2.5], { n: 26, up: 1.4, out: 0.8, fall: 0.9, secs: 1.6, size: 0.09, cols: ['#ffffff', '#fff3dc'] }); later(2, () => { sfx.ding(); w.say(w.me, ['laugh'], 1.6); }); }); p.each((dt, t) => { const o = prop('mixer'); if (o) { mix = Math.max(0, mix - dt); o.rotation.z = mix ? Math.sin(t * 60) * 0.02 : 0; } });
  p.on('herbs', () => { fx.jump(prop('herbs'), 0.03); sfx.shuffle(); fx.burst([0.28, 2.1, -2.7], { n: 14, up: 1, out: 0.8, fall: 2.4, cols: ['#5fae6c', '#8ed08c'], size: 0.06 }); w.say(w.me, ['s-basil', 'heart'], 1.8); });
  const pans = [0, 1, 2].map((i) => prop(`pan${i}`)); let clang = 0; const swing = [0, 0, 0]; p.on('pans', () => { [0, 1, 2].forEach((i) => later(i * 0.16, () => { swing[i] = 1; tone([523, 659, 784][i]!, [520, 655, 780][i]!, 0.9, 0.12, 'triangle'); })); if (++clang === 3) later(0.7, () => { [659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, f, 0.5, 0.1, 'triangle', i * 0.14)); baker?.act('dance', 3); fx.secret('kitchen-band', [-1.15, 2.1, -2.6]); }); }); p.each((dt, t) => pans.forEach((o, i) => { if (!o) return; swing[i] = swing[i]! * Math.exp(-dt * 1.6); o.rotation.z = Math.sin(t * 9 + i) * 0.35 * swing[i]!; }));
  const door = prop('fridge'); let open = 0; let want = 0; p.each((dt) => { open += (want - open) * (1 - Math.exp(-dt * 6)); if (door) door.rotation.y = -open * 1.75; }); let snack = 0; p.on('fridge', () => { want = 1; sfx.zip(); later(0.7, () => { const i = snack++ % 3; sfx.pick(); fx.hold({ parts: [[{ s: 'cyl', d: [0.045, 0.13, 0.05], c: '#fff8ee', n: 12 }, { s: 'cap', d: [0.006, 0.2], p: [0.015, 0.05, 0], c: '#ff5a92' }] as Part[], [{ s: 'ball', d: [0.07, 0.065, 0.07], c: '#e2503f', n: 12 }, { s: 'flat', shape: 'leaf', d: [0.04, 0.05, 0.01], p: [0.02, 0.08, 0], c: '#5fae6c', e: [0, 0, -30] }] as Part[], [{ s: 'box', d: [0.1, 0.07, 0.07], c: '#ffd968', r: 0.008 }] as Part[]][i]! }, 7); }); later(2.2, () => { want = 0; sfx.pop(); }); });
  p.on('rack', () => { fx.jump(prop('rack'), 0.03); sfx.pop(); fx.hold({ parts: [{ s: 'ball', d: [0.09, 0.055, 0.065], c: '#d9964e', n: 12 }, ...[-0.035, 0, 0.035].map((x): Part => ({ s: 'box', d: [0.012, 0.01, 0.07], p: [x, 0.098, 0], c: '#f3cf94', r: 0.003, e: [0, 24, 0] }))] }, 9); });
  p.on('jar', () => { fx.jump(prop('jar'), 0.14); sfx.ding(); later(0.3, () => { const cuts: CutId[] = ['heart', 'star', 'flower', 'moon']; fx.hold({ parts: cookieParts({ cut: cuts[Math.floor(Math.random() * 4)]!, slot: 0, ice: Math.floor(Math.random() * 5), dots: true }, crust(1)) }, 8); }); });
};
export default code;
