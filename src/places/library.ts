import { Vector3 } from 'three';
import type { PlaceCode } from '../world/world';
import { store } from '../store';
import { Play } from '../world/play';
import { asked } from '../world/library/ask';
import { Hall, heightAt } from '../world/library/hall';
import { Hud, Marks } from '../world/library/hud';
import { Reader, type Nook } from '../world/library/book';
import { VOLUMES } from '../world/library/volumes';
import { Dome } from '../world/library/dome';
import { Ladder } from '../world/library/ladder';
import { Desk } from '../world/library/desk';
import { Club } from '../world/library/club';
import { Counter, Returns } from '../world/library/loan';
import { Life } from '../world/library/life';
import { Secret } from '../world/library/secret';

/** The university library: a reading room under a painted dome. The 'lamp's, the 'globe', the 'fire', the 'lady' in the painting and a 'stroll' in the gallery are at home in src/world/library/life.ts. */
const code: PlaceCode = (w, p) => {
  p.ground(heightAt); const g = new Play(w, p); const hall = new Hall(store.get().season); p.built.root.add(hall.root); p.each((dt) => { const { season, time } = store.get(); hall.step(dt, season, time); }); p.leave(() => hall.dispose());
  const hud = new Hud(w); p.leave(() => hud.gone()); const life = new Life(g); const secret = new Secret(g, hall); const desk = new Desk(g, hud, hall, life);
  p.on('study', () => void desk.start(false)); p.on('night', () => void desk.start(true));
  const ladder = new Ladder(g, hud, life); p.on('ladder', () => ladder.start(false)); p.on('desk', () => ladder.start(true)); const counter = new Counter(g, hud, life); p.on('borrow', () => counter.start()); const returns = new Returns(g, hud, life); p.on('back', () => returns.start()); const club = new Club(g, hud, life); p.on('club', () => club.start()); const dome = new Dome(g, hud, hall); p.on('dome', () => dome.start());
  /** The picture books, chosen by their covers. */
  let choosing = false; const stand: Nook = { at: [0, 1.005, -4.33], tilt: 24 * Math.PI / 180, begin: () => { hall.shafts = false; w.me.put([-1.15, -3.5], 150); }, end: () => { hall.shafts = true; w.me.put([0, -3.5], 0); }, look: (low, up) => (low ? { at: new Vector3(0, 1.1, -4.35), tall: up ? 1.5 : 0.92, wide: 1.02, pitch: 36, ease: 4, clear: 1.4 } : { at: new Vector3(0, up ? 0.99 : 0.985, -4.33), tall: up ? 1.4 : 0.74, wide: 0.98, pitch: 63, ease: 4, clear: 1.4 }) };
  const reader = new Reader(g, hud, stand, () => choose()); const choose = (): void => { if (w.place !== p) return; choosing = true; const up = w.stage.canvas.clientHeight > w.stage.canvas.clientWidth; w.me.put([0.62, -3.6], -10); const y = heightAt(0.62, -3.6); g.begin({ at: new Vector3(0.25, y + (up ? 0.72 : 1.02), -3.9), tall: up ? 3.3 : 2.2, wide: 1.5, pitch: 7, ease: 4, clear: 3 }); hud.open(() => { choosing = false; hud.close(); g.end(); w.me.put([0, -3.5], 0); }); hud.say('x-lb-open', 'Pick a book'); hud.shelf(VOLUMES.map((v) => ({ pic: v.pic, label: v.name, tap: () => { if (choosing) { choosing = false; void reader.open(v); } } }))); w.grab = { down: () => true, drag: () => { /* only the covers */ }, up: () => { /* nothing */ }, tap: () => true }; };
  for (const a of ['read', 'catalog']) p.on(a, () => { if (!choosing && !reader.busy) choose(); });
  // The noticeboard on the lawn can send her here for one thing. The club waits a moment for the readers and her friends.
  const first = asked(); if (first) { let tries = 0; const go = (): void => { if (w.place !== p || w.focus) return; if (w.busy || (first === 'club' && life.readers.length < 2 && tries++ < 20)) { g.later(0.3, go); return; } if (first === 'club') club.start(); else counter.start(); }; g.later(0.6, go); }
  const marks = new Marks(w, new Map((p.def.taps ?? []).filter((t) => t.icon).map((t) => [t.label, t.stand ?? [t.at[0], t.at[2]]])), { 'Look up': 1.7 }); p.each((dt) => marks.step(dt));
  p.on('out', () => { void w.go('campus.library'); }); p.on('shelf', () => secret.start(hud));
  if (import.meta.env.DEV) (window as unknown as { lib: unknown }).lib = { g, hall, hud, life, secret, desk, reader, ladder, dome, counter, returns, club };
};
export default code;
