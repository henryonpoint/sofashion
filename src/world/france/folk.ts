import { kit, someGuy } from '../../game/guys';
import { fitLook, randomLook, START, type Look } from '../../game/look';
import type { Outfit } from '../../game/outfit';
import type { Season } from '../../game/types';

/** Whole outfits for people in the streets of Paris, as "id:color". `court`: gowns for a party at Versailles. */
export const FOLK: Record<'her' | 'herWinter' | 'court' | 'him' | 'himWinter', string[][]> = {
  her: [
    ['mariniere:0', 'button-skirt:1', 'cap-toe-flats:0', 'beret:0'], ['mariniere:1', 'cigarette-trousers:0', 'ballet-flats:1', 'basket-bag:0'], ['little-black-dress:0', 'cap-toe-flats:1', 'pearl-necklace:0'], ['tea-dress:0', 'cap-toe-flats:0', 'market-basket:0'],
    ['claudine-blouse:1', 'circle-midi:0', 'slingbacks:0', 'bow-beret:1'], ['claudine-blouse:0', 'boucle-jacket:1', 'boucle-skirt:1', 'cap-toe-flats:2'], ['painter-smock:2', 'cigarette-trousers:2', 'ballet-flats:0', 'beret:0'], ['mariniere:0', 'swing-trench:0', 'straight-jeans:1', 'cap-toe-flats:0', 'triangle-scarf:0'],
    ['gingham-tea-dress:1', 'cap-toe-flats:1', 'macaron-bag:0'], ['claudine-blouse:0', 'dotted-midi:1', 'cap-toe-flats:0'],
  ],
  herWinter: [
    ['breton-jumper:0', 'caban:0', 'cigarette-trousers:0', 'ankle-boots:0', 'slouch-beret:1'], ['breton-jumper:1', 'caban:2', 'straight-jeans:1', 'ankle-boots:0', 'bow-beret:0'], ['breton-jumper:2', 'swing-trench:2', 'cigarette-trousers:0', 'ankle-boots:0', 'slouch-beret:0'],
  ],
  court: [
    ['court-gown:0', 'buckle-heels:0', 'court-ribbon:0', 'court-fan:0'], ['court-gown:1', 'buckle-heels:1', 'court-ribbon:1', 'lace-gloves:0'], ['court-gown:2', 'buckle-heels:2', 'court-fan:1'], ['polonaise-gown:0', 'buckle-heels:1', 'lace-gloves:0'], ['polonaise-gown:1', 'buckle-heels:0', 'court-ribbon:0'], ['muslin-gown:1', 'ballet-flats:0'], ['riding-gown:0', 'buckle-heels:2'],
  ],
  him: [
    ['mariniere:0', 'chore-jacket:0', 'pleated-trousers:1', 'slim-loafers:0'], ['breton-tee:0', 'straight-jeans:1', 'skate-shoes:0', 'beret:1'], ['oxford-shirt:1', 'chore-jacket:2', 'straight-jeans:3', 'slim-loafers:1'], ['oxford-shirt:0', 'big-blazer:4', 'pleated-trousers:0', 'brogues:2'], ['mariniere:2', 'corduroy-trousers:0', 'boat-shoes:0'],
  ],
  himWinter: [['turtleneck:1', 'caban:0', 'straight-jeans:1', 'lug-chelsea:0', 'beret:1'], ['turtleneck:6', 'trench-coat:3', 'pleated-trousers:1', 'lug-chelsea:1']],
};
/** Somebody on a street in Paris, dressed for the season. At court (`court`) they are ladies in gowns. */
export function frenchFolk(season: Season, court = false, chance: () => number = Math.random): { look: Look; outfit: Outfit } {
  const of = (l: string[][]): Outfit => kit(l[Math.floor(chance() * l.length)]!); const cold = season === 'winter';
  if (!court && chance() < 0.45) return { look: someGuy(season, chance).look, outfit: of(cold ? FOLK.himWinter : FOLK.him) };
  return { look: fitLook({ ...randomLook(START), fade: 0 }), outfit: of(court ? FOLK.court : cold ? FOLK.herWinter : FOLK.her) };
}
