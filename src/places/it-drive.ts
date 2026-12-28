// The coast road in Italy.
import type * as THREE from 'three';
import { sfx } from '../audio/sfx';
import map from '../data/roads/italy.json';
import { store } from '../store';
import { world as light } from '../view/material';
import { resolveColor } from '../view/shapes';
import { Driving } from '../world/drive';
import type { Land } from '../world/drive/land';
import { layRoads } from '../world/drive/road';
import { trip } from '../world/drive/trip';
import { Italy } from '../world/italy/build';
import { Coast, type CoastMap } from '../world/italy/land';
import { life } from '../world/italy/life';
import { Sea } from '../world/italy/sea';
import { around } from '../world/sky';
import type { PlaceCode } from '../world/world';

const D = 180 / Math.PI;
/** Where the sun and the moon stand, over the sea: high in the south-east by day, low in the west at sunset. */
const SUN = { day: [0.42, 0.62, 0.66], sunset: [-0.86, 0.34, 0.5], night: [0.1, 0.62, 0.78] } as const;
let hill: (x: number, z: number) => number = () => 0;
class CoastDrive extends Driving { override y(x: number, z: number): number { return hill(x, z); } }
const code: PlaceCode = (w, p) => {
  // Straight from the map: her own car, from the village.
  if (trip.from !== 'it-village' && trip.from !== 'villa') Object.assign(trip, { from: 'it-village', to: '', test: null, back: '' });
  const def = map as unknown as CoastMap; hill = () => 20; const d = new CoastDrive(w, p, def); const g = d.g; const c = (n: string): string => resolveColor(n, []);
  const coast = new Coast(g, d.roads, def, { grass: c('grass'), grass2: c('grass2'), dry: '#d3cd8f' }); hill = (x, z) => coast.y(x, z); d.roads.height = hill; coast.build();
  coast.lay(() => layRoads(coast as unknown as Land, { road: '#a59aa6', dash: '#fff3dd', line: '#fbeed8', curb: '#f4e6cc', walk: '#ecd9b8', path: '#e2d0aa', rail: '#fff1d8' })); const sea = new Sea(g, coast); const it = new Italy(d, coast); it.done(); if (import.meta.env.DEV) Object.assign(window, { it, coast });
  // A secret, found without letting go of the wheel.
  const secret = (id: string, at: THREE.Vector3): void => { if (!store.once(`secret:${id}`)) return; store.earn(5, 1); sfx.star(); g.fx.burst(d.head(), { n: 30, up: 3, cols: ['#ffd95e', '#fff3c4', '#ff8fb8'] }); w.say(at.setY(at.y + 0.6), ['star', 'coin'], 2.6); };
  const move = life(d, it, { cat: (at) => secret('it-cat', at), bells: (at) => secret('it-bells', at) }); const was = light.uSun.value.clone(); p.leave(() => { light.uSun.value.copy(was); around.open = [2, 2]; around.mid = 0; }); around.open = [-1, 2]; around.mid = 180;
  d.also((dt, t) => { const { time } = store.get(); const s = SUN[time]; light.uSun.value.set(s[0], s[1], s[2]).normalize(); around.sun = Math.atan2(-s[0], -s[2]) * D; sea.step(t, time, [s[0], s[2]]); if (w.focus) w.focus.far = 3200; light.uHaze.value.set(110, 620, 0.8); move(dt, t); it.step(dt); });
};
export default code;
