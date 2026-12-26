import * as THREE from 'three';
import { sfx } from '../audio/sfx';
import bath from '../data/rooms/cottage-bath.json';
import bed from '../data/rooms/cottage-bed.json';
import garden from '../data/rooms/cottage-garden.json';
import kitchen from '../data/rooms/cottage-kitchen.json';
import living from '../data/rooms/cottage.json';
import { arrive, BEDS, goodParts, harvest, inSeason, PICKED, plant, plantParts, stageOf } from '../game/farm';
import { homegrown } from '../game/kitchen';
import type { Part, RoomDef } from '../game/types';
import { store } from '../store';
import { buildProp } from '../view/build';
import { calm } from '../view/calm';
import { makeHouse } from '../world/house';
import type { PlaceCode } from '../world/world';

/** What the seed picker shows and calls. */
export interface SeedCtl { crops: string[]; pick: (id: string) => void }
const DROPS: Part[] = Array.from({ length: 9 }, (_, i): Part => ({ s: 'ball', d: [0.022, 0.034, 0.022], p: [Math.sin(i * 2.4) * 0.05 * (i % 4), -i * 0.045, Math.cos(i * 2.4) * 0.05 * (i % 4)], c: i % 2 ? '#8fd8ff' : '#c8f0ff', n: 7 }));

/** The cottage: bedroom with a bathroom, living room, country kitchen, and a garden. What she plants is ready the next time she comes. The front door is 'out', windows are 'curtain'. */
const code: PlaceCode = (w, p) => {
  const h = makeHouse(w, p, [{ def: bath as unknown as RoomDef, name: 'Bathroom', icon: 'd-bath' }, { def: bed as unknown as RoomDef, name: 'Bedroom', icon: 'd-rest' }, { def: living as unknown as RoomDef, name: 'Living room', icon: 'sofa' }, { def: kitchen as unknown as RoomDef, name: 'Kitchen', icon: 'd-kitchen' }, { def: garden as unknown as RoomDef, name: 'Garden', icon: 'garden' }],
    { out: 'country.house', outer: '#fff3df', vista: { kind: 'country', z: -17, wide: 86, low: -14, high: 13, level: 0.2 } });
  const g = garden as unknown as RoomDef; for (const c of g.clear!.filter((q) => q.wet)) h.home.walls.push([g.at![0] + c.x, g.at![1] + c.z, c.w - 0.06, c.d - 0.08]); for (const r of h.rooms) r.ready();
  const { season } = store.get(); store.set({ garden: arrive(store.get().garden, inSeason(season)[0]!.id) });

  const root = new THREE.Group(); p.built.root.add(root); const own = new Set<THREE.Object3D>(); let gone = false;
  const free = (o: THREE.Object3D): void => { o.traverse((m) => { if (m instanceof THREE.Mesh) m.geometry.dispose(); }); o.removeFromParent(); own.delete(o); };
  const add = (parts: Part[]): THREE.Group => { const o = buildProp({ parts }); own.add(o); root.add(o); return o; };
  p.leave(() => { gone = true; for (const o of [...own]) free(o); root.removeFromParent(); });
  const taps = Array.from({ length: BEDS }, (_, i) => p.def.taps.find((t) => t.id === `bed${i + 1}`)!); const plants: (THREE.Group | null)[] = taps.map(() => null); const pop = taps.map(() => 1);
  const icons: string[] = taps.map(() => ' '); const at = (i: number): [number, number] => [taps[i]!.at[0], taps[i]!.at[2]];
  // A bubble shows what is ready, and one place where something new can go.
  const signs = (): void => { const s = store.get().garden; const next = [5, 4, 3, 2, 1, 0].find((i) => !s.beds[i]); taps.forEach((t, i) => { const b = s.beds[i]; const icon = b ? (stageOf(s, i) === 2 ? `crop-${b.crop}` : '') : i === next ? 'sprout' : ''; if (icon !== icons[i]) { icons[i] = icon; p.tap({ ...t, icon: icon || undefined }); } }); };
  const show = (i: number): void => { const old = plants[i]; if (old) free(old); plants[i] = null; const s = store.get().garden; const b = s.beds[i]; if (!b) return; const o = add(plantParts(b.crop, stageOf(s, i))); const [x, z] = at(i); o.position.set(x, 0.17, z); plants[i] = o; };
  taps.forEach((_, i) => show(i)); signs();
  let rain: { o: THREE.Group; t: number; x: number; z: number } | null = null; const water = (i: number): void => { if (rain) free(rain.o); const [x, z] = at(i); rain = { o: add(DROPS), t: 0, x, z }; sfx.water(); };
  const up: { o: THREE.Group; t: number; x: number; z: number }[] = [];
  const nod = (icons: string[], secs = 2): void => { setTimeout(() => { if (!gone) w.say(w.me, icons, secs); }, 350); };
  p.on('bed', (t) => {
    const i = taps.findIndex((q) => q.id === t.id); const s = store.get().garden; const b = s.beds[i]; const [x, z] = at(i); if (i < 0) return;
    if (!b) {
      sfx.pop(); const ctl: SeedCtl = { crops: inSeason(season).map((c) => c.id), pick: (id) => {
        store.set({ garden: plant(store.get().garden, i, id) }); w.me.act('work', 1.3); sfx.drop(); h.fx.burst([x, 0.3, z], { n: 16, cols: ['#8a6250', '#a37b66'], up: 1.3, out: 0.6, secs: 0.6, size: 0.05 }); show(i); pop[i] = 0; signs(); setTimeout(() => { if (!gone) water(i); }, 700); nod([`crop-${id}`, 'heart']);
      } }; w.sheet('seeds', ctl); return;
    }
    w.me.act('work', 1.1); if (stageOf(s, i) < 2) { water(i); pop[i] = 0.4; nod(['sun', `crop-${b.crop}`, 'question']); return; }
    store.set({ garden: harvest(s, i) }); store.earn(PICKED); const food = homegrown(store.get().pantry, b.crop); if (food) store.set({ pantry: food }); sfx.pick(); sfx.coin(); show(i); signs(); h.fx.burst([x, 0.5, z], { n: 22, up: 2.2, out: 1, secs: 1 }); up.push({ o: add(goodParts(b.crop)), t: 0, x, z }); nod([`crop-${b.crop}`, 'coin', 'heart']); if (food) setTimeout(() => { if (!gone) w.say(w.me, [`crop-${b.crop}`, 'next', 'kt-fridge'], 2.2); }, 2300);
  });
  p.each((dt, t) => {
    const k = calm() ? 0.2 : 1; plants.forEach((o, i) => { if (!o) return; pop[i] = Math.min(1, pop[i]! + dt * 1.6); const q = pop[i]!; o.scale.setScalar((1 + Math.sin(q * Math.PI * 2.5) * 0.25 * (1 - q)) * Math.min(1, 0.2 + q * 2) * 1.15); o.rotation.z = Math.sin(t * 1.2 + i * 1.7) * 0.03 * k; });
    if (rain) { rain.t += dt; rain.o.position.set(rain.x, 0.95 - rain.t * 0.7, rain.z + 0.1); if (rain.t > 0.9) { free(rain.o); rain = null; } }
    for (const q of [...up]) { q.t += dt; const e = Math.min(1, q.t / 0.8); q.o.position.set(q.x + (w.me.x - q.x) * e, 0.3 + Math.sin(e * Math.PI * 0.75) * 1.5, q.z + (w.me.z - q.z) * e); q.o.scale.setScalar(2.1 * (1 - e * 0.6)); q.o.rotation.y = q.t * 5 * k; if (e >= 1) { free(q.o); up.splice(up.indexOf(q), 1); } }
  });
};
export default code;
