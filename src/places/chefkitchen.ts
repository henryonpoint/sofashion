import * as THREE from 'three';
import * as snd from '../audio/chef';
import { sfx } from '../audio/sfx';
import { Brigade } from '../world/chef/brigade';
import { coat } from '../world/chef/coat';
import { diningView } from '../world/chef/view';
import { menuWall } from '../world/chef/wall';
import { Play } from '../world/play';
import { PLACES, type PlaceCode } from '../world/world';

const code: PlaceCode = (w, p) => {
  const g = new Play(w, p); const { fx } = g; const team = new Brigade(g, w); const dress = coat(w, p); g.later(0.8, dress.wear); g.later(2.5, dress.wear); // the page may dress her itself when the game opens here
  diningView(g); menuWall(g);

  // ---------- her jacket ----------
  p.on('dress', () => { void w.blink(() => { const on = dress.next(); w.me.faceAngle(0); w.me.act(on ? 'model' : 'cheer', 2); sfx.sparkle(); w.say(w.me, on ? ['x-ch-hat', 'heart'] : ['hanger', 'heart'], 1.7); fx.burst([w.me.x, 1.4, w.me.z], { n: 22, up: 1.5, out: 1, cols: ['#e0b45c', '#fffdf8', '#2f6a5e', '#f3c6cb'] }); if (on) g.later(1, () => team.yes()); }); });

  // ---------- the pantry changes its colors ----------
  p.on('out', () => { for (const i of [0, 1]) { const d = p.built.props.get(`door${i}`); if (d) { let t = 0; p.each((dt) => { t += dt; d.rotation.y = (i ? 1 : -1) * Math.sin(Math.min(1, t * 2) * Math.PI) * 0.9 * Math.exp(-t); }); } } sfx.door(); w.go(PLACES.includes('comet') ? 'comet.kitchen' : 'park'); });
  void THREE; void snd;
};
export default code;
