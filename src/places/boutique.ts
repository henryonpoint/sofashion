import * as THREE from 'three';
import { sfx } from '../audio/sfx';
import { judge, same, surprise, THEMES, type Theme } from '../game/closet';
import { randomLook, START, type Look } from '../game/look';
import { ownClothes } from '../game/design';
import { CLOTHES, type Outfit, type Slot } from '../game/outfit';
import type { Spot2 } from '../game/types';
import { store } from '../store';
import type { StyleCtl } from '../ui/sheets/style';
import { Puffs } from '../view/bits';
import { Person } from '../world/person';
import type { PlaceCode } from '../world/world';

const DOOR: Spot2 = [3.7, -2.75]; const STAGE: Spot2 = [0.3, -1.75]; const DESK: Spot2 = [3.95, 0.35];
const code: PlaceCode = async (w, p) => {
  let gone = false; const puffs = new Puffs(); w.scene.add(puffs.group); const jobs: { left: number; all: number; f: ((k: number) => void) | null; end: () => void }[] = [];
  const play = (secs: number, f: ((k: number) => void) | null = null): Promise<void> => new Promise((end) => { jobs.push({ left: secs, all: secs, f, end }); });
  p.each((dt) => { puffs.update(dt); for (const j of [...jobs]) { j.left -= dt; j.f?.(Math.min(1, 1 - j.left / j.all)); if (j.left <= 0) { jobs.splice(jobs.indexOf(j), 1); j.end(); } } });
  p.leave(() => { gone = true; puffs.dispose(); });
  /** Walk somewhere. A walk that gets cut short still ends there, so nobody is ever left waiting. */
  const walk = async (q: Person, to: Spot2): Promise<void> => { let there = false; await Promise.race([new Promise<void>((r) => q.go(p.grid, to, () => { there = true; r(); })), play(7)]); if (!there && p.people.includes(q)) q.put(to, q.ry * 180 / Math.PI); };

  // The shop assistant keeps an eye on the till and says hello.
  const helper = w.add(await Person.sure({ ...START, skin: 1, hair: 5, tex: 1, hairCol: 16, fringe: 1, eye: 1, eyeCol: 3, mouth: 1, blush: 4, liner: 2 }, surprise(CLOTHES, { season: store.get().season }), 'helper'));
  if (gone) return; helper.put(DESK, -50); helper.doll.group.traverse((o) => { o.castShadow = false; }); setTimeout(() => { if (!gone && !w.busy) { helper.act('wave', 1.6); w.say(helper, ['heart'], 1.8); } }, 700);

  const open = (slot: Slot): void => { w.sheet('shop', { slot }); };
  p.on('bags', () => open('bag')); p.on('shoes', () => open('shoes')); p.on('shades', () => open('glasses'));
  p.on('twirl', () => { sfx.sparkle(); w.busy = true; const from = w.me.ry; void play(1.3, (k) => { w.me.ry = from + k * k * (3 - 2 * k) * Math.PI * 4; }).then(() => { w.busy = false; w.me.faceAngle(-20); w.me.act('cheer', 1.2); puffs.add('star', w.me.x, 1.5, w.me.z + 0.1, 8, 0.1); w.say(w.me, ['heart'], 1.6); }); });

  /* The fitting room: in she goes, the curtain closes, and out she comes in something else of her own. */
  p.on('fit', () => {
    void (async () => {
      const c = [p.built.props.get('curtain'), p.built.props.get('curtain2')]; if (w.busy) return; const draw = (k: number): void => { c.forEach((o, i) => { if (o) o.rotation.y = (i ? -1 : 1) * (1 - k * k * (3 - 2 * k)) * 56 * Math.PI / 180; }); }; w.busy = true; w.hidePins(true); w.focus = { at: new THREE.Vector3(w.me.x, 1.25, w.me.z), tall: 2.9, wide: 2, pitch: 14, clear: 1.6 }; sfx.shuffle(); w.me.faceAngle(0); await play(0.5, draw);
      const own = [...CLOTHES.filter((g) => store.has(g.id, g.price)), ...ownClothes(store.get().designs)]; const now = store.me.outfit; const saved = store.me.saved.filter((o) => !same(o, now)); let next: Outfit = saved.length && Math.random() < 0.5 ? saved[Math.floor(Math.random() * saved.length)]! : now;
      for (let i = 0; i < 8 && same(next, now); i++) next = surprise(own, { season: store.get().season }); for (let i = 0; i < 3; i++) { puffs.add('star', w.me.x, 2.2, w.me.z + 0.3, 5, 0.1); puffs.add('heart', w.me.x, 2.2, w.me.z + 0.3, 2, 0.1); sfx.pop(); await play(0.35); }
      store.outfit(next); await play(0.4); sfx.sparkle(); await play(0.5, (k) => draw(1 - k)); w.me.act('cheer', 1.6); w.say(w.me, ['curtain', 'heart'], 2); await play(1.8); w.focus = null; w.busy = false; w.hidePins(false);
    })();
  });

  /* ---------- Style a friend ---------- */
  let last = ''; let busy = false;
  p.on('style', () => { if (!busy) void style(); });
  async function style(): Promise<void> {
    busy = true; const t: Theme = [...THEMES].filter((x) => x.id !== last).sort(() => Math.random() - 0.5)[0]!; last = t.id; sfx.door();
    const look: Look = { ...randomLook(START), skin: Math.floor(Math.random() * 14), mouth: 0 }; const start = surprise(CLOTHES.filter((g) => !g.price), {}); const q = await Person.make(look, start).catch(() => null); if (!q) { busy = false; return; } if (gone) { q.doll.dispose(); return; } w.add(q); q.pace = 2.6; q.put(DOOR, 0);
    w.say(q, [t.pic, 'hanger'], 900); void w.me.go(p.grid, [1.5, -1.6], () => w.me.face(...STAGE)); await walk(q, STAGE); if (gone) return; q.faceAngle(0); w.me.halt(); w.me.face(...STAGE); q.act('wave', 1.2); w.say(q, [t.pic, '?'], 900); sfx.pop(); await play(0.6);
    const out = await new Promise<Outfit | null>((r) => { w.sheet('style', { who: q, look, start, done: r } satisfies StyleCtl); }); if (gone) return;
    if (out) {
      const j = judge(out, t); await play(0.15); w.busy = true; w.hidePins(true); w.focus = { at: new THREE.Vector3(1.02, 1.15, STAGE[1]), tall: 3, wide: 2.5, pitch: 22 }; sfx.shuffle(); w.say(q, [t.pic], 1.2); await play(1.2, (k) => { q.ry = k * k * (3 - 2 * k) * Math.PI * 4; }); q.faceAngle(0);
      if (j.funny) { q.act('laugh', 1.7); sfx.giggle(); w.say(q, [`w-${j.funny.slot}`, t.pic, 'laugh'], 2); await play(1.8); }
      else if (j.love.length) { q.act('dance', 1.6); sfx.pop(); w.say(q, [...new Set(j.love.map((g) => `w-${g.slot}`))].slice(0, 3).concat('heart'), 2); await play(1.7); }
      q.act('cheer', 1.6); for (let i = 0; i < j.hearts; i++) { sfx.pop(); puffs.add('heart', q.x - 0.3 + i * 0.3, 1.75, q.z + 0.2, 4, 0.16); await play(0.22); }
      sfx.star(); puffs.party(q.x, 1.4, q.z + 0.2, 30); store.earn(j.coins, 1); w.say(q, Array<string>(j.hearts).fill('heart'), 2.2); w.me.act('cheer', 1.8); w.say(w.me, ['coin', 'star'], 2.6); await play(2.2); w.focus = null; w.busy = false; w.hidePins(false);
    } else w.say(q, ['heart'], 1.6);
    await walk(q, DOOR); sfx.door(); if (p.people.includes(q)) w.remove(q); busy = false;
  }
};
export default code;
