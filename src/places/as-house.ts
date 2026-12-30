import bath from '../data/rooms/as-house-bath.json';
import bed from '../data/rooms/as-house-bed.json';
import closet from '../data/rooms/as-house-closet.json';
import court from '../data/rooms/as-house-court.json';
import garden from '../data/rooms/as-house-garden.json';
import kitchen from '../data/rooms/as-house-kitchen.json';
import living from '../data/rooms/as-house.json';
import tea from '../data/rooms/as-house-tea.json';
import type { RoomDef } from '../game/types';
import '../world/asia/homes/far';
import { koiPond } from '../world/asia/homes/koi';
import { shoesOff } from '../world/asia/homes/shoes';
import { makeHouse } from '../world/house';
import type { PlaceCode } from '../world/world';

/** Her wooden house round a courtyard in the garden valley: a sunken seat, a tatami room with a moon window, a porch at a moss garden with koi, and a cypress bath. The front door is 'out', windows are 'curtain', the pond is 'koi'. */
const code: PlaceCode = (w, p) => {
  shoesOff(w, p);
  koiPond(w, p, makeHouse(w, p, [
    { def: kitchen as unknown as RoomDef, name: 'Kitchen', icon: 'd-kitchen' },
    { def: living as unknown as RoomDef, name: 'Living room', icon: 'sofa' },
    { def: court as unknown as RoomDef, name: 'Courtyard', icon: 'terrace' },
    { def: tea as unknown as RoomDef, name: 'Tea room', icon: 'as-cup' },
    { def: garden as unknown as RoomDef, name: 'Moss garden', icon: 'ae-koi' },
    { def: bed as unknown as RoomDef, name: 'Bedroom', icon: 'd-rest' },
    { def: bath as unknown as RoomDef, name: 'Bath', icon: 'd-bath' },
    { def: closet as unknown as RoomDef, name: 'Closet', icon: 'hanger' },
  ], { out: 'as-garden.home', outer: '#fbf5e8', vista: { kind: 'valley', z: -17, wide: 112, low: -14, high: 15, level: -3.4 } }));
};
export default code;
