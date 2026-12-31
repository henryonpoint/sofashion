import { kit } from '../../game/guys';
import { fitLook, START, type Look } from '../../game/look';
import type { Outfit } from '../../game/outfit';
import type { Season } from '../../game/types';

/** Where in Montana somebody is: `town` (village street), `snow` (ski mountain, goggles pushed up), `ranch` (barn and river), `trail` (boardwalks, lookouts and hikes), `dance` (the barn in the evening, supper by the fire). */
export type MtSpot = 'town' | 'snow' | 'ranch' | 'trail' | 'dance';
export interface MtFolk { spot?: MtSpot; guy?: boolean; old?: boolean; /** Give a fixed one for the same person again. */ chance?: () => number }
type Air = 'warm' | 'cool' | 'cold';
/** Which clothes suit the season: summer is warm, spring and autumn are cool, winter is cold. */
export const airOf = (s: Season): Air => (s === 'winter' ? 'cold' : s === 'summer' ? 'warm' : 'cool');

/** Whole outfits as "id:color", one line each. Nothing here has a pattern that belongs to somebody else: checks, stripes, plain wool and snowflake knits. */
const HER: Record<MtSpot, Record<Air, string[]>> = {
  town: {
    warm: ['western-shirt:1 straight-jeans:0 cowboy-boots:0 waist-belt:0', 'prairie-dress:0 cowboy-boots:0 cowboy-hat:0', 'peasant-top:0 denim-shorts:0 cowboy-boots:1', 'boxy-tee:0 denim-midi:0 cowboy-boots:0 saddle-bag:0', 'henley:0 bootcut-jeans:0 cowboy-boots:4 felt-hat:0', 'tiered-maxi:2 cowboy-boots:0 bucket-bag:0', 'denim-overalls:0 canvas-lows:0', 'denim-waistcoat:0 bell-jeans:0 cowboy-boots:1 cowboy-hat:1'],
    cool: ['henley:0 flannel-shirt:0 straight-jeans:0 hiking-boots:0', 'turtleneck:1 quilted-vest:0 bootcut-jeans:1 paddock-boots:0', 'cable-sweater:0 denim-midi:0 cowboy-boots:0 felt-hat:0', 'boxy-tee:0 chunky-cardigan:0 straight-jeans:1 lug-chelsea:5 bucket-bag:0', 'western-shirt:0 corduroy-jacket:0 bootcut-jeans:4 cowboy-boots:0', 'turtleneck:2 corduroy-flares:0 cowboy-boots:0 slouchy-beanie:4', 'fairisle-sweater:2 barrel-jeans:0 lug-chelsea:1', 'henley:3 sherpa-fleece:0 straight-jeans:0 hiking-boots:3 baseball-cap:0'],
    cold: ['turtleneck:1 shearling-jacket:0 straight-jeans:0 shearling-boots:0 slouchy-beanie:5', 'fairisle-sweater:0 puffer-gilet:0 straight-jeans:1 shearling-boots:1 slouchy-beanie:2', 'turtleneck:2 teddy-coat:1 bootcut-jeans:0 lug-chelsea:5 winter-scarf:1', 'cable-sweater:2 long-padded-coat:0 flared-leggings:0 shearling-boots:0 earmuffs:0', 'turtleneck:0 duffle-coat:0 barrel-jeans:0 lug-chelsea:0 winter-scarf:0', 'cable-sweater:0 fluffy-coat:0 straight-jeans:0 shearling-boots:4 snow-headband:0', 'cozy-sweater:0 puffer-coat:1 straight-jeans:1 hiking-boots:0 earflap-hat:0', 'turtleneck:1 fairisle-poncho:0 bootcut-jeans:1 cowboy-boots:0 felt-hat:0'],
  },
  snow: {
    warm: ['racer-tank:0 linen-shorts:0 hiking-boots:0 little-backpack:0 sun-visor:0', 'boxy-tee:3 bermuda-shorts:0 hiking-boots:1 baseball-cap:0', 'henley:0 cargo-trousers:1 hiking-boots:3 leather-backpack:3'],
    cool: ['zip-knit:0 cargo-trousers:0 hiking-boots:0 little-backpack:4', 'turtleneck:1 puffer-gilet:4 flared-leggings:0 hiking-boots:3 baseball-cap:1', 'henley:0 sherpa-fleece:2 cargo-trousers:1 hiking-boots:1 slouchy-beanie:4'],
    cold: ['turtleneck:1 puffer-coat:0 cargo-trousers:5 shearling-boots:0 knit-hood:0', 'turtleneck:1 puffer-coat:2 flared-leggings:2 shearling-boots:3 snow-headband:0', 'fairisle-sweater:0 puffer-gilet:3 cargo-trousers:5 shearling-boots:0 slouchy-beanie:2', 'turtleneck:0 puffer-coat:4 cargo-trousers:2 hiking-boots:0 slouchy-beanie:5', 'cable-sweater:3 long-padded-coat:2 flared-leggings:0 shearling-boots:2 earmuffs:4', 'fairisle-sweater:1 puffer-coat:1 cargo-trousers:3 hiking-boots:3 earflap-hat:2'],
  },
  ranch: {
    warm: ['western-shirt:0 bootcut-jeans:0 cowboy-boots:0 cowboy-hat:0', 'western-shirt:2 straight-jeans:1 cowboy-boots:4 cowboy-hat:1', 'denim-overalls:0 rain-boots:1', 'henley:0 denim-vest:0 bootcut-jeans:1 cowboy-boots:0 cowboy-hat:3'],
    cool: ['western-shirt:4 quilted-vest:2 bootcut-jeans:0 cowboy-boots:0 cowboy-hat:0', 'henley:0 flannel-shirt:1 straight-jeans:1 paddock-boots:0 cowboy-hat:5', 'turtleneck:1 cord-boiler-suit:0 rain-boots:1', 'western-shirt:5 corduroy-jacket:0 bootcut-jeans:0 cowboy-boots:4 felt-hat:0'],
    cold: ['turtleneck:1 shearling-jacket:0 bootcut-jeans:1 cowboy-boots:0 cowboy-hat:0', 'fairisle-sweater:3 quilted-vest:0 straight-jeans:0 shearling-boots:1 earflap-hat:4', 'turtleneck:2 quilted-jacket:0 bootcut-jeans:0 paddock-boots:0 cowboy-hat:3', 'cable-sweater:0 shearling-jacket:3 straight-jeans:1 shearling-boots:0 slouchy-beanie:3'],
  },
  trail: {
    warm: ['boxy-tee:3 linen-shorts:0 hiking-boots:0 sun-hat:1 camera-bag:0', 'linen-shirt:0 bermuda-shorts:0 hiking-boots:3 baseball-cap:0 little-backpack:0', 'racer-tank:0 cargo-trousers:1 hiking-boots:1 felt-hat:2', 'henley:0 flannel-shirt:0 denim-shorts:0 hiking-boots:0 little-backpack:4'],
    cool: ['zip-knit:0 straight-jeans:0 hiking-boots:0 baseball-cap:1 leather-backpack:0', 'turtleneck:1 sherpa-fleece:2 cargo-trousers:1 hiking-boots:1 camera-bag:1', 'henley:3 flannel-shirt:2 straight-jeans:1 hiking-boots:0 slouchy-beanie:4', 'fairisle-sweater:3 puffer-gilet:0 flared-leggings:0 hiking-boots:3 little-backpack:2', 'zip-knit:5 raincoat:0 straight-jeans:1 hiking-boots:4'],
    cold: ['turtleneck:1 puffer-coat:2 straight-jeans:1 shearling-boots:0 slouchy-beanie:5 camera-bag:0', 'fairisle-sweater:0 long-padded-coat:1 flared-leggings:0 hiking-boots:3 snow-headband:0', 'turtleneck:2 sherpa-fleece:0 cargo-trousers:1 shearling-boots:1 earflap-hat:0', 'cable-sweater:1 puffer-coat:4 straight-jeans:0 hiking-boots:0 knit-hood:0'],
  },
  dance: {
    warm: ['western-shirt:6 denim-midi:1 cowboy-boots:0', 'prairie-dress:2 cowboy-boots:1', 'prairie-dress:3 cowboy-boots:0 cowboy-hat:0', 'peasant-top:2 boho-skirt:2 cowboy-boots:0 waist-belt:0', 'western-shirt:2 circle-midi:0 cowboy-boots:4'],
    cool: ['western-shirt:1 button-skirt:0 cowboy-boots:0 cowboy-hat:0', 'turtleneck:1 prairie-dress:1 cowboy-boots:4', 'western-shirt:5 denim-midi:0 cowboy-boots:0 waist-belt:0', 'peasant-top:1 bell-jeans:0 cowboy-boots:0 felt-hat:0', 'western-shirt:3 campus-cord-skirt:0 cowboy-boots:1'],
    cold: ['turtleneck:1 button-skirt:0 cowboy-boots:0 chunky-cardigan:1', 'cable-sweater:2 denim-midi:0 cowboy-boots:0', 'fairisle-sweater:0 plaid-skirt:0 cowboy-boots:0', 'western-shirt:2 shearling-jacket:0 bootcut-jeans:0 cowboy-boots:4 cowboy-hat:0', 'turtleneck:2 corduroy-flares:0 cowboy-boots:0 waist-belt:0'],
  },
};
const HIM: Record<MtSpot, Record<Air, string[]>> = {
  town: {
    warm: ['western-shirt:0 straight-jeans:1 cowboy-boots:0 cowboy-hat:0', 'boxy-tee:0 bootcut-jeans:0 cowboy-boots:4 trucker-cap:0', 'henley:1 straight-jeans:0 hiking-boots:0', 'linen-shirt:0 straight-jeans:1 lug-chelsea:1', 'boxy-tee:5 bermuda-shorts:0 canvas-lows:0 baseball-cap:1', 'western-shirt:4 straight-jeans:4 cowboy-boots:0'],
    cool: ['henley:0 flannel-shirt:0 straight-jeans:1 hiking-boots:0', 'boxy-tee:0 flannel-shirt:2 straight-jeans:0 lug-chelsea:1 slouchy-beanie:0', 'western-shirt:0 corduroy-jacket:0 straight-jeans:1 cowboy-boots:0', 'zip-knit:0 quilted-vest:0 straight-jeans:0 lug-chelsea:1', 'henley:2 chore-jacket:1 corduroy-trousers:0 hiking-boots:4 trucker-cap:0', 'cable-sweater:0 straight-jeans:1 lug-chelsea:5'],
    cold: ['turtleneck:1 shearling-jacket:0 straight-jeans:1 lug-chelsea:1 slouchy-beanie:0', 'fairisle-sweater:1 puffer-gilet:2 straight-jeans:0 hiking-boots:0 slouchy-beanie:5', 'turtleneck:0 duffle-coat:3 corduroy-trousers:0 lug-chelsea:0 winter-scarf:0', 'cable-sweater:1 puffer-coat:2 straight-jeans:1 hiking-boots:2 earflap-hat:2', 'cozy-sweater:3 sherpa-fleece:1 corduroy-trousers:3 lug-chelsea:1 winter-scarf:3', 'western-shirt:5 shearling-jacket:4 bootcut-jeans:1 cowboy-boots:0 cowboy-hat:0'],
  },
  snow: {
    warm: ['boxy-tee:5 bermuda-shorts:0 hiking-boots:0 backpack:3', 'henley:1 cargo-trousers:1 hiking-boots:4 baseball-cap:0', 'boxy-tee:0 bermuda-shorts:4 running-shoes:0 trucker-cap:5'],
    cool: ['zip-knit:1 cargo-trousers:1 hiking-boots:0', 'henley:0 sherpa-fleece:3 cargo-trousers:0 hiking-boots:4 slouchy-beanie:4', 'zip-knit:3 puffer-gilet:1 cargo-trousers:2 hiking-boots:2'],
    cold: ['turtleneck:0 puffer-coat:4 cargo-trousers:2 hiking-boots:0 slouchy-beanie:0', 'fairisle-sweater:1 puffer-gilet:5 cargo-trousers:1 hiking-boots:4 slouchy-beanie:4', 'turtleneck:1 puffer-coat:2 cargo-trousers:0 hiking-boots:2 earflap-hat:2', 'turtleneck:0 long-padded-coat:5 cargo-trousers:3 lug-chelsea:0 slouchy-beanie:2'],
  },
  ranch: {
    warm: ['western-shirt:0 bootcut-jeans:1 cowboy-boots:0 cowboy-hat:0', 'western-shirt:3 straight-jeans:0 cowboy-boots:4 cowboy-hat:3', 'denim-overalls:1 rain-boots:1', 'boxy-tee:0 denim-vest:1 straight-jeans:1 cowboy-boots:0 cowboy-hat:1'],
    cool: ['henley:0 flannel-shirt:0 straight-jeans:1 cowboy-boots:0 cowboy-hat:0', 'western-shirt:5 quilted-vest:2 bootcut-jeans:0 cowboy-boots:4 cowboy-hat:3', 'henley:3 chore-jacket:2 straight-jeans:1 paddock-boots:0 cowboy-hat:5', 'boxy-tee:0 flannel-shirt:1 straight-jeans:0 cowboy-boots:0 trucker-cap:0'],
    cold: ['turtleneck:1 shearling-jacket:0 bootcut-jeans:1 cowboy-boots:0 cowboy-hat:0', 'henley:0 quilted-jacket:0 straight-jeans:1 lug-chelsea:1 earflap-hat:4', 'western-shirt:0 shearling-jacket:3 straight-jeans:0 cowboy-boots:4 cowboy-hat:3', 'fairisle-sweater:3 corduroy-jacket:0 straight-jeans:1 hiking-boots:0 slouchy-beanie:4'],
  },
  trail: {
    warm: ['boxy-tee:3 bermuda-shorts:0 hiking-boots:0 bucket-hat:3 backpack:3', 'linen-shirt:0 cargo-trousers:1 hiking-boots:4 baseball-cap:0', 'henley:1 bermuda-shorts:4 hiking-boots:2 camera-bag:0', 'boxy-tee:0 cargo-trousers:0 hiking-boots:0 trucker-cap:5'],
    cool: ['henley:0 flannel-shirt:2 cargo-trousers:1 hiking-boots:0', 'zip-knit:3 straight-jeans:1 hiking-boots:4 baseball-cap:0 camera-bag:1', 'boxy-tee:0 sherpa-fleece:3 cargo-trousers:0 hiking-boots:0', 'turtleneck:6 quilted-vest:0 cargo-trousers:1 hiking-boots:1 bucket-hat:3'],
    cold: ['turtleneck:0 puffer-coat:4 straight-jeans:1 hiking-boots:0 slouchy-beanie:0 camera-bag:0', 'fairisle-sweater:1 sherpa-fleece:1 cargo-trousers:1 hiking-boots:4 earflap-hat:4', 'turtleneck:1 long-padded-coat:1 cargo-trousers:2 lug-chelsea:0 slouchy-beanie:4'],
  },
  dance: {
    warm: ['western-shirt:1 straight-jeans:1 cowboy-boots:0', 'western-shirt:2 bootcut-jeans:0 cowboy-boots:4 cowboy-hat:1', 'western-shirt:0 straight-jeans:4 cowboy-boots:0 cowboy-hat:0', 'henley:0 straight-jeans:0 cowboy-boots:0 waist-belt:0'],
    cool: ['western-shirt:5 straight-jeans:0 cowboy-boots:0', 'western-shirt:3 bootcut-jeans:1 cowboy-boots:4 cowboy-hat:3', 'henley:0 flannel-shirt:0 straight-jeans:1 cowboy-boots:0'],
    cold: ['western-shirt:2 straight-jeans:1 cowboy-boots:0', 'cable-sweater:0 straight-jeans:0 cowboy-boots:4', 'western-shirt:5 quilted-vest:2 bootcut-jeans:0 cowboy-boots:0', 'fairisle-sweater:3 corduroy-trousers:0 cowboy-boots:0'],
  },
};
/** Hairstyles as [hair, tex]; each has its own file in public/girl/hair. */
const HERS: [number, number][] = [[2, 0], [1, 0], [1, 1], [12, 0], [12, 1], [6, 0], [4, 0], [13, 0], [14, 1], [19, 0], [19, 1], [16, 1], [3, 0], [15, 0], [5, 0], [10, 0]];
const HIS: [number, number][] = [[5, 0], [5, 1], [0, 0], [0, 1], [1, 0], [1, 1], [4, 1], [6, 0]];

/** Somebody who lives in Montana or is visiting, dressed for the season and the place. */
export function mtFolk(season: Season, o: MtFolk = {}): { look: Look; outfit: Outfit } {
  const chance = o.chance ?? Math.random; const n = (k: number): number => Math.floor(chance() * k); const of = <T>(l: readonly T[]): T => l[n(l.length)]!;
  const guy = o.guy ?? chance() < 0.47; const old = o.old ?? chance() < 0.18; const spot = o.spot ?? 'town'; const outfit = kit(of((guy ? HIM : HER)[spot][airOf(season)]).split(' '));
  const [hair, tex] = guy ? (old ? of([[0, 0], [1, 0], [1, 1]] as const) : of(HIS)) : old ? of([[2, 0], [2, 1], [3, 0], [13, 0]] as const) : of(HERS); const skin = of([0, 1, 1, 2, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 13]);
  const dark = skin >= 5 && skin <= 11; const hairCol = old ? of([13, 13, 21, 1]) : dark ? of([1, 1, 2, 2, 3]) : of([1, 2, 3, 4, 5, 6, 7, 8]);
  const look = fitLook({ ...START, skin, hair, tex, hairCol, fringe: guy ? 3 : n(4), shape: n(8), nose: n(8), eye: n(9), eyeCol: dark ? of([1, 2, 2]) : n(7), brow: of(guy ? [1, 4, 8] : [0, 1, 7, 10]), mouth: of([0, 1, 1, 2]), freckles: chance() < 0.25 ? 1 : 0, mark: chance() < 0.12 ? 1 + n(3) : 0, eyeGap: n(3) - 1, noseSize: n(3) - 1, mouthSize: n(3) - 1, fade: 0, sticker: 0, teeth: 0, ...(guy ? { guy: 1, lash: 0, beard: of([0, 0, 0, 1, 2, old ? 3 : 2]) } : { lash: of([1, 1, 2, 5]), blush: of([0, 7, 1]), lipFin: of([0, 1, 3, 4]), lipCol: of([0, 1, 8, 12, 13]) }) });
  return { look, outfit };
}
/** For tests: every outfit there is. */
export const mtOutfits = (): string[] => [HER, HIM].flatMap((s) => Object.values(s).flatMap((x) => Object.values(x).flat()));
