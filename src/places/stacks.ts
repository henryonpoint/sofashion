import type { PlaceCode } from '../world/world';
import { Play } from '../world/play';
import { Hud } from '../world/library/hud';
import { Study } from '../world/library/study';

/** The round study behind the shelf: 'planets', 'scope', 'map' and 'chest' are at home in src/world/library/study.ts. */
const code: PlaceCode = (w, p) => {
  const g = new Play(w, p); const hud = new Hud(w); p.leave(() => hud.gone()); const study = new Study(g, hud); p.on('out', () => { void w.go('library.stacks'); });
  if (import.meta.env.DEV) (window as unknown as { lib: unknown }).lib = { g, hud, study };
};
export default code;
