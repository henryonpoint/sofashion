import { Vector3 } from 'three';
import type { PlaceCode } from '../world/world';
import { store } from '../store';
import { Play } from '../world/play';
import { Hall, heightAt } from '../world/library/hall';
import { Hud, Marks } from '../world/library/hud';
import { Reader } from '../world/library/book';
import { VOLUMES } from '../world/library/volumes';
import { Dome } from '../world/library/dome';
import { Ladder } from '../world/library/ladder';
import { Desk } from '../world/library/desk';
import { Life } from '../world/library/life';
import { Secret } from '../world/library/secret';

/** The university library: a reading room under a painted dome. The 'lamp's, the 'globe', the 'fire', the 'lady' in the painting and a 'stroll' in the gallery are at home in src/world/library/life.ts. */
const code: PlaceCode = (w, p) => {
  p.ground(heightAt); const g = new Play(w, p); const hall = new Hall(store.get().season); p.built.root.add(hall.root); p.each((dt) => { const { season, time } = store.get(); hall.step(dt, season, time); }); p.leave(() => hall.dispose());
  const hud = new Hud(w); p.leave(() => hud.gone()); const life = new Life(g); const secret = new Secret(g, hall); const desk = new Desk(g, hud, hall, life);
  p.on('study', () => void desk.start(false)); p.on('night', () => void desk.start(true));
  const ladder = new Ladder(g, hud, life); p.on('ladder', () => ladder.start(false)); p.on('desk', () => ladder.start(true)); const dome = new Dome(g, hud, hall); p.on('dome', () => dome.start());
  /** The picture books, chosen by their covers. */
  let choosing = false; const reader = new Reader(g, hud, hall, () => choose()); const choose = (): void => { if (w.place !== p) return; choosing = true; const up = w.stage.canvas.clientHeight > w.stage.canvas.clientWidth; w.me.put([0.95, -3.7], 200); g.begin({ at: new Vector3(0, up ? 1.5 : 1.7, -4.4), tall: up ? 3.4 : 3.3, wide: 1.7, pitch: 7, ease: 4, clear: 3 }); hud.open(() => { choosing = false; hud.close(); g.end(); w.me.put([0, -3.5], 0); }); hud.say('x-lb-open', 'Pick a book'); hud.shelf(VOLUMES.map((v) => ({ pic: v.pic, label: v.name, tap: () => { if (choosing) { choosing = false; void reader.open(v); } } }))); w.grab = { down: () => true, drag: () => { /* only the covers */ }, up: () => { /* nothing */ }, tap: () => true }; };
  for (const a of ['read', 'catalog']) p.on(a, () => { if (!choosing && !reader.busy) choose(); });
  const marks = new Marks(w, new Map((p.def.taps ?? []).filter((t) => t.icon).map((t) => [t.label, t.stand ?? [t.at[0], t.at[2]]])), { 'Look up': 1.7 }); p.each((dt) => marks.step(dt));
  p.on('out', () => { void w.go('campus.library'); }); p.on('shelf', () => secret.start(hud));
  if (import.meta.env.DEV) (window as unknown as { lib: unknown }).lib = { g, hall, hud, life, secret, desk, reader, ladder, dome };
};
export default code;
