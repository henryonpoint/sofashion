import { sfx, tone } from '../audio/sfx';
import { Class } from '../world/college/class';
import { foam, light } from '../world/college/science';
import { greet, staff } from '../world/college/staff';
import type { PlaceCode } from '../world/world';

/** The lab: foam on one bench, light on the other, and a tower of bubbles. */
const code: PlaceCode = (w, p) => {
  const c = new Class(w, p); p.on('class:foam', () => c.run('foam', foam)); p.on('class:light', () => c.run('light', light));
  staff(c, ['co-lab', [0.55, -1.9], 10], [['co-theo', [-3.5, -1.6], 60]]); greet(c, [['co-foam', 'heart'], ['co-light', 'star']]);
  const planets = p.built.props.get('planets'); p.each((dt) => { if (planets) planets.rotation.y += dt * 0.12; });
  let up = 0; let n = 0; p.on('pillar', () => { up = 1.6; sfx.bubbles(); }); p.each((dt) => { if (up <= 0) return; const was = up; up -= dt; if (Math.floor(was * 9) !== Math.floor(up * 9)) { const f = 420 * 2 ** ([0, 2, 4, 7, 9, 12][n++ % 6]! / 12); tone(f, f * 1.2, 0.18, 0.05); c.g.fx.burst([5.3 + (Math.random() - 0.5) * 0.3, 0.5 + (1.6 - up) * 1.4, -3.4], { n: 4, ring: true, up: 0.7, out: 0.12, fall: -0.3, size: 0.09, secs: 1.6, cols: ['#fff', '#aef0ff', '#ffc2e0'] }); } });
};
export default code;
