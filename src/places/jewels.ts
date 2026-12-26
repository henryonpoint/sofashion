import * as THREE from 'three';
import { sfx } from '../audio/sfx';
import { kit } from '../game/guys';
import { CUTS, KINDS, keepIn, kept, METALS, NEW_JEWEL, openJewel, packJewel, PAY, STONES, wearable, type Jewel } from '../game/keepsakes';
import type { Vec3 } from '../game/types';
import { store } from '../store';
import { makeJewel } from '../view/gems';
import { admire, chatter, craft, shop, type Choice } from '../world/atelier';
import type { Person } from '../world/person';
import type { PlaceCode } from '../world/world';

const G = '#e9a92f'; const STAND = new THREE.Vector3(0.5, 0.885, 0.42); const HOME: [number, number] = [1.95, -0.55];
const dia = (x: number, y: number, k = 1, c = '#4fb8ea'): string => `<path transform="translate(${x} ${y}) scale(${k})" d="M-3-4h6l3 3.200L0 5l-6-5.800z" fill="${c}"/><path transform="translate(${x} ${y}) scale(${k})" d="M-3-4L-6-.8H6L3-4z" fill="#d9f5ff"/>`;
const KIND_ART = [`<circle cx="16" cy="20.500" r="8" fill="none" stroke="${G}" stroke-width="3.200"/>${dia(16, 8.500, 1.150)}`, `<path d="M5 5c0 22 22 22 22 0" fill="none" stroke="${G}" stroke-width="2.600" stroke-linecap="round"/>${dia(16, 24, 1.100)}`, `<path d="M4 25c0-7-1-11-1-13 3 1 5 4 6 6 1-6 5-9 7-13 2 4 6 7 7 13 1-2 3-5 6-6 0 2-1 6-1 13z" fill="${G}"/>${dia(16, 17, 0.900)}`];
const CUT_ART = ['<circle cx="16" cy="16" r="11" fill="#4fb8ea"/><path d="M16 9l5 2.200L23 16l-2 4.800L16 23l-5-2.200L9 16l2-4.800z" fill="#c4efff"/>', '<path d="M16 28C5 20 3 13 6 8.500S14 6 16 11c2-5 7-7 10-2.500S27 20 16 28z" fill="#4fb8ea"/><path d="M16 22c-5-4-6-7-4.500-9s4-.5 4.500 1.500c.5-2 3-3.500 4.500-1.500S21 18 16 22z" fill="#c4efff"/>', '<path d="M16 3c5 7 9 11 9 16.500a9 9 0 0 1-18 0C7 14 11 10 16 3z" fill="#4fb8ea"/><path d="M16 11c3 4 4.500 6 4.500 8.500a4.500 4.500 0 0 1-9 0c0-2.500 1.500-4.500 4.500-8.500z" fill="#c4efff"/>', '<path d="M11 4h10l6 6v12l-6 6H11l-6-6V10z" fill="#4fb8ea"/><path d="M13 9h6l3.500 3.500v7L19 23h-6l-3.500-3.500v-7z" fill="#c4efff"/>', '<path d="M16 2l4 9.200 10 .8-7.600 6.500L24.800 28 16 22.800 7.200 28l2.400-9.500L2 12l10-.8z" fill="#4fb8ea"/><path d="M16 10l2 4.500 5 .5-3.800 3.200 1.200 4.700L16 20.300 11.600 22.900l1.200-4.700L9 15l5-.5z" fill="#c4efff"/>'];
const SET_ART = [dia(16, 16, 1.900), `${dia(16, 16, 1.200)}${Array.from({ length: 10 }, (_, i) => `<circle cx="${(16 + Math.cos(i * 0.628) * 11.500).toFixed(1)}" cy="${(16 + Math.sin(i * 0.628) * 11.500).toFixed(1)}" r="2.300" fill="#9fe2fb"/>`).join('')}`, `${dia(16, 17, 1)}${dia(6.500, 16, 0.650)}${dia(25.500, 16, 0.650)}`, `<path d="M3 22c7 2 19 2 26 0" fill="none" stroke="${G}" stroke-width="2"/><path d="M9 21C3 18 4 12 5 10c4 2 6 6 4 11zM23 21c6-3 5-9 4-11-4 2-6 6-4 11z" fill="${G}"/>${dia(16, 14, 1.150)}`];
const pick = (names: readonly string[], art: string[]): Choice[] => names.map((n, i) => ({ name: n[0]!.toUpperCase() + n.slice(1), svg: art[i] })); const dots = (l: readonly { name: string; c: string }[]): Choice[] => l.map((q) => ({ name: q.name, c: q.c }));

const code: PlaceCode = (w, p) => {
  const { fx, later, play, join, root } = shop(w, p); const own: THREE.Object3D[] = []; const free = (o: THREE.Object3D | null): void => { if (!o) return; o.traverse((m) => { if (m instanceof THREE.Mesh) m.geometry.dispose(); }); o.removeFromParent(); }; p.leave(() => { own.forEach(free); free(piece); });

  // ---------- her own case ----------
  const SPOT: Vec3[] = [[-1.44, 0.915, -2.7], [-0.76, 0.915, -2.7], [-1.1, 1.715, -2.7]];
  const fill = (): void => { own.splice(0).forEach(free); kept(store.get().done, 'jewel', openJewel).slice(-3).forEach((j, i) => { const o = makeJewel(j); o.position.set(...SPOT[i]!); o.scale.setScalar(j.kind === 1 ? 1.15 : 1.3); root.add(o); own.push(o); }); }; fill();
  p.each((_, t) => { own.forEach((o, i) => { o.rotation.y = Math.sin(t * 0.8 + i * 2) * 0.45; }); });
  p.on('mine', () => { if (!own.length) { sfx.pop(); w.say(w.me, ['s-avring', '?'], 2); return; } sfx.sparkle(); own.forEach((o, i) => later(i * 0.15, () => { fx.burst([o.position.x, o.position.y + 0.3, -2.4], { n: 9, up: 0.9, out: 0.5, fall: 1, size: 0.05, cols: ['#ffffff', '#ffe9a8', '#bfe9ff'] }); })); w.focus = { at: new THREE.Vector3(-1.1, 1.5, -2.6), tall: 2.1, wide: 1.5, pitch: 8 }; w.hidePins(true); w.busy = true; later(2.8, () => { w.busy = false; w.focus = null; w.hidePins(false); }); w.say(w.me, ['heart'], 1.6); });

  // ---------- people ----------
  let master: Person | null = null; const back = (): void => { if (master && Math.hypot(master.x - HOME[0], master.z - HOME[1]) > 0.2) master.go(p.grid, HOME, () => master?.faceAngle(0)); };
  void join({ guy: 1, skin: 5, hair: 3, tex: 3, hairCol: 1, fringe: 3, lash: 0, eyeCol: 2, brow: 1, beard: 1, shape: 1 }, kit(['turtleneck:6', 'big-blazer:4', 'pleated-trousers:4', 'brogues:2']), HOME, 0, (q) => { master = q; later(1, () => { if (w.busy) return; q.act('wave', 1.6); w.say(q, ['s-avring', 'heart']); }); });
  void join({ skin: 11, hair: 12, hairCol: 1, fringe: 2, eyeCol: 1, liner: 1, blush: 3 }, { dress: { id: 'wrap-dress', col: 1 }, shoes: { id: 'satin-flats', col: 1 }, jewelry: { id: 'statement-drops', col: 0 } }, [-2.3, 0.75], 28, (q) => { q.sit([-2.27, 0.44, 0.82], 28); });
  chatter(w, p, 10, () => { const q = p.people[Math.floor(Math.random() * p.people.length)]; if (q) w.say(q, [['s-avgem', 'heart'], ['w-hat', 's-wow'], ['s-avring', 'star']][Math.floor(Math.random() * 3)]!); });

  // ---------- making a jewel ----------
  let piece: THREE.Group | null = null; let j: Jewel = NEW_JEWEL; let turn = 0; let spin = 0; let pop = 1; let glint = 0; let twirl = 0;
  const show = (born = false): void => { free(piece); piece = makeJewel(j); piece.position.copy(STAND); root.add(piece); pop = born ? 0 : 0.6; };
  const near = (): void => { w.focus = { at: new THREE.Vector3(STAND.x, 1.13, STAND.z), tall: 0.86, wide: 0.72, pitch: 12, clear: 0.7 }; };
  const c = craft(w, {
    look: 'gems', start: () => ({ kind: j.kind, metal: j.metal, stone: j.stone, cut: j.cut, set: j.set }),
    steps: [
      { name: 'Piece', svg: KIND_ART[0], groups: [{ k: 'kind', kind: 'pics', n: 3, list: pick(KINDS, KIND_ART) }, { k: 'metal', kind: 'dots', list: dots(METALS) }] },
      { name: 'Stone', svg: CUT_ART[0], groups: [{ k: 'cut', kind: 'pics', n: 5, list: pick(CUTS, CUT_ART) }, { k: 'stone', kind: 'dots', list: dots(STONES) }] },
      { name: 'Setting', svg: SET_ART[1], groups: [{ k: 'set', kind: 'pics', n: 4, list: pick(['One stone', 'Halo', 'Row', 'Leaves'], SET_ART) }] },
    ],
    picked: (k, i) => { j = { ...j, [k]: i }; show(k === 'kind'); sfx[k === 'stone' || k === 'cut' ? 'sparkle' : 'pop'](); fx.burst([STAND.x, STAND.y + 0.3, STAND.z + 0.12], { n: 8, up: 0.7, out: 0.35, fall: 1, size: 0.025, secs: 0.7, cols: ['#ffffff', k === 'metal' ? METALS[i]!.c : STONES[j.stone]!.c] }); },
    open: () => {
      show(true); turn = 0; near(); let moved = 0; if (master) { master.pace = 2.6; master.go(p.grid, [1.75, -0.2], () => master?.faceAngle(-60)); } w.me.put([0.5, -0.4], 0);
      w.grab = { down: () => { moved = 0; return true; }, drag: (_q, dx) => { moved += Math.abs(dx); turn += dx * 0.014; spin = dx * 0.5; }, up: () => {}, tap: () => { if (moved < 12) { spin = 9; sfx.sparkle(); } return true; } };
    },
    close: () => { free(piece); piece = null; back(); },
    finish: (won) => {
      sfx.ding(); spin = 0; turn = 0; play(1.1, (k) => { twirl = k * k * (3 - 2 * k) * Math.PI * 2; }, () => { twirl = 0; }); w.focus = { at: new THREE.Vector3(0.75, 1.16, 0.2), tall: 1.7, wide: 1.5, pitch: 12, ease: 3 }; store.set({ done: keepIn(store.get().done, 'jewel', packJewel(j), 3) }); fill(); fx.burst([STAND.x, 1.25, STAND.z + 0.1], { n: 46, up: 2, out: 1.1, fall: 1.6, secs: 1.8, size: 0.05, cols: ['#ffffff', '#ffe9a8', STONES[j.stone]!.c] });
      later(0.7, () => { sfx.applause(); w.me.act('cheer', 2.2); if (master) { master.act('cheer', 2.4); w.say(master, ['s-wow', 's-avgem'], 2.6); } });
      later(1.9, () => { const m = wearable(j); won({ text: m ? 'Made for you!' : 'It goes in your case!', coins: PAY, stars: store.once('jewels:first') ? 1 : 0, does: m ? [{ id: 'wear', label: 'Wear it' }] : [{ id: 'case', label: 'See my case' }] }); });
    },
    act: (id) => { const m = wearable(j); if (id === 'wear' && m) { if (!store.get().owned.includes(m.id)) store.set({ owned: [...store.get().owned, m.id] }); store.dress(m.slot, { id: m.id, col: m.col }); later(0.3, () => { w.me.put([0.5, 1.4], 0); w.me.act('model', 2.6); w.busy = true; w.hidePins(true); w.focus = { at: new THREE.Vector3(w.me.x, 1.32, w.me.z), tall: 1.5, wide: 1.1, pitch: 6 }; later(2.7, () => { w.busy = false; w.hidePins(false); w.focus = null; }); sfx.sparkle(); fx.burst([w.me.x, 1.6, w.me.z + 0.1], { n: 20, cols: ['#ffffff', '#ffe9a8'] }); admire(w, p, ['s-wow', 's-avgem']); }); } else later(0.3, () => { w.use('mine'); }); },
  });
  p.on('make', () => c.open());
  p.each((dt) => {
    if (!piece) return; spin *= Math.exp(-dt * 2.2); turn += (spin + (c.state().phase === 'make' ? 0.55 : 1.2)) * dt; piece.rotation.y = twirl + (turn > 0 ? Math.sin(turn * 0.7) * 0.75 + (Math.abs(spin) > 1.2 ? turn : 0) : turn); pop = Math.min(1, pop + dt * 3); const e = 1 + Math.sin(pop * 7) * (1 - pop) * 0.3; piece.scale.setScalar(Math.max(0.01, Math.min(1, pop * 3)) * e);
    if ((glint -= dt) < 0) { glint = 0.5; fx.burst([STAND.x + (Math.random() - 0.5) * 0.26, STAND.y + 0.2 + Math.random() * 0.25, STAND.z + 0.14], { n: 1, up: 0.05, out: 0.02, fall: 0, size: 0.045, secs: 0.5, cols: ['#ffffff'] }); }
  });

  // ---------- small things ----------
  p.on('hats', () => w.sheet('shop', { slot: 'hat' })); p.on('counter', () => w.sheet('shop', { slot: 'jewelry' })); const tower = p.built.props.get('tower')!; p.on('shades', () => { sfx.whoosh(); play(0.7, (k) => { tower.rotation.y = k * k * (3 - 2 * k) * Math.PI * 2; }, () => w.sheet('shop', { slot: 'glasses' })); });
  const door = p.built.props.get('vault')!; const wheel = p.built.props.get('wheel')!; const hub = wheel.position.clone(); let busy = false; const swing = (a: number): void => { door.rotation.y = -a; wheel.position.set(door.position.x + Math.cos(a) * 0.92 + Math.sin(-a) * -0.25, hub.y, door.position.z + 0.25 * Math.cos(a) + Math.sin(a) * 0.92); wheel.rotation.y = -a; };
  p.on('vault', () => {
    if (busy) return; busy = true; sfx.shuffle(); play(0.9, (k) => { wheel.rotation.z = -k * k * (3 - 2 * k) * Math.PI * 2; }, () => { sfx.door(); play(0.9, (k) => swing(k * k * (3 - 2 * k) * 1.9), () => { sfx.sparkle(); fx.burst([-3.3, 1.2, -2.5], { n: 50, up: 2.2, out: 1.2, fall: 2.4, secs: 1.8, size: 0.07, cols: ['#ffd95e', '#ff8fb8', '#8fe0ff', '#cdb1ff', '#9be8cc'] }); w.me.act('cheer', 1.5); fx.secret('jewels-vault', [-3.3, 1.8, -2.3]); later(3.4, () => play(0.9, (k) => swing((1 - k * k * (3 - 2 * k)) * 1.9), () => { wheel.rotation.z = 0; sfx.drop(); busy = false; })); }); });
  });
  const scales = p.built.props.get('scales')!; let tip = 0; let way = 1; p.on('scales', () => { way = -way; tip = 1; sfx.ding(); w.say(w.me, [way > 0 ? 's-avgem' : 'heart'], 1.4); }); p.each((dt, t) => { tip = Math.max(0, tip - dt * 0.45); scales.rotation.z = Math.sin(t * 5) * 0.4 * tip * way + Math.sin(t) * 0.02; });
  const lamp = p.built.props.get('lamp')!; p.on('lamp', () => { sfx.sparkle(); fx.jump(lamp, 0.12); fx.burst([0.5, 2.9, 0], { n: 34, up: 0.4, out: 1.5, fall: 1.6, secs: 1.8, size: 0.07, cols: ['#ffffff', '#bfe9ff', '#ffc4dd'] }); });
  p.on('bell', () => { sfx.ding(); if (master && !w.busy) { master.act('wave', 1.6); w.say(master, ['heart', '!'], 1.6); } });
};
export default code;
