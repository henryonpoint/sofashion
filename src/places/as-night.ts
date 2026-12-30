import * as THREE from 'three';
import { sfx } from '../audio/sfx';
import { store } from '../store';
import { bayFolk, type Spot } from '../world/asia/folk';
import { bubbleTea } from '../world/asia/night/boba';
import { bunch } from '../world/asia/night/flowers';
import { bigBun, boba, dumplings, fruit, juice, mango, noodles } from '../world/asia/night/foods';
import { grill } from '../world/asia/night/grill';
import { crowd, evening, start, ST, Steam, TOP, treat } from '../world/asia/night/kit';
import { laneFolk } from '../world/asia/night/lane';
import { lanterns } from '../world/asia/night/lantern';
import { ownStall } from '../world/asia/night/stall';
import { table } from '../world/asia/night/table';
import { flames, wokOn } from '../world/asia/night/wok';
import type { Person } from '../world/person';
import { carryOn } from '../world/stairs';
import type { PlaceCode } from '../world/world';

const code: PlaceCode = (w, p) => {
  const k = start(w, p); const { g } = k; const { fx } = g; const season = store.get().season; carryOn(p, fx); const V = THREE.Vector3;

  // ---------- the same stalls: flowers and fruit by day, hot food from sunset on ----------
  const sets = ['day-a', 'day-b', 'eve-a', 'eve-b'].map((id) => ({ day: id.startsWith('day'), o: p.built.props.get(id) })); const EVE = ['satay', 'mango', 'buns', 'juice']; const swap = p.def.taps.filter((t) => EVE.includes(t.id) || t.id.startsWith('day-')); let was: boolean | null = null;
  p.each(() => { const day = !evening(); if (day === was || k.act) return; was = day; for (const s of sets) if (s.o) s.o.visible = s.day === day; for (const t of swap) if (t.id.startsWith('day-') === day) p.tap(t); else p.untap(t.id); });

  // ---------- steam, smoke and fire ----------
  const steam = new Steam(k); const fire = { up: 0.4 }; flames(k, -3.7, fire);
  for (const [x, z] of [[-21.05, ST + 0.2], [-20.0, ST + 0.2], [13.7, ST + 0.2]] as const) steam.from.push({ at: [x, TOP + 0.45, z], on: evening }); steam.from.push({ at: [-3.7, TOP + 0.5, ST + 0.2], k: 0.8 }, { at: [7.85, TOP + 0.3, ST + 0.2], on: evening, k: 0.8 }, { at: [-6.2, 2.3, -3.6], k: 1.3, up: 1.5 });

  // ---------- things to do ----------
  p.on('boba', bubbleTea(k, 4.6)); p.on('wok', wokOn(k, -3.7, fire)); p.on('stall', ownStall(k, 8.9)); p.on('lantern', lanterns(k, -11.9)); p.on('satay', grill(k, -15.4, steam)); p.on('seat', table(k));
  const bunches = new Map<number, () => void>(); p.on('flowers', (t) => { const x = t.at[0]; let f = bunches.get(x); if (!f) { f = bunch(k, x); bunches.set(x, f); } f(); });

  // ---------- people: somebody behind every counter, and friends out for the evening ----------
  const folk: Person[] = []; const keeper = new Map<string, Person>(); const keep = (id: string, x: number, guy: boolean, old = false): void => { const { look, outfit } = bayFolk(season, { spot: 'street', guy, old }); g.join(look, outfit, [x, ST - 0.42], 0, (q) => { keeper.set(id, q); folk.push(q); q.doll.pose = 'work'; let t = 2 + Math.random() * 4; p.each((dt) => { if (k.act || (t -= dt) > 0) return; t = 4 + Math.random() * 5; if (Math.hypot(w.me.x - q.x, w.me.z - q.z) < 3.2) q.act(Math.random() < 0.5 ? 'wave' : 'laugh', 1.4); else q.doll.pose = 'work'; }); }); };
  keep('buns', -20.3, false, true); keep('satay', -15.2, true); keep('wok', -3.5, true, true); keep('boba', 4.9, false); keep('mango', 13.3, false); keep('juice', 18.7, true);
  // She works at a counter herself: whoever stands there makes room.
  p.each(() => { const x = k.act ? w.me.x : null; for (const q of keeper.values()) { const near = x !== null && Math.abs(q.x - x) < 1.4 && Math.abs(w.me.z - q.z) < 0.4; if (q.doll.group.visible && near) q.doll.group.visible = false; } });
  const extra: Person[] = []; const away = new Set<Person>();
  /** Up and down their own stretch of the street, so that there is always somebody about. */
  const stroll = (spot: Spot, from: number, to: number, z: number, guy: boolean, old = false): void => { const { look, outfit } = bayFolk(season, { spot, guy, old }); const x0 = from + Math.random() * (to - from); g.join(look, outfit, [x0, z], 90, (q) => { folk.push(q); extra.push(q); if (extra.length <= w.life.meeting.mates.length) away.add(q); q.pace = old ? 0.9 : 1.15; let dir = Math.random() < 0.5 ? -1 : 1; let rest = 0; p.each((dt) => { if (q.walking || q.doll.pose === 'wave' || (rest -= dt) > 0) return; if (!k.act && Math.hypot(q.x - w.me.x, q.z - w.me.z) < 1.1 && Math.random() < 0.02) { q.face(w.me.x, w.me.z); q.act('wave', 1.6); return; } if (Math.random() < 0.18) { rest = 2 + Math.random() * 2; q.faceAngle((Math.random() - 0.5) * 60); return; } if (q.x > to) dir = -1; else if (q.x < from) dir = 1; q.go(p.grid, [q.x + dir * 2.6, z + (Math.random() - 0.5) * 0.4]); }); }); };
  stroll('night', -4, 3, -1.6, false); stroll('night', -3, 5, 1.7, true); stroll('night', -21, -9, 1.6, false, true); stroll('night', -16, -6, 0.6, true); stroll('night', 6, 15, 1.5, false); stroll('night', 13, 22, 0.8, true);
  // Two pairs sit and eat, one pair stands by the arch with their drinks.
  for (const x of [18.6, 6.9]) [-0.82, 0.82].forEach((dx, i) => { const { look, outfit } = bayFolk(season, { spot: 'night', guy: (i > 0) === (x > 10) }); g.join(look, outfit, [x + dx * 1.6, 0.2], 0, (q) => { folk.push(q); q.sit([x + dx, 0.48, -0.57], dx > 0 ? -52 : 52); let t = i * 2; p.each((dt) => { if ((t -= dt) > 0) return; t = 3 + Math.random() * 3; q.doll.pose = q.doll.pose === 'eat' ? 'sit' : 'eat'; }); }); const o = g.make(i ? noodles('egg') : dumplings()); o.position.set(x + (i ? 0.2 : -0.2), 0.745, -0.36); });
  [[-1.45, 58], [-0.85, -58]].forEach(([x, ry], i) => { const { look, outfit } = bayFolk(season, { spot: 'night', guy: i > 0 }); g.join(look, outfit, [x!, -2.75], ry!, (q) => { folk.push(q); q.doll.give(g.make(boba(i ? '#d9a271' : '#c79be0'), null)); q.doll.pose = 'hold'; let t = 3 + i * 2; p.each((dt) => { if ((t -= dt) > 0) return; t = 4 + Math.random() * 4; q.doll.pose = q.doll.pose === 'laugh' ? 'hold' : Math.random() < 0.4 ? 'laugh' : 'hold'; }); }); });
  laneFolk(k);
  // With two friends along the street has fewer others: they turn a corner where she cannot see it, and come back the same way.
  p.each(() => { const n = w.life.meeting.mates.length; extra.forEach((q, i) => { if (Math.abs(q.x - w.me.x) < 8) return; if (i < n) away.add(q); else away.delete(q); }); });
  crowd(k, folk, (q) => !away.has(q) && !(k.act && Math.abs(q.z - w.me.z) < 0.5 && Math.abs(q.x - w.me.x) < 1.4 && [...keeper.values()].includes(q)));

  // ---------- small treats from the other stalls, and the cat ----------
  const serve = (id: string, parts: () => ReturnType<typeof mango>, pic: string, secs = 8, sc = 1.2): void => { const q = keeper.get(id); if (q?.doll.group.visible) { q.act('hold', 1.2); w.say(q, [pic], 1.4); } sfx.pick(); g.later(0.45, () => { treat(k, parts, secs, sc); sfx.ding(); w.say(w.me, ['heart']); if (store.once(`as:${id}`)) store.earn(5); }); };
  let j = 0; p.on('mango', () => serve('mango', mango, 'ab-mango')); p.on('buns', () => serve('buns', bigBun, 'ab-buns', 8, 1.3)); p.on('juice', () => { const c = ['#ff8a3d', '#ff5f7a', '#ffd23d', '#a6d85f', '#b98bf0'][j++ % 5]!; serve('juice', () => juice(c), 'ab-lychee', 10); }); p.on('fruit', () => { const n = j++ % 5; serve(w.me.x < 16 ? 'mango' : 'juice', () => fruit(n), ['ab-orange', 'ab-melon', 'ab-mango', 'ab-fruit', 'ab-fruit'][n]!, 8, 1.25); });
  const cat = p.built.props.get('cat'); let tail = 0; p.on('cat', (t) => { tail = 2.2; sfx.meow(); g.later(0.6, () => sfx.purr()); fx.jump(cat, 0.14); w.me.face(t.at[0], t.at[2]); w.say(new V(t.at[0], t.at[1] + 0.8, t.at[2]), ['heart']); fx.secret('as-night-cat', fx.mid(t)); }); p.each((dt, t) => { tail = Math.max(0, tail - dt); if (cat) cat.rotation.z = Math.sin(t * (tail ? 7 : 1.2)) * (tail ? 0.06 : 0.018); });
};
export default code;
