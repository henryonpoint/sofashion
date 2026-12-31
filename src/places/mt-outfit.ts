import { sfx, tone } from '../audio/sfx';
import { store } from '../store';
import { mtFolk } from '../world/montana/folk';
import { Game } from '../world/montana/village/game';
import { glass } from '../world/montana/village/glass';
import { shop } from '../world/montana/village/shop';
import { Play } from '../world/play';
import { B, C } from '../world/rides/kit';
import type { PlaceCode } from '../world/world';

/** The boot shop: try boots on, shape a hat with steam, look for a jacket, and see it all in the big mirror. */
const code: PlaceCode = (w, p) => {
  const g = new Play(w, p); const game = new Game(g); game.lit = false; glass(g, 2.07, 0.24, 0.98, 2.14, -2.79); const s = shop(g, game); const { season, time } = store.get();
  if (time !== 'day') { const c = time === 'night' ? '#33437a' : '#f2b79a'; g.make([...[-0.195, 0.195].flatMap((x) => [1.04, 1.52].map((y) => B(0.33, 0.44, 0.006, -3.9 + x, y, -2.756, c, { g: 'glow' }))), ...[2.07, 3.76].map((x) => C(0.238, 0.006, x, 3.6, -2.812, c, 20, { g: 'glow', e: [90, 0, 0] }))]); }
  p.on('boots', s.boots); p.on('hats', s.hats); p.on('mirror', s.mirror);
  p.on('coats', () => { if (game.id) return; sfx.brush(); g.fx.jump(p.built.props.get('rail'), 0.03); g.later(0.25, () => w.sheet('shop', { slot: 'coat', style: 'cozy' })); });
  p.on('stove', () => { w.me.face(-4.3, -0.55); w.me.act('work', 1.6); tone(90, 70, 0.4, 0.06, 'triangle'); sfx.steam(); g.fx.burst([-4.18, 1.05, -0.4], { n: 8, up: 0.8, out: 0.2, fall: -0.2, size: 0.09, secs: 1.4, soft: true, cols: ['#ffffff'] }); g.later(0.9, () => w.say(w.me, ['t-fire', 'heart'], 2)); });
  // Whoever works here helps, and somebody else is looking around.
  const help = mtFolk(season, { spot: 'ranch', guy: true, chance: () => 0.42 }); delete help.outfit.hat; g.join(help.look, help.outfit, [4.2, -1.6], -34, (q) => { g.later(0.9, () => { q.act('wave', 1.6); w.say(q, ['mt-boot', 'heart'], 2); }); });
  const guest = mtFolk(season, { spot: 'town', old: true }); g.join(guest.look, guest.outfit, [-1.0, -1.45], 168, () => { /* looks at the boots */ });
};
export default code;
