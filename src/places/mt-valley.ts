// Bison valley: a wide golden valley full of wild animals. A path with a lookout, a safari in an old yellow bus, a long lens, an album, a picnic, and a canyon with a waterfall.
import { sfx, tone } from '../audio/sfx';
import type { Part } from '../game/types';
import { WILD } from '../game/wild';
import { kit } from '../game/guys';
import { store } from '../store';
import { crowd } from '../world/atrium';
import { Kit, upright, v3 } from '../world/campus/kit';
import { mtFolk } from '../world/montana/folk';
import { Bus, GUIDE } from '../world/montana/valley/bus';
import { BOX, camp, DECK, LENS, SCOPE, TABLE } from '../world/montana/valley/camp';
import { valley } from '../world/montana/valley/land';
import { Lens } from '../world/montana/valley/lens';
import { Valley } from '../world/montana/valley/wild';
import { season } from '../world/montana/nature';
import type { Person } from '../world/person';
import { B, C, S, snap, T } from '../world/rides/kit';
import type { PlaceCode } from '../world/world';

const SANDWICH: Part[] = [B(0.13, 0.03, 0.12, 0, 0, 0, '#e2b06c'), B(0.14, 0.018, 0.13, 0, 0.03, 0, '#7fb35a'), B(0.135, 0.016, 0.125, 0, 0.048, 0, '#e2675a'), B(0.13, 0.03, 0.12, 0, 0.064, 0, '#e9bf80')];
const LEMON: Part[] = [C(0.045, 0.13, 0, 0, 0, '#f4a3bf', 12, { d: [0.036, 0.13, 0.045] }), C(0.043, 0.008, 0, 0.125, 0, '#ffe3ee', 12), T(0.006, [[0, 0.05, 0], [0.035, 0.2, 0]], '#fffaf0', 0), S(0.014, 0.014, 0.014, -0.012, 0.13, 0.01, '#6f3f8f', 6)];
const SOUP: Part[] = [C(0.075, 0.06, 0, 0, 0, '#4f8f8a', 14, { d: [0.05, 0.06, 0.078] }), C(0.07, 0.008, 0, 0.05, 0, '#f0a35a', 14), S(0.012, 0.008, 0.012, 0.02, 0.058, 0.01, '#7fb35a', 6)];
const TOAST: Part[] = [B(0.13, 0.024, 0.12, 0, 0, 0, '#e2b06c'), B(0.115, 0.012, 0.105, 0, 0.024, 0, '#6f3f8f')];

const code: PlaceCode = (w, p) => {
  const k = new Kit(w, p); const { g, hud } = k; const host = w.pins.root.parentElement!; const v = valley(g); v.meadow.look(0, -27, 46); const wild = new Valley(g); const c = camp(g); const cold = season() === 'winter'; const lens = new Lens(g, wild, v.meadow, hud, host); const list: Person[] = []; let guide: Person | null = null; const pals = (): Person[] => w.life.meeting.mates.map((m) => m.n.p).slice(0, 2);
  if (import.meta.env.DEV) (window as unknown as Record<string, unknown>).mt = { wild, lens, k, bus: (): Bus => bus };
  { const q = p.def.taps.find((t) => t.id === 'bus'); if (q) q.icon = cold ? 'ma-coach' : 'ma-bus'; }
  const gift = (id: string, coins = 10, stars = 1): void => { if (store.once(id)) { store.earn(coins, stars); sfx.star(); } };
  wild.puff = (x, z) => g.fx.burst([x, wild.floor(x, z) + 0.1, z], { n: 14, up: 1.3, out: 0.9, fall: 2.6, size: 0.16, secs: 1.1, soft: true, cols: cold ? ['#ffffff', '#eaf3ff'] : ['#dcc889', '#c9b26c'] }); wild.ring = (x, z) => g.fx.burst([x, -4.2, z], { n: 12, up: 1.5, out: 0.7, fall: 4, size: 0.1, secs: 0.8, cols: ['#e6f7ff', '#ffffff'] });
  lens.shot = (id, now) => { if (id === 'bison' || id === 'calf') gift('mt:bison'); else if (id === 'bear') gift('mt:bear'); if (now) store.earn(3); if (WILD.every((q) => store.get().wild[q]) && store.once('mt:album')) { store.earn(60, 5); g.later(0.8, () => { sfx.star(); w.say(w.me, ['ma-album', 'heart'], 3); }); } };

  // ---------- long lens and scope ----------
  const peek = (at: readonly [number, number, number], round: boolean): void => { if (k.act || w.busy || bus.on || lens.on) return; w.busy = true; w.me.halt(); w.hidePins(true); lens.open({ eye: v3(at[0], at[1] + 0.35, -5.75), yaw: 0, range: 1.35, round, leave: 'Done', end: () => { void w.blink(() => { w.busy = false; w.focus = null; w.hidePins(false); }); } }); if (wild.ready) lens.next(); };
  p.on('scope', () => peek(SCOPE, true)); p.on('lens', () => peek(LENS, false));

  // ---------- the safari ----------
  const bus = new Bus(g, wild, lens, hud, (n) => { if (n > 0) gift('ma:bus', 15, 2); w.me.act('cheer', 1.6); if (lens.full) w.say(w.me, ['ma-album', `${lens.full}`], 2.4); }); p.on('bus', () => { if (!k.act && !w.busy) bus.start(guide); });

  // ---------- picnic ----------
  let open = 0; let want = 0; let away = 0; const home = v3(TABLE[0], TABLE[1] + 0.012, TABLE[2]); c.food.visible = false; const inBox = v3(BOX[0], 0.2, BOX[2]); let last = 0;
  const eat = (parts: Part[], pic: string) => (): void => { if (performance.now() - last < 900) return; last = performance.now(); g.fx.hold({ parts, sc: 1.4 }, 9); g.later(1.1, () => sfx.munch()); w.say(w.me, [pic, 'heart'], 1.9); pals().forEach((q, i) => g.later(1 + i * 0.6, () => { q.act('eat', 1.8); w.say(q, [pic], 1.5); })); gift('ma:picnic', 8, 1); };
  let lunch = false; const sat = new Map<Person, number>(); p.each(() => { if (lunch) k.guests.forEach((q, i) => { if (!sat.has(q) && !q.walking) { const s = i ? 1 : -1; sat.set(q, TABLE[0] + s * 0.95); q.put([TABLE[0] + s * 0.8, TABLE[2] - 0.76], 0); q.sit([TABLE[0] + s * 0.8, 0.47, TABLE[2] - 0.74], -s * 14); } }); });
  p.on('picnic', () => { const up = upright(); const ok = k.open({ view: { at: v3(TABLE[0] - (up ? 0 : 0.3), up ? 1.95 : 1.55, TABLE[2]), tall: up ? 6.4 : 4, wide: 3.1, pitch: 5, ease: 5, clear: 6, far: 1500 }, leave: 'Tidy up', pals: [[TABLE[0] - 1.35, TABLE[2] - 0.75, 20], [TABLE[0] + 1.35, TABLE[2] - 0.75, -20]], knobs: [{ pic: 'ma-sand', label: 'Sandwich', tap: eat(SANDWICH, 'ma-sand') }, { pic: cold ? 'ma-soup' : 'ma-lemon', label: cold ? 'Hot soup' : 'Lemonade', big: true, tap: eat(cold ? SOUP : LEMON, cold ? 'ma-soup' : 'ma-lemon') }, { pic: 'ma-jam', label: 'Jam toast', tap: eat(TOAST, 'ma-jam') }], end: () => { lunch = false; for (const [q, x] of sat) { q.stand(); q.put([x, -1.6], 0); } sat.clear(); g.fx.drop(); w.me.stand(); w.me.put([TABLE[0], -1.6], 0); want = 1; away = 0.001; sfx.whoosh(); } }); if (!ok) return; lunch = true; w.me.put([TABLE[0], TABLE[2] - 0.76], 0); w.me.sit([TABLE[0], 0.47, TABLE[2] - 0.74], 0); c.food.visible = true; c.food.position.copy(home); c.food.scale.setScalar(1); away = 0; want = 0; sfx.pop(); });
  p.each((dt) => { if (away > 0) { away = Math.min(1, away + dt / 0.9); c.food.position.lerpVectors(home, inBox, away); c.food.position.y += Math.sin(away * Math.PI) * 0.9; c.food.scale.setScalar(1 - away * 0.55); if (away >= 1) { away = 0; c.food.visible = false; want = 0; g.later(0.35, () => { sfx.door(); w.say(v3(BOX[0], 1.5, BOX[2]), ['ma-picnic', 'yes'], 1.6); }); } } open += (want - open) * Math.min(1, dt * 7); c.door.rotation.y = -open * 1.9; });

  // ---------- the great fall ----------
  let sun = 0.35; p.on('fall', () => { const up = upright(); sun = 0.35; const ok = k.open({ view: { at: v3(DECK[0] + (up ? 1.25 : 1.9), up ? 2.6 : 3.2, up ? -4.9 : -5.1), tall: 9, wide: up ? 4.1 : 9, yaw: up ? -3.5 : -4.5, pitch: up ? 19 : 17, ease: 4, clear: 9.5, far: 1500 }, pals: [[DECK[0] - (up ? 0.72 : 1.3), -4, 12], [DECK[0] + (up ? 0.98 : 1.4), -4, -12]], knobs: [{ pic: 'ma-fall', label: 'Rainbow', tap: () => { sun = Math.min(1.5, sun + 0.4); [523, 659, 784, 988].forEach((f, i) => tone(f, f, 0.6, 0.035, 'sine', i * 0.09)); w.me.act('cheer', 1.4); for (const q of pals()) q.act('cheer', 1.4); } }, { pic: 'camera', label: 'Photo', big: true, tap: () => { const f = w.focus!; const u = snap(w, { at: [DECK[0] + 1.5, 3.3, -5.2], tall: 8.6, yaw: f.yaw!, pitch: 17, clear: 9.5 }); sfx.camera(); hud.hide(); lens.show(u, 'fall', sun > 1, () => { if (k.act) k.knobs(k.act.knobs); }); gift('mt:fall'); } }, { pic: 'am-wave', label: 'Wave', tap: () => { w.me.act('wave', 1.8); for (const q of pals()) q.act('wave', 1.8); } }], end: () => { sun = 0.35; lens.hush(); w.me.put([DECK[0], -2.6], 0); } }); if (ok) { w.me.put([DECK[0] + (up ? 0.12 : 0), -4.05], 8); sfx.water(); } });

  let hello = 1.5; let said = false;
  p.each((dt, t) => {
    v.water.glow += (Math.max(sun, 0.35) - v.water.glow) * Math.min(1, dt); v.water.step(dt); wild.step(dt, t); c.step(dt, t); bus.step(dt); lens.tick(dt); if (!lens.on) v.meadow.look(bus.on ? w.focus!.at.x : w.me.x, bus.on ? w.focus!.at.z - 14 : -27, bus.on ? 40 : 46);
    if (guide && !bus.on && !guide.walking && Math.hypot(guide.x - GUIDE[0], guide.z - GUIDE[1]) > 0.5) guide.put(GUIDE, -8); if (guide && !bus.on && !k.act && (hello -= dt) < 0) { hello = 6 + Math.random() * 5; const d = Math.hypot(w.me.x - guide.x, w.me.z - guide.z); if (d < 9) { guide.act('wave', 2.2); if (!said) { said = true; w.say(guide, [cold ? 'ma-coach' : 'ma-bus', 'heart'], 2.8); } } }
  });

  // ---------- who else is here ----------
  crowd(w, p, list, (q) => !(bus.on && q !== guide) && !lens.on); p.each(() => { if (guide && bus.on) guide.doll.group.visible = true; }); const s = season(); const who = (o: Parameters<typeof mtFolk>[1], x: number, z: number, face: number, then?: (q: Person) => void): void => { const { look, outfit } = mtFolk(s, o); g.join(look, outfit, [x, z], face, (q) => { list.push(q); then?.(q); }); };
  { const { look } = mtFolk(s, { spot: 'trail', guy: false, old: false }); g.join(look, kit(cold ? ['turtleneck:0', 'puffer-coat:4', 'cargo-trousers:1', 'hiking-boots:0', 'earflap-hat:4'] : ['henley:0', 'quilted-vest:0', 'cargo-trousers:1', 'hiking-boots:0', 'bucket-hat:3']), GUIDE, -8, (q) => { guide = q; list.push(q); }); }
  who({ spot: 'trail', old: true }, 22.2, -4.1, -20, (q) => { g.later(3, () => q.act('phone', 3)); }); who({ spot: 'trail', guy: true }, 28.4, -4.0, 25); who({ spot: 'trail', guy: false }, 29.3, -3.9, -25); who({ spot: 'trail', guy: true, old: true }, -10.4, -4.1, 18);
};
export default code;
