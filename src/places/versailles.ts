import terrace from '../data/rooms/versailles-terrace.json';
import bath from '../data/rooms/versailles-bath.json';
import bed from '../data/rooms/versailles-bed.json';
import closet from '../data/rooms/versailles-closet.json';
import kitchen from '../data/rooms/versailles-kitchen.json';
import living from '../data/rooms/versailles.json';
import type { RoomDef } from '../game/types';
import { makeHouse } from '../world/house';
import type { PlaceCode } from '../world/world';

/** A wing of the palace: a hall of mirrors to live in, a bed under a golden crown, a marble bath, and a terrace with a fountain over the gardens. The front door is 'out', windows are 'curtain'. */
const code: PlaceCode = (w, p) => {
  makeHouse(w, p, [
    { def: bed as unknown as RoomDef, name: 'Bedroom', icon: 'd-rest' },
    { def: living as unknown as RoomDef, name: 'Mirror hall', icon: 'sofa' },
    { def: terrace as unknown as RoomDef, name: 'Garden terrace', icon: 'terrace' },
    { def: kitchen as unknown as RoomDef, name: 'Kitchen', icon: 'd-kitchen' },
    { def: bath as unknown as RoomDef, name: 'Bathroom', icon: 'd-bath' }, { def: closet as unknown as RoomDef, name: 'Dressing room', icon: 'hanger' },
  ], { out: 'fr-versailles.home', outer: '#f3e6cb', vista: { kind: 'parterre', z: -17, wide: 96, low: -14, high: 15, level: -0.6 } });
};
export default code;
