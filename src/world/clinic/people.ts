import type { Kind } from '../../game/clinic';
import { dressFor, lookOf, dateOf } from '../../game/friends';
import { kit, someGuy } from '../../game/guys';
import { fitLook, randomLook, START, type Look } from '../../game/look';
import type { Outfit } from '../../game/outfit';
import { store } from '../../store';
import { neighbour } from '../neighbours';

export interface Guest { look: Look; outfit: Outfit; /** 1 is a grown-up. */ size: number; name?: string }
const of = <T,>(l: readonly T[]): T => l[Math.floor(Math.random() * l.length)]!;
/** Short sleeves for everyone, so that arms can be looked after without undressing anybody. */
const WOMEN = [['ribbed-tank:2', 'wide-trousers:1', 'retro-sneakers:0'], ['baby-tee:3', 'straight-jeans:1', 'sneakers:0'], ['breton-tee:0', 'denim-midi:0', 'ballet-flats:1'], ['plain-tee:4', 'pleated-skirt:2', 'mary-janes:0'], ['square-puff-top:2', 'bootcut-jeans:1', 'sandals:0'], ['satin-shoulder-top:1', 'satin-trousers:1', 'slim-loafers:1'], ['layered-tee:2', 'cargo-trousers:3', 'skate-shoes:1'], ['smocked-top:1', 'tailored-shorts:1', 'espadrilles:2'], ['racer-tank:3', 'track-pants:1', 'running-shoes:2'], ['art-tee:1', 'barrel-jeans:2', 'clogs:2']];
const ELDER_W = [['wrap-blouse:3', 'culottes:2', 'slim-loafers:2', 'reading-glasses:1', 'pearl-necklace:0'], ['ditsy-top:1', 'linen-trousers:1', 'moccasins:1', 'chain-glasses:2'], ['satin-blouse:2', 'pencil-skirt:3', 'ballet-flats:3', 'pearl-necklace:1'], ['lemon-blouse:1', 'wide-trousers:3', 'boat-shoes:1', 'cat-readers:3']];
const ELDER_M = [['oxford-shirt:2', 'pleated-trousers:1', 'brogues:1', 'reading-glasses:2'], ['polo-sweater:2', 'corduroy-trousers:1', 'moccasins:2'], ['linen-shirt:1', 'linen-trousers:0', 'boat-shoes:0', 'browline-glasses:1']];
const KID_G = [['graphic-sweatshirt:2', 'bubble-skirt:1', 'high-tops:1'], ['baby-tee:1', 'short-overalls:1', 'checked-skate-shoes:0'], ['star-hoodie:1', 'cycling-shorts:1', 'sneakers:2'], ['stripe-tee:1', 'ditsy-ruffle-skirt:1', 'mary-janes:2'], ['tie-dye-tee:1', 'denim-shorts:0', 'legwarmer-sneakers:1']];
const KID_B = [['graphic-sweatshirt:3', 'sweat-shorts:1', 'skate-shoes:2'], ['stripe-tee:2', 'bermuda-shorts:1', 'high-tops:0'], ['football-tee:1', 'cuffed-jeans:0', 'sneakers:1']];
const MEN = [['plain-tee:1', 'bermuda-shorts:1', 'sneakers:0'], ['stripe-tee:3', 'denim-shorts:1', 'skate-shoes:0'], ['football-tee:2', 'sweat-shorts:0', 'running-shoes:1'], ['art-tee:0', 'bermuda-shorts:2', 'boat-shoes:1']];
/** The grown-up beside a child: a parent with the same hair, or a grandparent. */
export function grownUp(kid: Guest): Guest {
  const dad = Math.random() < 0.45; const old = Math.random() < 0.35; const s = store.get(); const hairCol = old ? of([13, 21]) : kid.look.hairCol; const skin = kid.look.skin;
  if (dad) return { look: fitLook({ ...someGuy(s.season).look, skin, hairCol, hairCol2: hairCol, beard: of([0, 0, 1, 2]) }), outfit: wear(of(old ? ELDER_M : MEN2)), size: 1 };
  return { look: fitLook({ ...lady(), skin, hairCol, hairCol2: hairCol, fade: 0, ...(old ? { hair: of([2, 3, 8, 13, 14, 16]) } : {}) }), outfit: wear(of(old ? ELDER_W : WOMEN)), size: 1 };
}
const MEN2 = [['oxford-shirt:0', 'straight-jeans:1', 'slim-loafers:0'], ['polo-sweater:1', 'pleated-trousers:0', 'moccasins:1'], ['linen-shirt:0', 'cuffed-jeans:1', 'boat-shoes:0'], ['plain-tee:2', 'corduroy-trousers:0', 'sneakers:1']];
/** What must stay free for a treatment. */
export type Free = 'arm' | 'leg' | 'knee' | '';
const LONG = /sweatshirt|hoodie|layered|breton|stripe-tee/; const COVERED = /trousers|jeans|pants|overalls|culottes|boots|high-tops|legwarmer|midi/;
const fit = (l: string[][], free: Free): string[][] => l.filter((o) => !o.some((x) => (free === 'arm' ? LONG : free === 'leg' ? COVERED : free === 'knee' ? /trousers|jeans|pants|skirt/ : /^$/).test(x)));
const SINGER = [['column-gown:2', 'big-square-shades:1', 'strappy-heels:1', 'statement-drops:0'], ['sequin-beret:1', 'halter-jumpsuit:2', 'big-round-shades:2', 'disco-platforms:1', 'big-hoops:0'], ['metallic-dress:1', 'shield-shades:1', 'over-knee-boots:0', 'chandelier-earrings:1']];
/** Clothes by name; a name that is gone is left out instead of stopping the visit. */
function wear(l: readonly string[]): Outfit { let o: Outfit = {}; for (const x of l) try { o = { ...o, ...kit([x]) }; } catch { /* no longer in the shops */ } if (o.dress) { delete o.top; delete o.bottom; } return o; }
const lady = (): Look => ({ ...randomLook(START), skin: Math.floor(Math.random() * 14), guy: 0, sticker: 0, mark: 0 });
let last = '';
/** Somebody who fits. Names are never needed: neighbors are known by their faces. */
export async function guest(kind: Kind, known: boolean, free: Free = ''): Promise<Guest> {
  const s = store.get(); const guy = Math.random() < 0.45;
  if (known && !free) { const here = ['odette', 'kenji', 'marisol', 'wren', 'kofi', 'juno', 'zadie', 'hugo', 'teo', 'ines', 'mina', 'luca'].filter((n) => n !== last); const id = of(here); try { const n = await neighbour(id); last = id; const o = dressFor(n, s.season, 'hospital'); const q = { ...o }; delete q.coat; delete q.hat; delete q.bag; return { look: lookOf(n, dateOf()), outfit: q, size: 1, name: n.id }; } catch { /* somebody new instead */ } }
  if (kind === 'kid' || kind === 'plush') return guy ? { look: fitLook({ ...someGuy(s.season).look, beard: 0, eyeSize: 3, mouth: 2 }), outfit: wear(of(fit(KID_B, free))), size: 0.74 + Math.random() * 0.1 } : { look: fitLook({ ...lady(), hair: of([0, 4, 5, 7, 9, 17, 18]), eyeSize: 3, lips: 0, shadow: 0, liner: 0, blush: 1, freckles: of([0, 0, 2, 3]) }), outfit: wear(of(fit(KID_G, free))), size: 0.74 + Math.random() * 0.1 };
  if (kind === 'elder') return guy ? { look: fitLook({ ...someGuy(s.season).look, hairCol: of([13, 21]), hairCol2: 13, beard: of([0, 2, 3]) }), outfit: wear(of(ELDER_M)), size: 1 } : { look: fitLook({ ...lady(), hair: of([2, 3, 8, 13, 14, 16]), hairCol: of([13, 21]), hairCol2: 21, fade: 0 }), outfit: wear(of(ELDER_W)), size: 0.98 };
  if (kind === 'singer') return { look: fitLook({ ...lady(), hair: of([1, 12, 16, 11]), hairCol: of([14, 16, 9, 12]), lips: 2, lipCol: 3, mouth: 4, shadow: 2 }), outfit: wear(of(SINGER)), size: 1 };
  if (guy && free) return { look: someGuy('summer').look, outfit: wear(of(fit(MEN, free))), size: 1 }; if (guy) { const g = someGuy('summer'); const o = { ...g.outfit }; delete o.coat; delete o.hat; return { look: g.look, outfit: o, size: 1 }; } return { look: lady(), outfit: wear(of(fit(WOMEN, free))), size: 1 };
}
