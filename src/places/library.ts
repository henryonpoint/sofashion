import type { PlaceCode } from '../world/world';
import { store } from '../store';
import { Play } from '../world/play';
import { Hall, heightAt } from '../world/library/hall';
import { Hud, Marks } from '../world/library/hud';
import { Desk } from '../world/library/desk';
import { Life } from '../world/library/life';
import { Secret } from '../world/library/secret';

/** The university library: a reading room under a painted dome. */
const code: PlaceCode = (w, p) => {
  p.ground(heightAt); const g = new Play(w, p); const hall = new Hall(store.get().season); p.built.root.add(hall.root); p.each((dt) => { const { season, time } = store.get(); hall.step(dt, season, time); }); p.leave(() => hall.dispose());
  const hud = new Hud(w); p.leave(() => hud.gone()); const life = new Life(g); const secret = new Secret(g, hall); const desk = new Desk(g, hud, hall, life);
  p.on('study', () => void desk.start(false)); p.on('night', () => void desk.start(true));
  const marks = new Marks(w, new Map((p.def.taps ?? []).filter((t) => t.icon).map((t) => [t.label, t.stand ?? [t.at[0], t.at[2]]])), { 'Look up': 1.7 }); p.each((dt) => marks.step(dt));
  p.on('out', () => { void w.go('campus.library'); }); p.on('shelf', () => secret.start(hud));
  if (import.meta.env.DEV) (window as unknown as { lib: unknown }).lib = { g, hall, hud, life, secret, desk };
};
export default code;
