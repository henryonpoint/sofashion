import bath from '../data/rooms/mt-house-bath.json';
import bed from '../data/rooms/mt-house-bed.json';
import bunk from '../data/rooms/mt-house-bunk.json';
import closet from '../data/rooms/mt-house-closet.json';
import deck from '../data/rooms/mt-house-deck.json';
import kitchen from '../data/rooms/mt-house-kitchen.json';
import living from '../data/rooms/mt-house.json';
import mud from '../data/rooms/mt-house-mud.json';
import type { RoomDef } from '../game/types';
import { makeHouse } from '../world/house';
import { around } from '../world/montana/house/around';
import '../world/montana/house/far';
import '../world/montana/house/house.css';
import { season } from '../world/montana/nature';
import { hotTub } from '../world/montana/house/tub';
import type { PlaceCode } from '../world/world';

/** Her mountain house: a great room as high as two floors with Lone Peak in the window and a fire of river stones, a long table, a room for skis and boots, bunks for friends, a bedroom with a fire of its own, and a deck with a hot tub. The front door is 'out', windows are 'curtain'. */
const code: PlaceCode = (w, p) => {
  // The pointed roofs are white only in winter.
  const roofed = (r: unknown): RoomDef => { const d = r as RoomDef; const o = d.arch?.gable; return !o || season() === 'winter' ? d : { ...d, arch: { ...d.arch!, gable: { ...o, top: '#5f5750' } } }; };
  const h = makeHouse(w, p, [
    { def: deck as unknown as RoomDef, name: 'Deck', icon: 'mh-tub' },
    { def: roofed(living), name: 'Great room', icon: 'sofa' },
    { def: kitchen as unknown as RoomDef, name: 'Kitchen', icon: 'd-kitchen' },
    { def: mud as unknown as RoomDef, name: 'Mudroom', icon: 'mh-boots' },
    { def: bunk as unknown as RoomDef, name: 'Bunk room', icon: 'mh-bunk' },
    { def: roofed(bed), name: 'Bedroom', icon: 'd-rest' },
    { def: bath as unknown as RoomDef, name: 'Bath', icon: 'd-bath' },
    { def: closet as unknown as RoomDef, name: 'Closet', icon: 'hanger' },
  ], { out: 'mt-village.home', outer: '#a9764f', vista: { kind: 'lonepeak', z: -17, wide: 132, low: -14, high: 17, level: -2.9 } });
  // Eight rooms and the way out: two even rows on a narrow phone.
  document.querySelector('.home-plan')?.classList.add('mh-plan');
  around(w, p, h); hotTub(w, p, h);
};
export default code;
