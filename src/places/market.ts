import * as THREE from 'three';
import { sfx, tone } from '../audio/sfx';
import { freshNow, SHELVES } from '../game/market';
import { RECIPES } from '../game/pantry';
import type { Part } from '../game/types';
import { store } from '../store';
import { dish, whole } from '../view/food-parts';
import type { Person } from '../world/person';
import { shopping } from '../world/shopping';
import type { PlaceCode } from '../world/world';

/** The food market on Garden Lane: a stall for everything, someone to talk to behind most of them, a cook who tosses a pan, and a barrel organ. */
const COLS: [string, string][] = [['#d99a55', '#2f8f6a'], ['#c98447', '#d9503f'], ['#e0b070', '#2c87b8'], ['#b8733a', '#e8a62a']];
/** A wicker trolley on two wheels. */
const TROLLEY = (n: number): Part[] => { const [w, c] = COLS[n % COLS.length]!; return [
  { s: 'box', d: [0.62, 0.03, 0.42], p: [0, 0.42, 0], c: w, r: 0.01 }, { s: 'box', d: [0.66, 0.2, 0.03], p: [0, 0.43, 0.22], c: w, r: 0.015, mir: 'z', f: 'cane' }, { s: 'box', d: [0.03, 0.2, 0.44], p: [0.325, 0.43, 0], c: w, r: 0.015, mir: 'x', f: 'cane' }, { s: 'box', d: [0.7, 0.04, 0.045], p: [0, 0.62, 0.22], c, r: 0.015, mir: 'z' }, { s: 'box', d: [0.045, 0.04, 0.48], p: [0.33, 0.62, 0], c, r: 0.015, mir: 'x' },
  { s: 'box', d: [0.03, 0.34, 0.03], p: [-0.26, 0.09, 0.17], c: '#8a5a3c', r: 0.008, mir: 'z' }, { s: 'box', d: [0.03, 0.34, 0.03], p: [0.26, 0.09, 0.17], c: '#8a5a3c', r: 0.008, mir: 'z' }, ...[-0.26, 0.26].flatMap((x): Part[] => [{ s: 'cyl', d: [0.085, 0.03], p: [x, 0.07, 0.21], c: '#6b3a2a', n: 14, e: [90, 0, 0], mir: 'z' }, { s: 'cyl', d: [0.035, 0.034], p: [x, 0.069, 0.21], c: '#e8a62a', n: 8, e: [90, 0, 0], mir: 'z' }]),
  { s: 'box', d: [0.028, 0.3, 0.028], p: [0.38, 0.6, 0.18], c: '#8a5a3c', r: 0.008, mir: 'z', e: [0, 0, -18] }, { s: 'cap', d: [0.022, 0.38], p: [0.43, 0.69, 0], c, e: [90, 0, 0], n: 10 },
]; };
const APRON = (c: string, d: string): Part[] => [{ s: 'box', d: [0.24, 0.34, 0.02], p: [0, 0.48, 0.13], c, r: 0.02, e: [-6, 0, 0] }, { s: 'box', d: [0.12, 0.07, 0.02], p: [0, 0.52, 0.147], c: d, r: 0.012, e: [-6, 0, 0] }];
const WOK: Part[] = [{ s: 'lathe', d: [22], pts: [[0, 0], [0.1, 0.008], [0.19, 0.05], [0.24, 0.1], [0.25, 0.1], [0.2, 0.045], [0.1, 0]], p: [0, 0, 0], c: '#4a4356' }, { s: 'lathe', d: [18], pts: [[0.215, 0.075], [0.1, 0.03], [0, 0.02]], c: '#3a3444' }, { s: 'cap', d: [0.018, 0.3], p: [0, -0.02, -0.36], c: '#a06a40', e: [78, 0, 0] }];
const BITS = ['#ff8a2e', '#5fb85f', '#e2604a', '#ffd15f', '#fff0dc', '#8ed08c'];
/** A tune of our own for the organ: [note, length]. */
const TUNE: [number, number][] = [[67, 1], [72, 1], [74, 1], [76, 2], [74, 1], [72, 1], [69, 1], [72, 1], [67, 2], [64, 1], [67, 1], [69, 1], [72, 1], [71, 1], [69, 1], [67, 3], [65, 1], [69, 1], [72, 1], [74, 2], [72, 1], [71, 1], [67, 1], [71, 1], [72, 4]];

const code: PlaceCode = (w, p) => {
  const Z = -4.4; const IZ = 0.15; const SZ = Z + 1.75; const who = new Map<string, Person>(); const prop = (id: string): THREE.Object3D => p.built.props.get(id)!; const season = store.get().season;
  const S = shopping(w, p, 'market', { cart: TROLLEY, cols: COLS.length, inside: [0.58, 0.38, 0.45], bay: [-9.8, 1.0], clerk: () => who.get('till') ?? null, hello: (id) => who.get(id) ?? null, tick: (i) => { tone(660 + (i % 4) * 110, 660 + (i % 4) * 110, 0.16, 0.08, 'triangle'); sfx.tap(); }, till: { from: [-6.1, 0.93, IZ + 0.06], scan: [-7.1, 0.93, IZ + 0.06], bag: [-7.85, 0.9, IZ + 0.06], cart: [-5.35, IZ + 0.62, 0], me: [-8.15, IZ + 0.95, 150], look: [-6.95, 1.25, IZ + 0.1], wide: 3.5 } });
  const { fx, make, drop, later, play, join, guest, light } = S;
  make(TROLLEY(2), p.built.root, [-9.8, 0, 1.55]); make(TROLLEY(1), p.built.root, [-9.8, 0, 2.05]); p.on('cart', () => { sfx.shuffle(); S.paint(); });
  // Each stall shows what it sells on a round board over the cloth.
  for (const s of SHELVES.market) { const t = p.def.taps.find((q) => q.id === s.id)!; if (t.at[2] < -1) { make([{ s: 'lathe', d: [22], pts: [[0.32, 0], [0.32, 0.05], [0, 0.05]], p: [0, 0, 0], c: s.col, e: [90, 0, 0] }, { s: 'lathe', d: [20], pts: [[0.275, 0.045], [0.275, 0.056], [0, 0.056]], c: '#fff3dd', e: [90, 0, 0] }], p.built.root, [t.at[0], 2.86, SZ + 0.12]); S.sign(s.sign, t.at[0], 2.86, SZ + 0.19, 0.38); } }

  // ---------- what is ripe right now ----------
  const ripe = freshNow(season); const heap: { id: string; m: THREE.Matrix4 }[] = []; for (let i = 0; i < 14; i++) { const id = ripe[i % Math.max(1, ripe.length)] ?? 'apple'; const q = S.kit(id); const k = Math.min(1.5, 0.2 / Math.max(q.size.w, q.size.h, q.size.d)); const a = i * 2.4; const r = i < 9 ? 0.25 : 0.12; const c = q.box.getCenter(new THREE.Vector3()); heap.push({ id, m: new THREE.Matrix4().compose(new THREE.Vector3(-5.35 + Math.sin(a) * r, i < 9 ? 0.57 : 0.68, IZ + 0.05 + Math.cos(a) * r), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, a, 0)), new THREE.Vector3(k, k, k)).multiply(new THREE.Matrix4().makeTranslation(-c.x, -q.box.min.y, -c.z)) }); }
  const pile = S.heap(heap, true); p.built.root.add(pile); S.stock.push(pile); let bite = 0; p.on('season', () => { const id = ripe[bite++ % Math.max(1, ripe.length)] ?? 'apple'; sfx.sparkle(); fx.burst([-5.35, 0.95, IZ + 0.1], { n: 18, up: 1.8, out: 0.8, cols: ['#8ed08c', '#ffd15f', '#ff8a5c'] }); fx.hold({ parts: whole(id), sc: 1 }, 6); later(0.5, () => { sfx.munch(); w.say(w.me, [`i-${id}`, 'heart'], 2); }); });

  // ---------- the hot stall ----------
  const wok = make(WOK, p.built.root, [-0.45, 1.01, IZ - 0.05]); const bits = Array.from({ length: 12 }, (_, i) => make([{ s: 'ball', d: [0.026 + (i % 3) * 0.006, 0.016, 0.022], c: BITS[i % BITS.length]!, n: 6 }], wok, [Math.sin(i * 2.4) * 0.03 * Math.sqrt(i + 1), 0.045, Math.cos(i * 2.4) * 0.03 * Math.sqrt(i + 1)])); const lie = bits.map((b) => b.position.clone());
  const toss = (high: number): void => { play(0.75, (k) => { const u = Math.sin(k * Math.PI); wok.rotation.x = Math.sin(k * Math.PI * 2) * 0.16; wok.position.y = 1.01 + u * 0.03; bits.forEach((b, i) => { b.position.copy(lie[i]!); b.position.y += u * high * (0.6 + (i % 4) * 0.18); b.rotation.x = k * 6.28 * (1 + i % 2); }); }); };
  let rest = 2; let busy = false; p.each((dt) => { if ((rest -= dt) > 0 || busy) return; rest = 3.2 + Math.random() * 3; toss(0.24); if (Math.abs(w.me.x) < 5) fx.burst([-0.45, 1.15, IZ], { n: 5, up: 0.8, out: 0.2, fall: -0.4, size: 0.09, secs: 1.3, cols: ['#ffffff', '#fff3e0'] }); });
  let turn = Math.floor(Math.random() * RECIPES.length); let plate: THREE.Group | null = null; p.on('hot', () => {
    if (busy) return; busy = true; const e = store.get().errand; const r = (e && turn % 2 === 0 ? RECIPES.find((x) => x.id === e.recipe) : null) ?? RECIPES[(turn * 7) % RECIPES.length]!; turn++; const cook = who.get('hot'); cook?.act('work', 2); sfx.steam(); toss(0.4); later(0.8, () => { toss(0.62); sfx.whoosh(); fx.burst([-0.45, 1.02, IZ + 0.05], { n: 16, up: 1.5, out: 0.5, fall: 0.4, size: 0.08, secs: 0.7, cols: ['#ff9d3c', '#ffd15f', '#ff6a3c'] }); });
    later(1.7, () => { const d = dish(r.id); plate = make(d, p.built.root, [0.35, 0.88, IZ + 0.18]); const o = plate; play(0.4, (k) => { o.scale.setScalar(0.3 + 0.95 * k * (2 - k)); }); sfx.ding(); fx.burst([0.35, 1.05, IZ + 0.2], { n: 14, up: 1.3, out: 0.7, cols: ['#ffd95e', '#ffffff'] }); if (cook) { cook.act('cheer', 1.6); w.say(cook, [`r-${r.id}`], 2.6); } });
    later(3.6, () => { drop(plate); plate = null; fx.hold({ parts: dish(r.id), sc: 0.8 }, 8); sfx.munch(); w.say(w.me, ['yum'], 1.8); busy = false; });
  });

  // ---------- lanterns and the organ ----------
  const strings = [0, 1, 2, 3].map((k) => prop(`string${k}`)); let swing = 0.25; let kick = 0; p.each((dt, t) => { kick = Math.max(0, kick - dt * 0.5); const a = swing + kick; strings.forEach((s, i) => { s.rotation.x = Math.sin(t * (1.1 + kick * 2) + i * 1.3) * 0.02 * (1 + a * 3); }); });
  p.on('lights', () => { kick = 1; sfx.sparkle(); strings.forEach((_, i) => later(i * 0.14, () => { tone(520 * 2 ** (i / 6), 520 * 2 ** (i / 6), 0.3, 0.07, 'triangle'); for (let j = 0; j < 4; j++) fx.burst([-9.5 + i * 5.15 + j * 1.2, 3.4, 0.3], { n: 5, up: 0.5, out: 0.6, fall: 0.8, size: 0.09, secs: 1.5, cols: ['#ff9a5a', '#ffd15f', '#ff8ab0', '#8fe0c4'] }); })); });
  const crank = prop('crank'); let note = -1; let left = 0; let laps = 0; const people = (): Person[] => [...new Set([...who.values(), ...S.extras])]; const hz = (m: number): number => 440 * 2 ** ((m - 69) / 12);
  p.on('organ', () => { if (note >= 0) return; note = 0; left = 0; w.me.act('work', 2.2); laps++; for (const q of people()) if (!q.sitting && !q.walking) later(1 + Math.random(), () => q.act('dance', 5)); if (laps === 1) later(5.5, () => fx.secret('market-dance', [6.5, 1.7, IZ + 0.3])); later(2.4, () => { if (!S.on && !w.me.walking) w.me.act('dance', 4.5); }); });
  p.each((dt) => { if (note < 0) return; crank.rotation.x -= dt * 5; if ((left -= dt) > 0) return; const q = TUNE[note]; if (!q) { note = -1; return; } const [m, l] = q; left += l * 0.24; tone(hz(m), hz(m), l * 0.23 + 0.1, 0.07, 'triangle'); tone(hz(m + 12), hz(m + 12), l * 0.2, 0.025, 'square'); if (note % 2 === 0) tone(hz(m - 19), hz(m - 19), 0.2, 0.05, 'triangle'); fx.burst([6.2 + (note % 5) * 0.15, 1.35, IZ + 0.3], { n: 1, up: 0.9, out: 0.25, fall: -0.2, size: 0.08, secs: 1.2 }); note++; });

  // ---------- people ----------
  // Behind the stalls the floor is a step higher, so that everyone can be seen over the crates.
  p.ground((x, z) => (z < SZ - 0.7 && z > Z + 0.6 && Math.abs(x - 1.25) > 1.3 ? 0.24 : 0));
  p.on('shelf', (t) => S.open(t.id)); p.on('till', () => S.till()); S.guard('go:neighborhood.market');
  const worker = (id: string, x: number, z: number, face: number, look: Parameters<typeof join>[0], outfit: Parameters<typeof join>[1], a: string, b: string): void => { void join(look, outfit, [x, z], face, (q) => { who.set(id, q); make(APRON(a, b), q.doll.group); light(q); }); };
  worker('till', -7.3, IZ - 0.82, 0, { skin: 2, hair: 5, hairCol: 6, fringe: 1, eyeCol: 2, freckles: 1 }, { top: { id: 'stripe-tee', col: 1 }, bottom: { id: 'wide-trousers', col: 0 }, shoes: { id: 'sneakers', col: 0 } }, '#2f8f6a', '#e8a62a');
  worker('cheese', -1.6, SZ - 0.9, 5, { guy: 1, skin: 3, hair: 1, hairCol: 3, eyeCol: 1, beard: 3, fringe: 2, lash: 0, tex: 0 }, { top: { id: 'turtleneck', col: 0 }, bottom: { id: 'cuffed-jeans', col: 0 }, shoes: { id: 'sneakers', col: 1 } }, '#e0a83a', '#fff3dd');
  worker('icefish', 1.35, SZ - 0.82, 0, { skin: 8, hair: 12, hairCol: 1, fringe: 0, eyeCol: 1 }, { top: { id: 'turtleneck', col: 1 }, bottom: { id: 'wide-trousers', col: 1 }, shoes: { id: 'sneakers', col: 0 } }, '#fffaf3', '#2c87b8');
  worker('noodle', 6.7, SZ - 0.9, -5, { guy: 1, skin: 5, hair: 5, hairCol: 1, eyeCol: 1, fringe: 3, lash: 0, tex: 0 }, { top: { id: 'stripe-tee', col: 0 }, bottom: { id: 'cuffed-jeans', col: 0 }, shoes: { id: 'sneakers', col: 0 } }, '#d9503f', '#fff3dd');
  worker('spices', 3.5, IZ - 1.35, 0, { skin: 10, hair: 6, hairCol: 1, fringe: 0, eyeCol: 0 }, { dress: { id: 'sundress', col: 1 }, shoes: { id: 'sandals', col: 0 }, jewelry: { id: 'hoop-earrings', col: 0 } }, '#8f2f3a', '#e8a62a');
  worker('hot', -0.35, IZ - 0.82, 0, { skin: 12, hair: 21, hairCol: 1, fringe: 0, eyeCol: 1 }, { top: { id: 'sport-tee', col: 0 }, bottom: { id: 'wide-trousers', col: 0 }, shoes: { id: 'sneakers', col: 1 } }, '#fffaf3', '#c0503c');
  const g = guest(true); void join(g.look, g.outfit, [-4.4, IZ + 1.3], 180, (q) => { light(q); S.extras.push(q); let i = 0; let t = 6; const at: [number, number, number][] = [[-4.4, IZ + 1.3, 180], [-1.9, SZ + 1.2, 180], [3.2, IZ + 1.3, 180], [6.0, SZ + 1.2, 180]]; p.each((dt) => { if (q.walking || S.on || (t -= dt) > 0) return; t = 8 + Math.random() * 6; i = (i + 1) % at.length; const s = at[i]!; q.go(p.grid, [s[0], s[1]], () => { q.faceAngle(s[2]); q.act('work', 1.4); }); }); });
};
export default code;
