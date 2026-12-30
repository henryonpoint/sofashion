import { tone } from '../../audio/sfx';
import { store } from '../../store';
import type { Place, World } from '../world';
import { Animals } from './animals';
import { Crew } from './crew';
import { fair } from './fair';
import { Kit } from './kit';
import { pile } from './pile';
import { photo, picnic, snowman, treats } from './social';
import { frisbee, snowballs } from './throws';

/** Four soft bells from the tower: a little tune of its own, then the same again further down. */
export function bells(vol = 1): void { [76, 72, 74, 67, 67, 74, 76, 72].forEach((n, i) => { const f = 440 * 2 ** ((n - 81) / 12); const at = i * 0.62 + (i > 3 ? 0.7 : 0); for (const [m, v, l] of [[1, 0.05, 2.6], [2.01, 0.022, 1.7], [2.76, 0.012, 1.1], [0.5, 0.028, 3.0]] as const) tone(f * m, f * m * 0.999, l, v * vol, 'sine', at); }); }
/** Life on the grounds of Maple Hill. Everything here is loaded a moment after she has arrived. */
export function start(w: World, p: Place): void {
  const { season } = store.get(); const k = new Kit(w, p); const crew = new Crew(w, p, season); const zoo = new Animals(k, crew, season); const cold = season === 'winter';
  if (season === 'autumn' || cold) pile(k, crew, zoo, cold); if (cold) { snowballs(k, crew); snowman(k, crew); } else { frisbee(k, crew); picnic(k, crew); } fair(k, crew); treats(k, crew); photo(k, crew);
  let next = 14; p.each((dt) => { if ((next -= dt) > 0) return; next = 95; if (!k.act) bells(Math.max(0.25, 1 - Math.abs(w.me.x) / 40)); }); p.on('bells', () => { bells(1); next = 95; w.say(w.me, ['cu-hall', 's-notes'], 1.8); });
}
