import * as THREE from 'three';
import { sfx, tone } from '../audio/sfx';
import { carDef, fitCar, myCar, type Car, type CarLook } from '../game/cars';
import { dressed, surprise, type Dress } from '../game/carlooks';
import { History } from '../game/commands';
import type { Part } from '../game/types';
import { store } from '../store';
import { buildProp } from '../view/build';
import { buildCar, type CarView } from '../view/cars';
import { drawCarsWith } from '../view/carpic';
import { CarHand, type HandStep } from '../world/cars/hand';
import { horn as honk } from '../audio/car';
import { CarStage, type Look } from '../world/cars/stage';
import { setOff } from '../world/drive/trip';
import { shop } from '../world/atelier';
import { Ctl, Play } from '../world/play';
import type { PlaceCode } from '../world/world';

export interface BenchState { car: Car; look: CarLook; undo: boolean; phase: 'edit' | 'spray' | 'wash'; spot: (typeof SPOT)[number]; can: string; step: HandStep; share: number; inside: boolean }
export const SPOT = ['hood', 'door', 'side', 'back'] as const;
/** The customizing bench, as the panel sees it. */
export interface Bench {
  get(): BenchState; sub(f: () => void): () => void;
  /** Change something. `live` while a finger is still dragging: undo waits for the end. */
  set(k: Partial<CarLook>, live?: boolean): void; keep(): void; undo(): void; surprise(): void; dress(d: Dress): void; see(at: Look): void; stick(k: (typeof SPOT)[number]): void; honk(): void; sit(): void; name(n: string): void;
  spray(c?: string): void; wash(): void; finish(): void; edit(): void; turn(): void; stop(): void;
}
const HUB: [number, number, number] = [0, 0.41, -0.6]; /** How a car stands when nobody turns it: long ones more across the room. */
const rest0 = (model: string): number => (carDef(model).size[0] > 5 ? 1.1 : 0.62); let song = 0; let wasOpen = false;

const code: PlaceCode = (w, p) => {
  const g = new Play(w, p); const s = shop(w, p); const { fx } = s; drawCarsWith(w.stage.renderer); const prop = (id: string): THREE.Object3D | undefined => p.built.props.get(id);
  const stage = new CarStage(g, w, HUB); stage.idle = false; stage.turn = 0.62; const plate = prop('plate'); const hist = new History<CarLook>(); let before: CarLook | null = null; let on = false;
  p.each((dt) => { if (plate) { plate.position.y = stage.hub.position.y - 0.05; plate.rotation.y = stage.hub.rotation.y; } if (radio > 0 && box) { radio -= dt; const t = radio * 11; box.scale.set(1 + Math.sin(t) * 0.03, 1 - Math.sin(t) * 0.05, 1); } });

  // ---- her cars: one on the lift, one by the road, the others as little models on the shelf ----
  let second: { id: string; key: string; v: CarView } | null = null; let toys: THREE.Group | null = null; let gift: THREE.Group | null = null; let shownKey = '';
  const free = (o: THREE.Object3D | null): void => { o?.traverse((m) => { if (m instanceof THREE.Mesh) m.geometry.dispose(); }); o?.removeFromParent(); };
  const toy = (c: Car, x: number): Part[] => { const { a, b } = c.look; const [l, h] = carDef(c.model).size; const k = 0.145; const L = l * k; const H = h * k; const up = carDef(c.model).kind === 'scooter'; return [{ s: 'box', d: [L, H * 0.45, 0.2], p: [x, 0.04, 0], c: a, r: 0.03 }, ...(up ? [] : [{ s: 'box', d: [L * 0.55, H * 0.5, 0.17], p: [x - L * 0.04, 0.04 + H * 0.4, 0], c: b, r: 0.035 } as Part, { s: 'box', d: [L * 0.42, H * 0.27, 0.176], p: [x - L * 0.04, 0.06 + H * 0.46, 0], c: '#bfeaff', r: 0.015 } as Part]), ...[-1, 1].map((q): Part => ({ s: 'cyl', d: [0.045, 0.22], p: [x + q * L * 0.3, -0.065, 0], e: [90, 0, 0], c: '#463a5c', n: 12 })), ...[-1, 1].map((q): Part => ({ s: 'cyl', d: [0.024, 0.23], p: [x + q * L * 0.3, -0.07, 0], e: [90, 0, 0], c: c.look.rim, n: 10 }))]; };
  const arrange = (first = false): void => {
    const save = store.get(); const mine = myCar(save); const key = JSON.stringify([save.cars.map((c) => [c.id, c.look]), mine?.id]); if (key === shownKey) return; shownKey = key;
    if (mine) { if (gift) { free(gift); gift = null; } if (stage.model && carOf !== mine.id) stage.clear(); carOf = mine.id; stage.turn = rest0(mine.model); stage.show(mine.model, mine.look, first ? 'still' : 'pop'); } else { stage.clear(); carOf = ''; gift ??= present(); }
    const rest = save.cars.filter((c) => c.id !== mine?.id); const n = rest.find((c) => carDef(c.model).size[0] < 5); /* A very long car waits on the shelf. */ const nk = n ? JSON.stringify([n.id, n.look]) : ''; if ((second?.key ?? '') !== nk) { second?.v.dispose(); p.untap('second'); second = null; if (n) { const v = buildCar(n.model, n.look); v.group.position.set(-4.95, 0, -1.85); v.group.rotation.y = 0.05; v.step(0, { v: 0, steer: 0 }); p.built.root.add(v.group); second = { id: n.id, key: nk, v }; const [l, h, wd] = v.size; p.tap({ id: 'second', label: n.name || carDef(n.model).name, icon: carDef(n.model).icon, at: [-4.95, 0, -1.85], box: [wd, h, l], stand: [-3.75, 0.2], face: 220, act: 'cars' }); } }
    free(toys); toys = null; const row: Part[] = []; let x = -1.6; for (const c of rest) { const q = carDef(c.model).size[0] * 0.145 + 0.1; if (c === n || x + q > 1.65) continue; row.push(...toy(c, x + q / 2)); x += q; } if (row.length) { toys = buildProp({ parts: row }); toys.position.set(-4.95, 3.5, -3.7); p.built.root.add(toys); }
  };
  let carOf = '';
  /** No car yet: a dream in chalk and a bow on the lift. */
  const present = (): THREE.Group => { const o = buildProp({ parts: [{ s: 'flat', d: [1.5, 1.36, 0.16], p: [0, 0.25, 0], shape: 'heart', c: '#ff8fb8', n: 5 }, { s: 'flat', d: [1.12, 1.0, 0.2], p: [0, 0.42, 0], shape: 'heart', c: '#ffd0df', n: 5 }, { s: 'torus', d: [0.13, 0.04], p: [0, 1.02, 0.14], c: 'gold', n: 18 }, { s: 'box', d: [0.07, 0.42, 0.05], p: [0, 0.5, 0.14], c: 'gold', r: 0.01 }, { s: 'box', d: [0.14, 0.055, 0.05], p: [0.07, 0.53, 0.14], c: 'gold', r: 0.01 }, { s: 'box', d: [0.11, 0.055, 0.05], p: [0.06, 0.63, 0.14], c: 'gold', r: 0.01 }] }); o.position.set(0, 0, 0); stage.hub.add(o); return o; };
  arrange(true); const off = store.sub(() => { if (!on) arrange(); }); p.leave(() => { off(); second?.v.dispose(); free(toys); free(gift); }); if (second) p.grid.block(-4.95, -1.85, 1.75, 3.2);

  // ---- the bench ----
  const none = fitCar({ id: 'car:1', model: 'mini', name: '', look: {} })!; const ctl = new Ctl<BenchState>({ car: none, look: none.look, undo: false, phase: 'edit', spot: 'door', can: '', step: 'done', share: 0, inside: false });
  const hand = new CarHand(g, stage, (step, share) => { ctl.set({ step, share }); if (step === 'done') { const { phase, car, look, can } = ctl.get(); if (phase === 'spray') { const n = { ...look, a: can }; hist.push(look); store.tuneCar(car.id, n); ctl.set({ look: n, undo: true }); } store.once(`car:${phase}`); w.me.act('cheer', 2.2); s.later(0.4, sfx.giggle); if (phase === 'wash') fx.secret('car-shine', [1.6, 1.7, 0.8]); } });
  const near = (): void => { w.me.put([3.95, 1.7], 245); };
  const open = (phase: BenchState['phase'] = 'edit'): void => {
    const car = myCar(store.get()); if (!car || on) { if (!car) { sfx.pop(); w.me.act('wave', 1); w.say(w.me, ['c-mini', 'question', 'heart'], 2.4); s.later(1.1, () => { if (w.place === p && !w.busy) void w.go('motors'); }); } return; }
    on = true; hist.clear(); before = null; w.hidePins(true); near(); ctl.set({ car, look: car.look, undo: false, phase: 'edit', step: 'done', share: 0, inside: false }); stage.rise = 0.12; tone(180, 260, 0.6, 0.04, 'triangle'); stage.see('all'); stage.grab((q) => { const t = stage.touch(q); if (t && wasOpen) bench.stick(stage.spot(t)); else { stage.bounce(); sfx.tap(); } }); w.sheet('carshop', bench); if (phase === 'spray') bench.spray(); if (phase === 'wash') bench.wash();
  };
  const put = (look: CarLook, bounce = false): void => { ctl.set({ look }); stage.restyle(look, bounce); };
  const save = (): void => { const { car, look } = ctl.get(); store.tuneCar(car.id, look); };
  const grabHand = (): void => { w.grab = { down: (q) => { hand.press(q); return true; }, drag: (q) => hand.move(q), up: () => hand.lift(), tap: () => true }; w.me.put([4.2, 1.4], 250); };
  const CANS = ['#ff7fa8', '#8fd6e6', '#ffd36b', '#9b86e8', '#8fc7a4', '#ff9d6b']; const bench: Bench = {
    get: ctl.get, sub: ctl.sub,
    set: (k, live = false) => { const { look } = ctl.get(); before ??= look; put({ ...look, ...k }, !live && !('a' in k || 'b' in k)); if (!live) bench.keep(); },
    keep: () => { const { look } = ctl.get(); if (before && JSON.stringify(before) !== JSON.stringify(look)) { hist.push(before); save(); } before = null; ctl.set({ undo: hist.canUndo }); },
    undo: () => { bench.keep(); const k = hist.undo(ctl.get().look); if (!k) return; sfx.undo(); put(k, true); save(); ctl.set({ undo: hist.canUndo }); },
    surprise: () => { bench.keep(); hist.push(ctl.get().look); sfx.shuffle(); put(surprise(ctl.get().look), true); save(); ctl.set({ undo: true }); stage.face(38); stage.vroom(); s.later(0.35, () => { sfx.sparkle(); fx.burst([0, 1.9, -0.4], { n: 26, up: 2.6, out: 2 }); }); w.me.act('cheer', 1.4); },
    dress: (d) => { bench.keep(); hist.push(ctl.get().look); sfx.sparkle(); put(dressed(ctl.get().look, d), true); save(); ctl.set({ undo: true }); stage.vroom(); },
    see: (at) => { if (stage.inside) { stage.out(); near(); ctl.set({ inside: false }); } stage.see(at); },
    stick: (spot) => { const { look } = ctl.get(); ctl.set({ spot }); stage.see(spot === 'side' ? 'side' : spot); const held = stuck; if (held && look.stickers[spot] !== held) { bench.set({ stickers: { ...look.stickers, [spot]: held } }); sfx.pop(); } else sfx.tap(); },
    honk: () => { honk(ctl.get().look.horn); stage.bounce(); }, name: (n) => { const { car } = ctl.get(); store.nameCar(car.id, n); ctl.set({ car: { ...car, name: n.trim().slice(0, 16) } }); },
    sit: () => { if (stage.inside) { stage.out(); near(); ctl.set({ inside: false }); stage.see('all'); sfx.pop(); return; } stage.face(30); stage.sit(); ctl.set({ inside: true }); stage.see('all', 5, false); sfx.drop(); },
    spray: (c) => { if (hand.step === 'done' && hand.on) hand.stop(); if (stage.inside) bench.sit(); bench.keep(); const { look } = ctl.get(); const can = c ?? CANS.find((q) => q !== look.a)!; ctl.set({ phase: 'spray', can, inside: false }); hand.spray({ ...look, a: can }, can); stage.see('all', 5, false); stage.face(66); if (w.focus) w.focus.tall *= 0.94; grabHand(); sfx.shake(); },
    wash: () => { if (stage.inside) bench.sit(); bench.keep(); ctl.set({ phase: 'wash', inside: false }); hand.wash(); stage.see('all', 5, false); stage.face(66); grabHand(); sfx.splash(); },
    finish: () => hand.finish(), turn: () => { sfx.whoosh(); stage.face(Math.round((stage.turn * 180 / Math.PI + 90) % 360)); },
    edit: () => { hand.stop(); stage.restyle(ctl.get().look); ctl.set({ phase: 'edit', step: 'done', share: 0 }); near(); stage.see('all'); stage.grab((q) => { const t = stage.touch(q); if (t && wasOpen) bench.stick(stage.spot(t)); else { stage.bounce(); sfx.tap(); } }); },
    stop: () => { if (!on) return; bench.keep(); on = false; hand.stop(); stage.restyle(ctl.get().look); const was = stage.inside; stage.out([1.9, 2.1], 0); if (!was) w.me.put([1.9, 2.1], 0); stage.rise = 0; stage.face(rest0(stage.model) * 180 / Math.PI); w.focus = null; w.grab = null; w.hidePins(false); arrange(); },
  };
  p.on('lift', () => open()); p.on('spray', () => open('spray')); p.on('wash', () => open('wash')); p.on('cars', () => { sfx.pop(); w.sheet('mycars'); });

  // ---- the people: Frankie keeps everything running ----
  p.on('drive', () => { if (!myCar(store.get())) { open(); return; } w.me.act('cheer', 0.8); sfx.whoosh(); s.later(0.5, () => setOff(w)); });

  // ---- little things ----
  const box = prop('radio'); let radio = 0; const SONGS = [[62, 66, 69, 74, 73, 69, 66, 69], [57, 60, 64, 67, 69, 67, 64, 60], [65, 69, 72, 76, 74, 72, 69, 67]];
  p.on('radio', () => { const l = SONGS[song++ % SONGS.length]!; radio = 4.6; sfx.tap(); for (let r = 0; r < 2; r++) l.forEach((m, i) => { const f = 440 * 2 ** ((m - 69) / 12); tone(f, f, 0.24, 0.07, 'triangle', r * 2.2 + i * 0.27); if (i % 2 === 0) tone(f / 4, f / 4, 0.2, 0.09, 'sine', r * 2.2 + i * 0.27); }); w.me.act('dance', 4.4); for (const q of p.people) if (!q.sitting) q.act('dance', 4); w.say(w.me, ['music', 'heart'], 2.4); });
  p.on('tools', () => { [523, 587, 659, 784, 880].forEach((f, i) => { tone(f * 2, f * 2, 0.5, 0.05, 'sine', i * 0.09); }); w.me.act('hold', 1); fx.burst([4.4, 2.4, -3.6], { n: 10, up: 0.5, out: 0.6, fall: 0.6, cols: ['#ffffff', '#fff1b8'] }); });
  p.on('fridge', () => { sfx.pop(); w.me.act('hold', 1.2); s.later(0.5, () => { sfx.bubbles(); fx.hold({ parts: [{ s: 'cyl', d: [0.036, 0.14, 0.03], p: [0, -0.07, 0], c: '#ffe27a', n: 12, g: 'glass' }, { s: 'cyl', d: [0.034, 0.1], p: [0, -0.065, 0], c: '#ffd84f', n: 12 }, { s: 'cyl', d: [0.006, 0.12], p: [0.01, 0.02, 0], e: [0, 0, -12], c: '#ff6a92', n: 5 }] }, 7); }); });
};
/** The sticker in her hand: a tap on another spot of the car puts it there too. */
let stuck: CarLook['stickers']['hood'] | undefined;
export const holdSticker = (k: typeof stuck, tab: boolean): void => { stuck = k; wasOpen = tab; };
export default code;
