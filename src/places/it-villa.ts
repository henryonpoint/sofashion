import bath from '../data/rooms/it-villa-bath.json';
import bed from '../data/rooms/it-villa-bed.json';
import closet from '../data/rooms/it-villa-closet.json';
import court from '../data/rooms/it-villa-court.json';
import garden from '../data/rooms/it-villa-garden.json';
import kitchen from '../data/rooms/it-villa-kitchen.json';
import living from '../data/rooms/it-villa.json';
import terrace from '../data/rooms/it-villa-terrace.json';
import { myCar } from '../game/cars';
import type { RoomDef } from '../game/types';
import { store } from '../store';
import { buildCar } from '../view/cars';
import { makeHouse } from '../world/house';
import '../world/italy/far';
import { pool } from '../world/pool';
import { driveOff } from '../world/setoff';
import type { PlaceCode } from '../world/world';

/** Her white villa above the sea: her car in the court, a kitchen of lemon tiles, arches in every room, a pergola, and a pool between lemon trees. The front door is 'out', windows are 'curtain', the pool is 'float', the car is 'drive'. */
const code: PlaceCode = (w, p) => {
  pool(w, p, makeHouse(w, p, [
    { def: court as unknown as RoomDef, name: 'Court', icon: 'c-key' },
    { def: kitchen as unknown as RoomDef, name: 'Kitchen', icon: 'd-kitchen' },
    { def: living as unknown as RoomDef, name: 'Living room', icon: 'sofa' },
    { def: terrace as unknown as RoomDef, name: 'Terrace', icon: 'i-scope' },
    { def: garden as unknown as RoomDef, name: 'Lemon garden', icon: 'pool' },
    { def: bed as unknown as RoomDef, name: 'Bedroom', icon: 'd-rest' },
    { def: bath as unknown as RoomDef, name: 'Bathroom', icon: 'd-bath' },
    { def: closet as unknown as RoomDef, name: 'Closet', icon: 'hanger' },
  ], { out: 'it-village.home', outer: '#fdf9ef', vista: { kind: 'amalfi', z: -17, wide: 112, low: -14, high: 15, level: -1.2 } }));
  // Her own car stands in the court, ready for the coast road.
  const spot = p.def.taps.find((t) => t.id === 'mycar')!; const mine = myCar(store.get()); if (!mine) { p.untap('mycar'); return; }
  const c = buildCar(mine.model, mine.look); c.group.position.set(spot.at[0], 0, spot.at[2]); c.group.rotation.y = Math.PI / 2; p.built.root.add(c.group); c.step(0, { v: 0, steer: 0 }); p.grid.block(spot.at[0], spot.at[2], c.size[0], c.size[2], 0); p.leave(() => c.dispose()); p.on('drive', () => driveOff(w));
};
export default code;
