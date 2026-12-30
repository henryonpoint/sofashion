import { kit } from '../../game/guys';
import { fitLook, randomLook, START, type Look } from '../../game/look';
import type { Outfit } from '../../game/outfit';
import type { Season } from '../../game/types';

/** Where in Lantern Bay somebody is: `street` (city), `night` (going out), `garden` (the valley, a few in a kimono), `green` (island and mountain paths), `beach` (warm days by the sea). */
export type Spot = 'street' | 'night' | 'garden' | 'green' | 'beach';
export interface Folk { spot?: Spot; guy?: boolean; old?: boolean; chance?: () => number }

/** Whole outfits as "id:color", one line each. Any season but winter, then winter. */
const HER: Record<Spot | 'winter' | 'old', string[]> = {
  street: [
    'sweater-vest:1 pleated-skirt:5 sock-loafers:0 baguette-bag:3', 'boxy-tee:0 parachute-pants:3 platform-sneakers:0 sling-bag:4', 'oxford-shirt:1 wide-trousers:4 chunky-loafers:0 mini-handbag:1', 'mock-neck-shell:1 bias-maxi:0 strap-flats:2 phone-pouch:4',
    'cable-crop-cardigan:1 tennis-skirt:5 sock-loafers:1 little-backpack:1', 'cropped-trench:0 mock-neck-shell:0 barrel-jeans:2 chunky-loafers:3 baguette-bag:0', 'baggy-hoodie:0 pleated-skirt:1 platform-sneakers:6 bucket-hat:3', 'satin-blouse:0 culottes:2 square-mules:1 mini-handbag:0',
    'big-blazer:3 boxy-tee:0 puddle-jeans:0 retro-sneakers:1 leather-tote:1', 'turtleneck:1 slip-skirt:5 ballet-flats:1 silk-ribbon:1', 'knit-midi:3 strap-flats:5 leather-tote:2',
  ],
  night: [
    'slip-dress:1 leather-jacket:0 lug-chelsea:0 baguette-bag:4', 'satin-blouse:2 wide-trousers:1 square-mules:4 mini-handbag:2', 'mock-neck-shell:4 slip-skirt:1 strap-flats:1 baguette-bag:1', 'bomber-jacket:4 boxy-tee:1 cargo-trousers:2 platform-sneakers:1 sling-bag:1', 'satin-trousers:0 mock-neck-shell:0 square-mules:2 pearl-drops:0', 'kimono-jacket:4 boxy-tee:0 puddle-jeans:3 platform-sneakers:5',
  ],
  garden: [
    'linen-shirt:0 bias-maxi:0 fisherman-sandals:0 leather-tote:0', 'knit-midi:0 strap-flats:3 sun-hat:3', 'painter-smock:1 culottes:3 fisherman-sandals:2', 'oxford-shirt:5 wide-trousers:0 slim-loafers:4 net-bag:0', 'cable-crop-cardigan:5 bias-maxi:1 strap-flats:2',
  ],
  green: ['henley:1 cargo-trousers:1 hiking-boots:0 little-backpack:4', 'boxy-tee:3 linen-shorts:0 running-shoes:0 denim-bucket-hat:0 sling-bag:2', 'linen-shirt:1 bermuda-shorts:3 fisherman-sandals:0 sun-hat:1', 'zip-knit:0 straight-jeans:0 hiking-boots:1 baseball-cap:0'],
  beach: ['linen-shirt:0 linen-shorts:1 slides:4 sun-hat:1', 'linen-maxi:0 island-sandals:0 sun-hat:3', 'boxy-tee:5 linen-shorts:0 slides:1 denim-bucket-hat:3'],
  winter: ['turtleneck:1 wool-coat:0 wide-trousers:1 lug-chelsea:0 winter-scarf:1', 'duffle-coat:5 cozy-sweater:3 pleated-skirt:1 lug-chelsea:1', 'fluffy-coat:0 mock-neck-shell:0 puddle-jeans:3 lug-chelsea:0 slouchy-beanie:0', 'puffer-coat:4 baggy-hoodie:2 track-pants:0 platform-sneakers:0 winter-scarf:4', 'trench-coat:0 turtleneck:0 barrel-jeans:3 ankle-boots:0 leather-tote:1'],
  old: ['linen-shirt:0 wide-trousers:2 slim-loafers:5 leather-tote:4', 'cardigan-set:2 culottes:0 strap-flats:1 pearl-necklace:0', 'knit-midi:4 slim-loafers:1 silk-scarf:0', 'painter-smock:0 wide-trousers:1 slim-loafers:4'],
};
const HIM: Record<Spot | 'winter' | 'old', string[]> = {
  street: [
    'boxy-tee:0 pleated-trousers:1 chunky-loafers:0 sling-bag:1', 'oxford-shirt:1 sweater-vest:5 wide-trousers:0 slim-loafers:1', 'boxy-tee:1 parachute-pants:0 platform-sneakers:0', 'big-blazer:3 boxy-tee:0 pleated-trousers:2 retro-sneakers:0 leather-tote:1', 'zip-knit:6 straight-jeans:1 retro-sneakers:3', 'baggy-hoodie:1 cargo-trousers:5 skate-shoes:4 baseball-cap:2', 'oxford-shirt:5 pleated-trousers:4 fisherman-sandals:1', 'chore-jacket:1 boxy-tee:0 straight-jeans:3 skate-shoes:0 bucket-hat:3',
  ],
  night: ['bomber-jacket:1 boxy-tee:0 cargo-trousers:2 high-tops:3', 'leather-jacket:0 turtleneck:1 straight-jeans:3 lug-chelsea:0', 'satin-trousers:1 mock-neck-shell:1 slim-loafers:1', 'oxford-shirt:3 pleated-trousers:0 slim-loafers:1', 'polo-sweater:2 pleated-trousers:1 chunky-loafers:0'],
  garden: ['linen-shirt:0 linen-trousers:1 fisherman-sandals:0', 'henley:0 linen-trousers:2 slides:2', 'oxford-shirt:5 pleated-trousers:0 slim-loafers:4', 'chore-jacket:0 boxy-tee:0 linen-trousers:0 canvas-lows:0'],
  green: ['henley:1 cargo-trousers:1 hiking-boots:0 backpack:1', 'boxy-tee:3 bermuda-shorts:1 running-shoes:0 baseball-cap:0', 'linen-shirt:1 bermuda-shorts:0 fisherman-sandals:0', 'zip-knit:3 cargo-trousers:0 hiking-boots:1 bucket-hat:3'],
  beach: ['linen-shirt:1 bermuda-shorts:3 slides:1', 'boxy-tee:0 linen-shorts:1 slides:0 bucket-hat:2', 'linen-shirt:0 linen-shorts:2 fisherman-sandals:0'],
  winter: ['turtleneck:0 wool-coat:0 pleated-trousers:1 lug-chelsea:0 winter-scarf:3', 'baggy-hoodie:2 puffer-coat:4 cargo-trousers:2 platform-sneakers:0', 'turtleneck:1 duffle-coat:1 straight-jeans:1 lug-chelsea:1', 'zip-knit:2 trench-coat:1 pleated-trousers:2 slim-loafers:1 slouchy-beanie:1'],
  old: ['oxford-shirt:0 pleated-trousers:2 slim-loafers:0 fedora:0', 'polo-sweater:0 pleated-trousers:0 brogues:0', 'linen-shirt:0 linen-trousers:1 fisherman-sandals:0', 'henley:4 chore-jacket:0 pleated-trousers:1 slim-loafers:1'],
};
/** Hairstyles as [hair, tex]; each has its own file in public/girl/hair. */
const HERS: [number, number][] = [[2, 0], [2, 0], [1, 0], [1, 0], [1, 1], [12, 0], [12, 1], [6, 0], [4, 0], [13, 0], [14, 1], [19, 0], [19, 1], [16, 1], [3, 0], [15, 0], [5, 0], [10, 0]];
const HIS: [number, number][] = [[5, 0], [5, 0], [5, 1], [0, 0], [0, 1], [1, 0], [1, 1], [4, 1], [6, 0]];

/** Somebody who lives in Lantern Bay (or is visiting), dressed for the season and the place. Give `chance` for the same person again. */
export function bayFolk(season: Season, o: Folk = {}): { look: Look; outfit: Outfit } {
  const chance = o.chance ?? Math.random; const n = (k: number): number => Math.floor(chance() * k); const of = <T>(l: readonly T[]): T => l[n(l.length)]!;
  const guy = o.guy ?? chance() < 0.45; const old = o.old ?? chance() < 0.14; const spot = o.spot ?? 'street'; const set = guy ? HIM : HER;
  const outfit = kit(of(season === 'winter' ? set.winter : old ? set.old : set[spot]).split(' '));
  // One in five comes from anywhere in the world.
  if (!guy && !old && chance() < 0.2) return { look: fitLook({ ...randomLook(START), fade: 0, sticker: 0, teeth: 0 }), outfit };
  const [hair, tex] = guy ? (old ? of([[0, 0], [1, 0], [1, 1]] as const) : of(HIS)) : old ? of([[2, 0], [2, 1], [3, 0], [13, 0]] as const) : of(HERS);
  const dyed = !old && chance() < 0.2; const hairCol = old ? of([13, 13, 21, 1]) : dyed ? of([4, 5, 12, 14, 13, 16, 18]) : of([1, 1, 2, 2, 3]);
  const look = fitLook({ ...START, skin: of([1, 2, 2, 3, 3, 4, 4, 5, 6, 7, 8, 13]), hair, tex, hairCol, fringe: guy ? 3 : n(4), shape: n(8), nose: of([0, 1, 2, 6, 7]), eye: of([0, 1, 2, 2, 5, 7, 8]), eyeCol: of([1, 2, 2]), brow: of(guy ? [1, 4, 8] : [0, 1, 7, 10]), mouth: of([0, 1, 1, 2]), freckles: chance() < 0.12 ? 1 : 0, mark: chance() < 0.2 ? 1 + n(3) : 0, eyeGap: n(3) - 1, noseSize: n(3) - 1, mouthSize: n(3) - 1, ...(guy ? { guy: 1, lash: 0, beard: of([0, 0, 0, 0, 1, old ? 3 : 2]) } : { lash: of([1, 1, 2, 5]), blush: of([0, 7, 1]), lipFin: of([0, 1, 3, 4]), lipCol: of([0, 1, 8, 12, 13]) }) });
  return { look, outfit };
}
