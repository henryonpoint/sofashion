import * as THREE from 'three';
import map from '../data/roads/home.json';
import type { RoadMapDef } from '../game/roads';
import { resolveColor } from '../view/shapes';
import { Driving } from '../world/drive';
import { Land } from '../world/drive/land';
import { layRoads } from '../world/drive/road';
import { build, ground, WALKS } from '../world/drive/town/build';
import { around } from '../world/sky';
import { Folk } from '../world/drive/folk';
import { ducks, moo, musician, splashes, stars, turning } from '../world/drive/town/fun';
import { busMold, taxiMold, Traffic } from '../world/drive/traffic';
import { sfx } from '../audio/sfx';
import type { PlaceCode } from '../world/world';

const c = (n: string): string => resolveColor(n, []);
const code: PlaceCode = (w, p) => {
  const d = new Driving(w, p, map as unknown as RoadMapDef); const land = new Land(d.g, d.roads, { ground: ground(), bed: c('sand') }); around.open = [0.2, 0.7];
  layRoads(land, { road: c('road'), dash: '#fff6ec', line: '#efe6f2', curb: c('kerb'), walk: c('walk'), path: c('path'), rail: '#fff6ec', own: { avenue: { walk: '#f6d9e6' } } }, WALKS);
  const t = build(d, land); d.also((dt) => t.s.step(dt)); const folk = new Folk(d, land, { walks: WALKS });
  const cars = new Traffic(d, { routes: [[[60, 10], [262, -60], [216, -172], [60, -212], [-206, -178], [-312, -16], [-206, 90], [-90, 32]], [[-9, -100], [84, -140], [200, -145], [264, -70], [140, -62], [74, -26], [30, 10], [-3, -26]], [[-112, 116], [16, 78], [40, 10], [180, 23], [212, 78], [126, 134], [-58, 128]], [[-130, -4], [-90, 32], [-3, -26], [-56, -141]], [[-90, 32], [-206, 90], [-312, -16], [-206, -178], [60, -212], [216, -172], [262, -60], [60, 10]]], cars: [busMold(), taxiMold(), { kind: 'colette', col: '#7fd0e8' }, { kind: 'pickup', col: '#ff9d7a' }, { kind: 'camper', col: '#c9a5f5' }, { kind: 'mini', col: '#8fd9b0' }, { kind: 'riviera', col: '#ff8fb8' }] });
  if (import.meta.env.DEV) Object.assign(window, { cars, folk }); turning(d, t); ducks(d, [142, 131]); splashes(d); stars(d); musician(d, folk, land, t.music);
  // Two secrets: the tunnel answers the horn, and so do the cows.
  d.onHorn(() => {
    const { x, z } = d.s; const [tx, , tz] = t.tunnel; if (Math.hypot(x - tx, z - tz) < 19) { for (const k of [0.45, 0.95, 1.5]) d.g.later(k, () => sfx.ding()); d.g.later(1.7, () => { d.g.fx.burst([x + Math.sin(d.s.a) * 4, d.y(x, z) + 3, z + Math.cos(d.s.a) * 4], { n: 40, up: 2, out: 3 }); d.g.fx.secret('drive-echo', d.head()); }); }
    const cow = t.cows.reduce((a, b) => (Math.hypot(b[0] - x, b[1] - z) < Math.hypot(a[0] - x, a[1] - z) ? b : a)); if (Math.hypot(cow[0] - x, cow[1] - z) < 20) { [1, 1.26, 1.5].forEach((k, i) => d.g.later(0.5 + i * 0.55, () => { moo(k); const p = t.cows[i]!; d.w.say(new THREE.Vector3(p[0], d.y(...p) + 2.3, p[1]), [i === 2 ? 'heart' : 'music'], 1.2); })); d.g.later(2.2, () => d.g.fx.secret('drive-cows', [cow[0], d.y(...cow) + 2, cow[1]])); }
  });
};
export default code;
