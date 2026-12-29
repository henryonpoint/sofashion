import { kit } from '../../game/guys';
import type { Look } from '../../game/look';
import type { Outfit } from '../../game/outfit';
import type { TableId } from './room';

const GUY = { guy: 1, fringe: 3, lash: 0 };
export interface One { look: Partial<Look>; wear: string[] }
/** The team. The first two are neighbors with a file of their own; this is who stands in when one of them is out with her. */
export const TEAM: Record<'celeste' | 'dario' | 'waiter' | 'pianist' | 'chef', One> = {
  celeste: { look: { skin: 5, shape: 2, hair: 13, tex: 1, fringe: 2, hairCol: 2, eyeCol: 2, lipCol: 4, lash: 2 }, wear: ['blazer-dress:1', 'slingbacks:0', 'pearl-drops:0'] },
  dario: { look: { ...GUY, skin: 3, hair: 5, tex: 1, hairCol: 4, eyeCol: 4 }, wear: ['oxford-shirt:0', 'waistcoat:0', 'pleated-trousers:0', 'slim-loafers:0'] },
  waiter: { look: { skin: 11, shape: 1, hair: 8, tex: 3, hairCol: 1, eyeCol: 1, lipCol: 3, lash: 2 }, wear: ['tie-shirt:2', 'pleated-trousers:0', 'slim-loafers:0', 'huggie-hoops:0'] },
  pianist: { look: { ...GUY, skin: 9, hair: 2, tex: 3, hairCol: 1, eyeCol: 1, beard: 1, shape: 4 }, wear: ['turtleneck:2', 'big-blazer:0', 'pleated-trousers:0', 'brogues:0'] },
  chef: { look: { skin: 2, shape: 3, hair: 12, tex: 0, fringe: 1, hairCol: 1, eyeCol: 2, lipCol: 2, lash: 1 }, wear: ['oxford-shirt:0', 'baker-cap:6', 'pleated-trousers:0', 'slim-loafers:0'] },
};
/** Tonight's guests: where they sit, who they are. The gentleman alone at his table writes for the Star Guide. */
export const GUESTS: { table: TableId; seat: number; who: One }[] = [
  { table: 'duo', seat: 0, who: { look: { skin: 1, shape: 6, hair: 13, tex: 1, hairCol: 21, eyeCol: 7, brow: 2, mouth: 3, eye: 4, lipCol: 4, lash: 1 }, wear: ['velvet-midi:0', 'layered-pearls:0', 'slingbacks:0'] } },
  { table: 'duo', seat: 1, who: { look: { skin: 1, shape: 0, hair: 0, tex: 1, fringe: 1, hairCol: 7, eyeCol: 5, freckles: 1, teeth: 2 }, wear: ['babydoll-dress:0', 'ballet-flats:0', 'hair-bow:0'] } },
  { table: 'solo', seat: 0, who: { look: { ...GUY, skin: 2, hair: 0, tex: 0, hairCol: 21, eyeCol: 8, beard: 2, brow: 1, shape: 4, mouth: 3 }, wear: ['oxford-shirt:0', 'big-blazer:1', 'pleated-trousers:1', 'brogues:1', 'reading-glasses:0'] } },
  { table: 'trio', seat: 0, who: { look: { skin: 10, shape: 5, hair: 20, tex: 3, hairCol: 1, eyeCol: 1, lipCol: 5, lash: 4, liner: 1 }, wear: ['one-shoulder-midi:1', 'chandelier-earrings:0', 'strappy-heels:0'] } },
  { table: 'trio', seat: 1, who: { look: { ...GUY, skin: 6, hair: 4, tex: 1, hairCol: 2, eyeCol: 2, beard: 3, shape: 1 }, wear: ['open-collar-knit:1', 'pleated-trousers:2', 'slim-loafers:1'] } },
  { table: 'trio', seat: 2, who: { look: { skin: 4, shape: 1, hair: 2, tex: 0, fringe: 1, hairCol: 1, eyeCol: 2, eye: 3, lipCol: 2, lash: 3 }, wear: ['satin-dress:1', 'pearl-necklace:0', 'satin-flats:0'] } },
];
export const EVERYONE: One[] = [...Object.values(TEAM), ...GUESTS.map((g) => g.who)];
export const wear = (o: One): Outfit => kit(o.wear);
