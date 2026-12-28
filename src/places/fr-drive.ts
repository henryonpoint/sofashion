// The French map to drive on. Spots for things to do:
//   on the quay of the river       taken by the crêpe window: middle [106, 31], radius 9 (the road is on its south side). [118, 33] beside it is not free: a house stands there.
//   in the country, near the mill  still free: middle [-294.5, 301], radius 12, about 24 m across (the road is on its east side)
import type * as THREE from 'three';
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
import { Afar, farIron, farMesh, height, HILL, Scene } from '../world/france/drive-kit';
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
  const tower = makeTower(TOWER.h, { beam: true }); g.root.add(tower.group); p.leave(() => tower.dispose()); const afar = new Afar(w.cam); const iron = tower.group.children[0] as THREE.Mesh<THREE.BufferGeometry>; const full = iron.geometry; const light1 = g.keep(farIron(full)); afar.add(tower.group, TOWER.x, 0, TOWER.z, 0, 1, (far) => { iron.geometry = far ? light1 : full; /* It is the same from all four sides, and only its front is drawn. */ const a = Math.atan2(w.cam.position.x - TOWER.x, w.cam.position.z - TOWER.z); if (Math.abs(w.cam.position.x - TOWER.x) + Math.abs(w.cam.position.z - TOWER.z) > 26) tower.group.rotation.y = Math.round(a / (Math.PI / 2)) * Math.PI / 2; }); afar.add(farMesh(g, whiteChurch().filter((q) => q.s === 'lathe' || Math.max(...q.d) > 2.5)), CHURCH.x, HILL.up + 0.4, CHURCH.z, 190);
  // Friendly cars in Paris only, both ways round: avenue, arch, boulevard, gardens. The country roads belong to sheep and geese.
  const loop: [number, number][] = [[202, -8], [137, -111], [150, -195], [340, -62], [280, 3]]; const cars = new Traffic(d, { routes: [loop, [...loop].reverse()], cars: [busMold('#3f9d8a'), taxiMold(), { kind: 'colette', col: '#7fd0e8' }, { kind: 'mini', col: '#e8636f' }] }); if (import.meta.env.DEV) Object.assign(window, { cars });
  // Neighbors who wait far away for a ride are only drawn when she could see them.
  d.also(() => { for (const q of p.people) { const e = q.doll.group.matrixWorld.elements; q.doll.group.visible = Math.hypot(e[12]! - d.s.x, e[14]! - d.s.z) < 90; } });
  // A secret, found without letting go of the wheel.
  const secret = (id: string): void => { if (!store.once(`secret:${id}`)) return; store.earn(5, 1); sfx.star(); g.fx.burst(d.head(), { n: 30, up: 3, cols: ['#ffd95e', '#fff3c4', '#ff8fb8'] }); w.say(d.head(), ['star', 'coin'], 2.6); };
  w.scene.onBeforeRender = () => afar.step(); p.leave(() => { w.scene.onBeforeRender = () => { /* nothing */ }; }); const life = frenchLife(d, s, afar, season, tower, { etoile: () => secret('fr-etoile'), cat: () => secret('fr-balloon-cat') }); d.also((dt, t) => { s.step(d.s.x, d.s.z); land.step(d.s.x, d.s.z, store.get().time === 'night'); tower.step(dt); light.uHaze.value.set(60, 215, 0.96); life.step(dt, t); });
};
export default code;
