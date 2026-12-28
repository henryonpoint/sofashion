// The French map to drive on. Two open spots, about 24 m across, are left free for things to do:
//   on the quay of the river       middle [118, 33], radius 12 (the road is on its south side, with the water behind it)
//   in the country, near the mill  middle [-294.5, 301], radius 12 (the road is on its east side)
import map from '../data/roads/france.json';
import type { RoadMapDef } from '../game/roads';
import { sfx } from '../audio/sfx';
import { store } from '../store';
import { world as light } from '../view/material';
import { resolveColor } from '../view/shapes';
import { Driving } from '../world/drive';
import { Land } from '../world/drive/land';
import { layRoads } from '../world/drive/road';
import { busMold, taxiMold, Traffic } from '../world/drive/traffic';
import { country, versailles } from '../world/france/drive-country';
import { Afar, farMesh, height, HILL, Scene } from '../world/france/drive-kit';
import { frenchLife, frenchPeople } from '../world/france/drive-life';
import { CHURCH, paris, TOWER } from '../world/france/drive-paris';
import { whiteChurch } from '../world/france/drive-pieces';
import { makeTower } from '../world/france/tower';
import type { PlaceCode } from '../world/world';

const c = (n: string): string => resolveColor(n, []);
/** The same drive, on hilly ground. */
class FrenchDrive extends Driving { override y(x: number, z: number): number { return height(x, z); } }
const code: PlaceCode = (w, p) => {
  const d = new FrenchDrive(w, p, map as unknown as RoadMapDef); d.roads.height = height; const { season } = store.get(); const g = d.g;
  if (import.meta.env.DEV) (window as unknown as { fr: Driving }).fr = d;
  // Around the arch everybody goes the same way.
  const ring = d.roads.nodes.map((n, i) => [n, i] as const).filter(([n]) => n.road === 'ring'); ring.forEach(([n, i], k) => { const next = ring[(k + 1) % ring.length]![1]; const back = ring[(k + ring.length - 1) % ring.length]![1]; void i; void next; n.to.splice(0, n.to.length, ...n.to.filter((q) => q !== back)); });
  const [grass, grass2] = [c('grass'), c('grass2')]; const pave = '#e6d8c2'; const slope = c('grass'); const field = season === 'winter' ? '#eeeaf0' : '#b7a98a';
  const ground = (x: number, z: number): string => { const h = Math.hypot(x - HILL.x, z - HILL.z); if (h < 90) return h < 32 ? '#e9dcc4' : slope; if (x < -62 || z > 236) return x < -322 && z < 346 && z > 144 && (x < -352 || z < 228) || x > -348 && x < -300 && z > 312 && z < 360 ? field : Math.hypot(x + 312, (z - 250) * 1.6) < 36 ? '#e6d5b0' : Math.sin(x * 0.05) + Math.sin(z * 0.043 + x * 0.02) > 0.2 ? grass2 : grass; return pave; };
  const land = new Land(g, d.roads, { ground, water: ['#a9dcd6', '#5fa9c4'], bed: '#d9c7a4' }); layRoads(land, { road: '#9f98a8', dash: '#fff6ec', line: '#efe6f2', curb: '#fbf1df', walk: '#eadfca', path: c('path'), rail: '#fff3dd', own: { country: { road: '#c9b8a4', line: '#e9dcc4', dash: '#efe2cc' }, palace: { road: '#b9aca6' }, hill: { road: '#b3a69f' } } });
  const s = new Scene(g, land, d.roads); if (import.meta.env.DEV) (window as unknown as { sc: Scene }).sc = s; country(s, season); versailles(s, season); paris(s, season, grass2); frenchPeople(s, season); s.done(); land.done();
  // The tower and the white church are seen from everywhere. They follow the camera, so they move last, just before the picture is drawn.
  const tower = makeTower(TOWER.h, { beam: true }); g.root.add(tower.group); p.leave(() => tower.dispose()); const afar = new Afar(w.cam); afar.add(tower.group, TOWER.x, 0, TOWER.z); afar.add(farMesh(g, whiteChurch().filter((q) => q.s === 'lathe' || Math.max(...q.d) > 2.5)), CHURCH.x, HILL.up + 0.4, CHURCH.z, 190);
  // Friendly cars in Paris only, both ways round: avenue, arch, boulevard, gardens. The country roads belong to sheep and geese.
  const loop: [number, number][] = [[202, -8], [137, -111], [150, -195], [340, -62], [280, 3]]; const cars = new Traffic(d, { routes: [loop, [...loop].reverse()], cars: [busMold('#3f9d8a'), taxiMold(), { kind: 'colette', col: '#7fd0e8' }, { kind: 'mini', col: '#e8636f' }] }); if (import.meta.env.DEV) Object.assign(window, { cars });
  // Should she and another car ever wait for each other, the other one goes on somewhere else on its round.
  let jam = 0; d.also((dt) => { const q = d.waiting ? cars.list.find((r) => Math.abs(r.v) < 0.2 && Math.hypot(r.x - d.s.x, r.z - d.s.z) < 9) : undefined; jam = q ? jam + dt : 0; if (q && jam > 8) { jam = 0; g.fx.burst([q.x, d.y(q.x, q.z) + 1.5, q.z], { n: 30, up: 2, cols: ['#ffd95e', '#fff3c4', '#ff8fb8'] }); q.s = (q.s + q.route.len / 2) % q.route.len; } });
  // A secret, found without letting go of the wheel.
  const secret = (id: string): void => { if (!store.once(`secret:${id}`)) return; store.earn(5, 1); sfx.star(); g.fx.burst(d.head(), { n: 30, up: 3, cols: ['#ffd95e', '#fff3c4', '#ff8fb8'] }); w.say(d.head(), ['star', 'coin'], 2.6); };
  w.scene.onBeforeRender = () => afar.step(); p.leave(() => { w.scene.onBeforeRender = () => { /* nothing */ }; }); const life = frenchLife(d, s, afar, season, tower, { etoile: () => secret('fr-etoile'), cat: () => secret('fr-balloon-cat') }); d.also((dt, t) => { s.step(d.s.x, d.s.z); land.step(d.s.x, d.s.z, store.get().time === 'night'); tower.step(dt); light.uHaze.value.set(60, 215, 0.96); life.step(dt, t); });
};
export default code;
