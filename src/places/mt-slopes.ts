// The ski mountain at the foot of Lone Peak: cocoa at the hut, s'mores at the fire, skis and boards, a chairlift over the trees, the run down, a tubing hill, and in the green months a zip line and a flower trail up to a lookout.
import * as THREE from 'three';
import { sfx, tone } from '../audio/sfx';
import type { Part } from '../game/types';
import { store } from '../store';
import { mtFolk, type MtFolk } from '../world/montana/folk';
import { Air, type AirEnd } from '../world/montana/slopes/air';
import { buildings } from '../world/montana/slopes/build';
import { COLS, kit, Lend, LENS, PALS, Rider } from '../world/montana/slopes/gear';
import { base, path, walk } from '../world/montana/slopes/land';
import { Line } from '../world/montana/slopes/line';
import { Run, type RunEnd } from '../world/montana/slopes/run';
import { Fire } from '../world/montana/slopes/smores';
import { Tubing } from '../world/montana/slopes/tube';
import { BLOOMS, HERD, Wild } from '../world/montana/slopes/wild';
import { ground } from '../world/montana/slopes/land';
import { crowd } from '../world/atrium';
import type { Person } from '../world/person';
import { Play } from '../world/play';
import { C, Hud, night, O, S, snap, T, type Knob } from '../world/rides/kit';
import type { PlaceCode } from '../world/world';
import '../world/montana/slopes/hud.css';

class Bar extends Hud { constructor(host: HTMLElement) { super(host); this.el.classList.add('ms'); } under(o: HTMLElement): void { this.el.before(o); } }
/** A mug of cocoa with something nice on top. */
const cup = (top: 'cream' | 'minis' | 'mint', col: string): Part[] => [C(0.05, 0.095, 0, 0, 0, col, 14, { d: [0.044, 0.095, 0.05] }), O(0.028, 0.008, 0.062, 0.048, 0, col, 12), C(0.045, 0.006, 0, 0.086, 0, '#6b4028', 14), ...(top === 'cream' ? [S(0.042, 0.024, 0.042, 0, 0.1, 0, '#fffaf2', 10), S(0.03, 0.022, 0.03, 0.004, 0.122, 0, '#fffaf2', 9), S(0.014, 0.02, 0.014, 0, 0.146, 0, '#fffaf2', 7), S(0.005, 0.005, 0.005, 0.02, 0.125, 0.018, '#6b4028', 5), S(0.005, 0.005, 0.005, -0.012, 0.13, 0.02, '#6b4028', 5)] : top === 'minis' ? [0, 1, 2, 3, 4].map((i): Part => S(0.014, 0.012, 0.014, Math.sin(i * 1.26) * 0.024, 0.098 + (i % 2) * 0.008, Math.cos(i * 1.26) * 0.024, i % 2 ? '#ffd0dc' : '#fffaf2', 7)) : [S(0.04, 0.018, 0.04, 0, 0.096, 0, '#fffaf2', 10), T(0.007, [[0.012, 0.09, 0], [0.018, 0.17, 0], [0.034, 0.185, 0], [0.044, 0.165, 0]], '#e2445a', 3)])];

const code: PlaceCode = (w, p) => {
  const g = new Play(w, p); const hud = new Bar(w.pins.root.closest('#game') ?? document.body); p.leave(() => hud.gone()); const { season } = store.get(); const snow = season === 'winter' || season === 'spring'; const b = base(g); buildings(g, b.near); p.ground(walk); const line = new Line(g, b.near); const fire = new Fire(g); const wild = new Wild(g, b.near);
  const tall = (): boolean => w.stage.canvas.clientHeight > w.stage.canvas.clientWidth; const at = (x: number, y: number, z: number): THREE.Vector3 => new THREE.Vector3(x, y, z);
  // The path climbs to the lookout, so the picture climbs with her, and a tap finds the ground at any height.
  const V = p.def.view!; const first = [V.y!, V.portrait!.y!] as const; let up = 0; const lift = (k: number): void => { V.y = first[0] + k; V.portrait!.y = first[1] + k; }; lift(up = path(w.me.x)); const flat = w.floor.bind(w); w.floor = (q, y) => { if (y !== undefined) return flat(q, y); let f = flat(q, path(w.me.x)); for (let i = 0; i < 4 && f; i++) f = flat(q, path(f.x)); return f; }; p.leave(() => { lift(0); delete (w as Partial<typeof w>).floor; });
  let game = ''; let after: (() => void) | null = null; const start = (id: string, knobs: Knob[], leave: string, end: () => void): void => { game = id; w.busy = true; w.me.doll.give(null); w.hidePins(true); after = end; if (night() && w.focus && id !== 'smores') w.extraLamps.push({ at: w.focus.at.clone().add(at(0, 0.8, 1.9)), col: '#8f7759', r: 5.5 }); hud.show(knobs, { pic: 'ms-off', label: leave, tap: () => { sfx.pop(); stop(); } }); };
  // A second tap on the way out must not fall through to whatever stands behind the button.
  let calm = false; p.leave(() => { if (calm) w.busy = false; });
  const stop = (on = false): void => { if (!game) return; hud.hide(); game = ''; if (on) w.busy = false; else { calm = true; g.later(0.5, () => { calm = false; if (!game && !air.on && !run.on && !tubing.on) w.busy = false; }); } w.extraLamps.length = 0; g.end(); const f = after; after = null; f?.(); }; const free = (): boolean => !game && !air.on && !run.on && !tubing.on && !w.busy;
  const mates = (): Person[] => w.life.meeting.mates.map((m) => m.n.p).slice(0, 2); let spots: [number, number, number][] = []; const beside = (...l: [number, number, number][]): void => { spots = l; mates().forEach((q, i) => { const o = l[i]; if (o) { q.put([o[0], o[1]], o[2]); q.act('wave', 1.6); } }); };
  p.each(() => { if (!game) return; w.life.meeting.mates.slice(0, 2).forEach((m, i) => { m.own = 3; const o = spots[i]; if (!o || game === 'smores') return; const q = m.n.p; if (Math.hypot(q.x - o[0], q.z - o[1]) > 0.05) { const { pose } = q.doll; q.put([o[0], o[1]], o[2]); if (pose !== 'walk') q.doll.pose = pose; } else if (!q.walking) q.faceAngle(o[2]); }); });
  const gift = (id: string, coins = 10, stars = 1): void => { if (store.once(id)) store.earn(coins, stars); }; const show = (urls: string[]): void => { if (urls.length) w.sheet('mt-slopes', { urls }); };
  const pay = (n: number): boolean => { const s = store.get(); if (s.free) return true; if (s.coins < n) { sfx.nope(); w.say(w.me, ['coin', '?'], 1.8); return false; } store.set({ coins: s.coins - n }); sfx.coin(); return true; };
  /** Back on the ground here: she and whoever came along stand in a row. */
  const land = (x: number, z: number): void => { w.me.put([x, z], 0); mates().forEach((q, i) => q.put([x + (i ? 1.1 : -1.1), z + 0.2], 0)); };

  // ---------- up the mountain and down again ----------
  const lend = new Lend(w); p.leave(() => lend.back());
  const air = new Air(g, hud, b.far); const run = new Run(g, hud, b.far); const tubing = new Tubing(g, hud);
  const down = (torch: boolean, shots: string[]): void => run.start(torch, (e: RunEnd) => { const l = [...shots, ...e.photos].slice(-4); if (!e.down) { gift('mt:ski', 15, 2); } if (e.again) { down(torch, l); return; } lend.back(); land(-1, -2.4); show(l); });
  const zip = (shots: string[] = []): void => air.start('zip', (e: AirEnd) => { gift('mt:zip', 15, 2); land(-22.7, -0.4); w.me.act('cheer', 1.8); sfx.applause(); show([...shots, ...e.photos].slice(-4)); });
  const ride = (): void => { if (!free()) return; if (snow) lend.warm(); air.start('lift', (e: AirEnd) => { if (!e.top) { lend.back(); land(-10, -3.2); show(e.photos); return; } if (season === 'winter' || season === 'spring') { down(false, e.photos); return; } const l = e.photos; land(-58.6, -2.6); g.begin({ at: at(-58.6, path(-60) + (tall() ? 1.9 : 1.5), -3), tall: tall() ? 8.2 : 5.2, wide: 3.6, pitch: 4, clear: 14, ease: 5, far: 1500 }); spots = [[-59.7, -2.4, 14], [-57.4, -2.3, -14]]; start('top', [{ pic: 'ms-zip', label: 'Zip line', big: true, tap: () => { after = null; stop(true); zip(l); } }], 'Walk', () => { show(l); }); }); }; p.on('lift', ride);
  p.on('zip', () => { if (free()) zip(); });
  p.on('tube', () => { if (!free()) return; lend.warm(); tubing.start((l) => { lend.back(); gift('mt:tube', 10, 1); mates().forEach((q, i) => q.put([-22.7 + (i ? 1.2 : -1.2), -2.4], 0)); show(l); }); });

  // ---------- what she wears on her head and under her feet ----------
  let up2 = false; let model: Rider | null = null; let pals: Rider[] = []; const dressUp = (): void => { model?.off(); model = new Rider(g, w.me, kit, snow ? (kit.board ? 'board' : 'ski') : 'stand'); model.box.position.set(snow ? -0.75 : -0.6, 0, -3.35); model.box.rotation.y = snow ? (kit.board ? 0.5 : 0.3) : 0.1; model.deep = -0.5; g.fx.burst([-0.7, 0.3, -3.9], { n: 8, cols: [COLS[kit.col]!, '#fff3c4'], up: 2.2, out: 1.6 }); };
  p.on('gear', () => { if (!free()) return; sfx.pop(); if (snow) lend.warm(); w.me.halt(); w.me.doll.give(null); g.begin({ at: at(tall() ? -0.7 : -1.1, 0.72, -3.6), tall: tall() ? 5.3 : 3.7, wide: 2.3, pitch: 7, ease: 5 }); dressUp(); if (tall()) spots = []; pals = mates().map((q, i) => { const r = new Rider(g, q, PALS[i]!, snow ? (PALS[i]!.board ? 'board' : 'ski') : 'stand'); r.box.position.set(i ? 0.75 : -2.3, 0, -3.9); r.box.rotation.y = i ? -0.3 : 0.75; r.deep = -0.5; return r; });
    const next = (k: 'col' | 'hat' | 'lens', n: number) => (): void => { kit[k] = (kit[k] + 1) % n; sfx.pick(); dressUp(); };
    start('gear', [...(snow ? [{ pic: kit.board ? 'ms-ski' : 'ms-board', label: 'Switch', tap: (): void => { kit.board = !kit.board; sfx.whoosh(); dressUp(); } }] : []), { pic: 'ms-palette', label: snow ? 'Color' : 'Harness', tap: next('col', COLS.length) }, { pic: 'ms-helmet', label: 'Helmet', tap: next('hat', COLS.length) }, ...(snow ? [{ pic: 'ms-goggles', label: 'Goggles', tap: next('lens', LENS.length) }] : []), { pic: 'ms-chair', label: 'To the lift', big: true, tap: () => { up2 = true; stop(true); ride(); } }], 'Done', () => { if (!up2) lend.back(); up2 = false; model?.off(); model = null; for (const r of pals) r.off(); pals = []; land(-0.7, -3); }); });
  p.each(() => { if (game !== 'gear') return; model?.step(); for (const r of pals) r.step(); });

  // ---------- the fire ----------
  p.on('smores', () => { if (!free()) return; sfx.pop(); w.me.halt(); fire.open(w.life.meeting.board().slice(0, 2)); g.begin({ at: at(tall() ? 6.0 : 6.3, tall() ? 1.05 : 0.88, -3), tall: tall() ? 4.9 : 2.8, wide: mates().length ? 3.4 : 2.7, pitch: 9, ease: 5 }); w.grab = { down: () => { fire.press(true); return true; }, drag: () => {}, up: () => fire.press(false), tap: () => true };
    start('smores', fire.knobs((l) => { w.say(w.me, l, 2); const q = mates()[Math.floor(Math.random() * 2)]; if (q) g.later(1.2, () => w.say(q, ['ms-smore', 'heart'], 1.8)); }, () => gift('mt:smores', 10, 1)), 'All done', () => fire.close()); if (night()) w.extraLamps.push({ at: at(6.3, 1.1, -1.7), col: '#623c22', r: 5 }); });
  p.leave(() => { if (fire.on) fire.close(); });

  // ---------- cocoa ----------
  let sip = 0; let mug = 0; p.on('cocoa', () => { if (!free()) return; sfx.steam(); w.me.put([14.3, -3.35], 8); beside([13.1, -3.2, 22], [15.6, -3.25, -20]); g.begin({ at: at(14.4, tall() ? 1.25 : 1.4, -4), tall: tall() ? 4.3 : 2.9, wide: mates().length ? 3.5 : 2.1, pitch: 6, ease: 5 }); const drink = (top: 'cream' | 'minis' | 'mint', pic: string) => (): void => { if (performance.now() - sip < 900 || !pay(3)) return; sip = performance.now(); const col = ['#e2574c', '#3f8f8a', '#f0b84e', '#5f79b8'][mug++ % 4]!; g.fx.hold({ parts: cup(top, col), sc: 1.55 }, 16); g.fx.burst([14.05, 1.0, -3.0], { n: 2, up: 0.6, out: 0.1, fall: -0.1, size: 0.16, secs: 1.6, soft: true, cols: ['#ffffff'] }); g.later(1.1, () => sfx.munch()); w.say(w.me, [pic, 'heart'], 2); gift('ms:cocoa', 6, 1); const q = mates()[0]; if (q) g.later(1.4, () => w.say(q, ['ms-cocoa', 'heart'], 1.8)); };
    start('cocoa', [{ pic: 'ms-cream', label: 'Cream', tap: drink('cream', 'ms-cream') }, { pic: 'ms-minis', label: 'Mallows', tap: drink('minis', 'ms-minis') }, { pic: 'ms-mint', label: 'Mint', tap: drink('mint', 'ms-mint') }], 'All done', () => { w.me.put([14.2, -2.4]); }); });

  // ---------- the trail: four flowers, elk far away, a picture at the top ----------
  const find = (i: number) => (): void => { if (!free()) return; const o = wild.spots[i]; if (!o) return; const [pic] = BLOOMS[i]!; w.me.faceAngle(-30); g.fx.jump(o, 0.12); sfx.sparkle(); g.fx.burst([o.position.x, o.position.y + 0.6, o.position.z], { n: 14, up: 1.4, out: 0.8 }); w.say(w.me, [pic, 'heart'], 2.2); if (store.once(`ms:${pic}`)) { store.earn(3, 0); const n = BLOOMS.filter(([id]) => store.get().done.includes(`ms:${id}`)).length; if (n === BLOOMS.length) g.later(1.2, () => { gift('ms:blooms', 15, 2); sfx.star(); w.me.act('cheer', 2); w.say(w.me, BLOOMS.map(([id]) => id), 3); }); } };
  p.on('bloom0', find(0)); p.on('bloom1', find(1)); p.on('bloom2', find(2)); p.on('bloom3', find(3));
  const eyes = document.createElement('div'); eyes.className = 'ms-eyes'; eyes.hidden = true; hud.under(eyes); p.leave(() => eyes.remove()); let pan = 0; let tilt = 0; p.on('glasses', () => { if (!free()) return; sfx.pop(); pan = tilt = 0; wild.elks(true); eyes.hidden = false; const y = ground(HERD[0], HERD[2]); g.begin({ at: at(HERD[0], y + 1.3, HERD[2]), tall: tall() ? 9 : 5.6, wide: 6, pitch: 5, clear: 9, ease: 1e7, far: 1500 }); w.grab = { down: () => true, tap: () => true, up: () => {}, drag: (_q, dx, dy) => { pan = Math.max(-3, Math.min(3, pan - dx * 0.012)); tilt = Math.max(-0.4, Math.min(1.6, tilt + dy * 0.01)); } }; start('glasses', [], 'Done', () => { eyes.hidden = true; wild.elks(false); w.say(w.me, ['ms-elk', 'heart'], 2); }); g.later(0.8, () => gift('ms:elk', 5, 1)); });
  p.each((dt) => { if (game === 'glasses' && w.focus) { const k = Math.min(1, dt * 8); w.focus.at.x += (HERD[0] + pan - w.focus.at.x) * k; w.focus.at.y += (ground(HERD[0], HERD[2]) + 1.3 + tilt - w.focus.at.y) * k; } });
  let shots: string[] = []; let pose = 0; p.on('view', () => { if (!free()) return; sfx.pop(); shots = []; const x = -59.3; const y = path(-60); w.me.put([x, -3.5], 6); beside([x - 1.05, -3.3, 20], [x + 1.1, -3.3, -16]); g.begin({ at: at(x + 0.1, y + 1.55, -3.5), tall: tall() ? 7.2 : 5, wide: 3.4, pitch: 4, clear: 14, ease: 5, far: 1500 });
    start('view', [{ pic: 'ms-sun', label: 'Sunset', gone: () => store.get().time === 'sunset', tap: () => { sfx.sparkle(); w.setTime('sunset'); [392, 494, 587, 784].forEach((f, i) => tone(f, f, 1.6, 0.04, 'sine', i * 0.22)); } }, { pic: 'ms-pose', label: 'Pose', tap: () => { const l = ['cheer', 'wave', 'laugh', 'dance'] as const; const q = l[pose++ % 4]!; w.me.act(q, 6); mates().forEach((o, i) => o.act(l[(pose + i) % 4]!, 6)); sfx.giggle(); } }, { pic: 'camera', label: 'Photo', big: true, tap: () => { if (shots.length > 3) shots.shift(); shots.push(snap(w, { at: [x + 0.1, y + 1.75, -3.5], tall: 5.6, wide: 0, yaw: 0, pitch: 4, clear: 14 })); sfx.camera(); } }], 'All done', () => { w.me.put([x, -2.8]); show(shots); }); });

  p.each((dt, t) => {
    const away = air.on || run.on; b.near.visible = !away; fire.show(!away); line.step(dt, !away); fire.step(dt, t); air.step(dt, t); run.step(dt); tubing.step(dt, t); up += (path(w.me.x) - up) * (1 - Math.exp(-dt * 6)); lift(up);
    // The mountain is so far away that it hardly moves when she walks.
    if (!away) b.far.position.x = (w.focus?.at.x ?? w.me.x) * 0.86; if (game) { w.busy = true; hud.tick(); }
  });

  // ---------- who else is here ----------
  const list: Person[] = []; crowd(w, p, list, () => !air.on && !run.on); const who = (o: MtFolk, x: number, z: number, face: number, then?: (q: Person) => void): void => { const { look, outfit } = mtFolk(season, o); g.join(look, outfit, [x, z], face, (q) => { list.push(q); then?.(q); }); }; const spot = snow ? 'snow' : 'trail';
  who({ spot: 'town', guy: true }, 16.55, -3.6, -28); who({ spot }, 10.4, -1.9, 30); who({ spot, guy: true }, 2.2, -2.7, -24); who({ spot, guy: false, old: true }, 3.2, -2.4, -60); who({ spot }, -6.4, -3.4, 24); who({ spot, guy: true }, -13.9, -3.4, 30); who({ spot }, -26.4, -3.1, 26); who({ spot, guy: true, old: true }, -55.4, -1.2, -120);
  let turn = 9; p.each((dt) => { if ((turn -= dt) > 0 || !free() || list.length < 6) return; turn = 7 + Math.random() * 7; const q = list[[1, 4, 5, 6][Math.floor(Math.random() * 4)]!]; if (!q || q.walking || w.life.meeting.with.length > 1) return; q.go(p.grid, [Math.max(-34, Math.min(22, q.x + (Math.random() - 0.5) * 14)), 0.4 + Math.random() * 1.2]); });
};
export default code;
