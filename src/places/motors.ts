import { sfx } from '../audio/sfx';
import { CARS, carDef, myCar, type Car, type CarLook } from '../game/cars';
import { missing, shades } from '../game/carlooks';
import { kit } from '../game/guys';
import type { Part } from '../game/types';
import { store } from '../store';
import { buildCar, type CarView } from '../view/cars';
import { drawCarsWith } from '../view/carpic';
import { bow, CarStage } from '../world/cars/stage';
import { setOff, trip } from '../world/drive/trip';
import { shop } from '../world/atelier';
import type { Person } from '../world/person';
import { Ctl, Play } from '../world/play';
import type { PlaceCode } from '../world/world';

export interface DealerState { /** Number of the model in the list. */ i: number; looks: CarLook[]; /** Which color. */ c: number; phase: 'browse' | 'keys'; car: Car | null; inside: boolean }
/** The car salon's turntable, as the buying panel sees it. */
export interface Dealer { get(): DealerState; sub(f: () => void): () => void; go(i: number): void; color(c: number): void; drive(): void; buy(): void; sit(): void; honk(): void; roof(): void; more(): void; home(): void; ride(): void; stop(): void }
const HUB: [number, number, number] = [0, 0.13, -0.35];
/** The model she looked at last, so it still stands there when she comes back from a test drive. */
let last = -1; let lastColor = 0; let visits = 0;
/** The dream cars stand in front at the first visit; later all the others get their turn. Never count on a model being there. */
const FIRST = ['riviera', 'comet', 'summit', 'mini'];
const ORDER = [...CARS].sort((a, b) => (FIRST.indexOf(a.id) + 1 || 9) - (FIRST.indexOf(b.id) + 1 || 9)); const at = (id: string): number => CARS.findIndex((c) => c.id === id); const long = (id: string): number => carDef(id).size[0];

const code: PlaceCode = (w, p) => {
  const g = new Play(w, p); const s = shop(w, p); const { fx } = s; drawCarsWith(w.stage.renderer); const back = trip.test?.model; const from = back && trip.back === 'motors' ? back : ''; trip.test = null; if (from) last = Math.max(0, at(from)); else { last = at(ORDER[visits % ORDER.length]!.id); lastColor = 0; }
  const ctl = new Ctl<DealerState>({ i: last, looks: shades(CARS[last]!.id), c: Math.min(lastColor, 3), phase: 'browse', car: null, inside: false }); let on = false; const look = (): CarLook => { const t = ctl.get(); return t.looks[t.c]!; };
  const stage = new CarStage(g, w, HUB); stage.show(CARS[last]!.id, look(), 'still'); const disc = p.built.props.get('table'); p.each(() => { if (disc) disc.rotation.y = stage.hub.rotation.y; });

  // ---- the cars around it: other ones at every visit ----
  const rest = ORDER.map((c) => c.id).filter((m) => m !== CARS[last]!.id); const small = rest.filter((m) => long(m) <= 3.6); const little = small[visits % Math.max(1, small.length)] ?? rest[0]!; const wide = rest.filter((m) => m !== little && long(m) <= 5); const beside = [0, 1].map((k) => wide[(visits * 2 + k) % wide.length] ?? little); visits++;
  const shown: { model: string; look: CarLook; v: CarView }[] = []; ([[beside[0]!, -6.5, 0.08, -1.6, 38, 0], [beside[1]!, 6.55, 0.08, -1.6, -36, 0], [little, 9.4, 0.08, 1.1, -52, 0]] as const).forEach(([model, x, y, z, ry, c]) => { const k = shades(model)[(c + visits - 1) % 4]!; const v = buildCar(model, k); v.group.position.set(x, y, z); v.group.rotation.y = ry * Math.PI / 180; v.step(0, { v: 0, steer: 0 }); p.built.root.add(v.group); shown.push({ model, look: k, v }); }); p.leave(() => { for (const q of shown) q.v.dispose(); });

  // ---- the people: Odile knows every car by its first name ----
  let odile: Person | null = null; const talk = (pics: string[], secs = 3): void => { if (odile) w.say(odile, pics, secs); };
  s.join({ skin: 9, hair: 4, hairCol: 1, fringe: 0, eyeCol: 1, liner: 1, blush: 1, lipCol: 3, lipFin: 2 }, kit(['metallic-shell:0', 'big-blazer:1', 'pleated-trousers:4', 'slingbacks:0', 'big-hoops:0']), [8.75, -1.35], 330, (q) => { odile = q; });
  s.join({ skin: 3, hair: 9, hairCol: 6, fringe: 1, eyeCol: 3 }, kit(['cozy-sweater:2', 'wide-trousers:0', 'high-tops:0']), [-4.9, 1.5], 230);
  const greet = (): void => { const q = odile; if (!q) return; q.face(w.me.x, w.me.z); q.act('wave', 1.6); talk(['hello', 'c-mini', 'heart']); };
  p.on('hello', () => { sfx.pop(); greet(); w.me.act('wave', 1.2); s.later(1.7, () => talk(['c-key', 'you', 'question'], 3)); });

  // ---- the turntable and the buying panel ----
  const put = (how: 'pop' | 'still' = 'pop'): void => { const t = ctl.get(); stage.show(CARS[t.i]!.id, look(), how); last = t.i; lastColor = t.c; if (on) stage.see('all', 5, false); };
  const open = (i = ctl.get().i, k?: CarLook): void => {
    if (on) return; on = true; const looks = shades(CARS[i]!.id); const c = k ? Math.max(0, looks.findIndex((q) => q.a === k.a)) : i === ctl.get().i ? ctl.get().c : 0; w.hidePins(true); w.me.put([3.75, 2.3], 235); ctl.set({ i, looks, c, phase: 'browse', car: null, inside: false }); put(); stage.see('all'); stage.grab(); if (odile) { odile.put([-3.6, 1.6], 50); odile.act('wave', 1.6); talk(['hello', 'heart'], 2.2); } w.sheet('carbuy', dealer);
  };
  let ribbon: ReturnType<typeof g.make> | null = null; let keys: ReturnType<typeof g.make> | null = null;
  const KEY: Part[] = [{ s: 'torus', d: [0.05, 0.016], p: [0, 0.02, 0], c: 'gold', n: 14 }, { s: 'box', d: [0.028, 0.16, 0.02], p: [0, -0.18, 0], c: 'gold', r: 0.004 }, { s: 'box', d: [0.05, 0.022, 0.02], p: [0.03, -0.17, 0], c: 'gold', r: 0.003 }, { s: 'box', d: [0.04, 0.022, 0.02], p: [0.025, -0.13, 0], c: 'gold', r: 0.003 }, { s: 'flat', d: [0.13, 0.12, 0.03], p: [0.08, -0.12, 0.01], shape: 'heart', c: '#ff5f93', n: 3 }];
  const tidy = (): void => { g.drop(ribbon); g.drop(keys); ribbon = keys = null; };
  const stop = (): void => { if (!on) return; on = false; tidy(); const was = stage.inside; stage.out([2.2, 2.85], 0); if (!was) w.me.put([2.2, 2.85], 0); w.me.doll.give(null); w.focus = null; w.grab = null; w.hidePins(false); ctl.set({ phase: 'browse', inside: false, car: null }); if (odile) odile.put([8.75, -1.35], 330); };
  const dealer: Dealer = {
    get: ctl.get, sub: ctl.sub, stop,
    go: (i) => { const n = (i + CARS.length) % CARS.length; if (n === ctl.get().i || ctl.get().phase !== 'browse') return; const looks = shades(CARS[n]!.id); sfx.whoosh(); if (stage.inside) { stage.out([3.75, 2.3], 235); } ctl.set({ i: n, looks, c: 0, inside: false }); put(); stage.see('all'); },
    color: (c) => { ctl.set({ c }); sfx.pop(); put(); stage.bounce(); },
    drive: () => { const t = ctl.get(); const m = CARS[t.i]!.id; const k = look(); stop(); sfx.pop(); setOff(w, { test: m, look: k, back: 'motors' }); },
    sit: () => { if (stage.inside) { stage.out([3.75, 2.3], 235); ctl.set({ inside: false }); stage.see('all'); sfx.pop(); return; } stage.face(32); stage.sit(); ctl.set({ inside: true }); stage.see('all', 5, false); sfx.drop(); sfx.giggle(); w.say(w.me, ['heart', 'c-mini'], 1.8); },
    honk: () => { stage.honk(); if (odile && Math.random() < 0.5) { odile.act('laugh', 1.4); talk(['laugh', 'heart'], 1.6); } fx.secret('motors-honk', [0, 2.1, 0.6]); },
    roof: () => { const t = ctl.get(); const k = { ...look(), down: !look().down }; ctl.set({ looks: t.looks.map((q) => ({ ...q, down: k.down })) }); sfx.whoosh(); stage.restyle(k); },
    buy: () => {
      const t = ctl.get(); if (t.phase !== 'browse') return; const d = CARS[t.i]!; const less = missing(d.price, store.get()); if (less) { sfx.tap(); if (odile) { odile.act('wave', 1.4); talk(['coin', 'heart', 'thumbs'], 2.4); } return; }
      const car = store.buyCar(d.id, look()); if (!car) { sfx.nope(); return; } if (!store.get().free) sfx.coin(); if (stage.inside) stage.out([3.75, 2.3], 235); ctl.set({ phase: 'keys', car, inside: false });
      // A ribbon, a bow, the key: the best minute of the day.
      stage.idle = false; const l = d.size[0]; const turn = l > 5 ? 50 : 28; const fz = Math.min(3.1, HUB[2] + l / 2 * Math.cos(turn * Math.PI / 180) + d.size[2] / 2 * Math.sin(turn * Math.PI / 180) + 0.35); stage.face(turn); stage.see('all', 4, false); w.focus!.tall += 0.9; w.focus!.wide! += 0.5; w.focus!.at.z += 0.6;  const up = 0.3; ribbon = g.make(bow(d.size), stage.car!.group); ribbon.scale.set(1, 0.01, 1); s.play(up, (k) => { if (ribbon) ribbon.scale.y = 0.01 + k * 0.99; }); sfx.ding(); w.me.put([1.0, fz], 330); w.me.act('cheer', 2.6); if (odile) { odile.put([-0.75, fz + 0.1], 88); odile.act('hold', 2.2); keys = g.make(KEY, null); odile.doll.give(keys); }
      s.later(0.5, () => { sfx.star(); stage.confetti(4); }); s.later(1.5, () => { if (!on || ctl.get().phase !== 'keys') return; odile?.doll.give(null); if (keys) w.me.doll.give(keys); w.me.face(HUB[0], 6); w.me.act('hold', 2.4); sfx.pick(); w.say(w.me, ['c-key', 'heart', 'heart'], 3); if (odile) { odile.act('cheer', 2.4); } stage.honk(); }); s.later(3.6, () => { if (on && ctl.get().phase === 'keys') { w.me.act('dance', 4); sfx.giggle(); } });
      fx.secret('first-car', [1.0, 1.9, 1.5]);
    },
    more: () => { tidy(); w.me.doll.give(null); stage.idle = true; w.me.put([3.75, 2.3], 235); if (odile) odile.put([-3.6, 1.6], 50); ctl.set({ phase: 'browse', car: null }); stage.see('all'); },
    home: () => { stop(); void w.go('garage'); }, ride: () => { stop(); setOff(w); },
  };
  p.on('table', () => open()); p.on('show', (t) => { const q = shown[Number(t.id.slice(4)) - 1]; if (q) open(CARS.findIndex((c) => c.id === q.model), q.look); });
  if (from) { w.me.put([2.2, 2.85], 200); s.later(0.6, () => { w.me.act('cheer', 1.8); w.say(w.me, [CARS[last]!.icon, 'heart', 'question'], 3); }); } else if (!myCar(store.get())) s.later(1.4, greet);

  // ---- little things ----
  p.on('coffee', () => { sfx.coffee(); w.me.act('hold', 1.2); fx.burst([-9.7, 1.4, -3.3], { n: 10, up: 0.7, out: 0.2, fall: -0.2, secs: 1.6, cols: ['#ffffff', '#fff3e8'], size: 0.09 }); s.later(1.3, () => { sfx.sparkle(); fx.hold({ parts: [{ s: 'cyl', d: [0.045, 0.075, 0.058], p: [0, -0.03, 0], c: '#f7c3d2', n: 14 }, { s: 'cyl', d: [0.05, 0.008], p: [0, 0.038, 0], c: '#8a5a3c', n: 14 }, { s: 'flat', d: [0.045, 0.04, 0.004], p: [0, 0.047, 0], e: [-90, 0, 0], shape: 'heart', c: '#fff6ec', n: 2 }] }, 6); }); });
};
export default code;
