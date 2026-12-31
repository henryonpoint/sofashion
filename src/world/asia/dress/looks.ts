/** What she can be dressed in at the dress house, step by step, and what goes on the turntable. No three, no React. */
import type { Look } from '../../../game/look';
import type { Outfit, Slot } from '../../../game/outfit';

export type Scene = 'court' | 'garden' | 'lights' | 'moon' | 'pavilion' | 'street';
/** One part of an outfit: `slot` hair changes her hairstyle, -1 is her own. */
export interface Part1 { slot: Slot | 'hair'; pic: string; label: string; opts: [id: string, col: number][] }
export interface Garb { id: string; pic: string; label: string; scene: Scene; parts: Part1[]; /** For friends who come along: women, then guys. */ her: string; him: string }
const all = (id: string, ...cols: number[]): [string, number][] => cols.map((c) => [id, c]);
const hair = (...l: number[]): [string, number][] => [...l, -1].map((n) => ['', n]);

export const GARBS: Garb[] = [
  { id: 'hanbok', pic: 'ay-hanbok', label: 'Hanbok', scene: 'court', her: 'hanbok flower-shoes braid-ribbon', him: 'hanbok-vest-top gathered-baji slim-loafers', parts: [
    { slot: 'dress', pic: 'ay-hanbok', label: 'Hanbok', opts: [...all('hanbok', 0, 1, 2, 3, 4, 5), ...all('flower-hanbok', 0, 1, 2)] }, { slot: 'hair', pic: 'ay-hair', label: 'Hair', opts: hair(10, 13) }, { slot: 'clip', pic: 'ay-ribbon', label: 'Ribbon', opts: all('braid-ribbon', 0, 1, 2, 3, 4) },
    { slot: 'bag', pic: 'ay-charm', label: 'Charm', opts: all('silk-knot-charm', 0, 1, 2) }, { slot: 'shoes', pic: 'ay-shoes', label: 'Shoes', opts: all('flower-shoes', 0, 1, 2, 3) }] },
  { id: 'kimono', pic: 'ay-kimono', label: 'Kimono', scene: 'garden', her: 'kimono zori-and-tabi folded-flower-pins', him: 'hakama-set zori-and-tabi', parts: [
    { slot: 'dress', pic: 'ay-kimono', label: 'Kimono', opts: [...all('kimono', 0, 1, 2, 3, 4), ...all('furisode', 0, 1, 2), ...all('hakama-set', 1, 0)] }, { slot: 'hair', pic: 'ay-hair', label: 'Hair', opts: hair(13, 14) }, { slot: 'clip', pic: 'ay-pins', label: 'Pins', opts: all('folded-flower-pins', 0, 1, 2, 3) }, { slot: 'shoes', pic: 'ay-geta', label: 'Zori', opts: all('zori-and-tabi', 0, 1, 2, 3) }] },
  { id: 'yukata', pic: 'ay-yukata', label: 'Yukata', scene: 'lights', her: 'yukata wooden-geta folded-flower-pins', him: 'plain-yukata wooden-geta', parts: [
    { slot: 'dress', pic: 'ay-yukata', label: 'Yukata', opts: all('yukata', 1, 0, 2, 3, 4) }, { slot: 'hair', pic: 'ay-hair', label: 'Hair', opts: hair(14, 13) }, { slot: 'clip', pic: 'ay-pins', label: 'Pins', opts: all('folded-flower-pins', 3, 0, 1, 2) }, { slot: 'bag', pic: 'ay-bag', label: 'Bag', opts: all('knot-bag', 2, 0, 1, 3, 4) }, { slot: 'shoes', pic: 'ay-geta', label: 'Geta', opts: all('wooden-geta', 0, 1, 2, 3) }] },
  { id: 'qipao', pic: 'ay-qipao', label: 'Qipao', scene: 'moon', her: 'qipao silk-flats', him: 'changshan slim-loafers', parts: [
    { slot: 'dress', pic: 'ay-qipao', label: 'Qipao', opts: [...all('qipao', 0, 1, 2, 3, 4, 5), ...all('ruqun-hanfu', 0, 1, 4)] }, { slot: 'hair', pic: 'ay-hair', label: 'Hair', opts: hair(13, 16) }, { slot: 'bag', pic: 'ay-fan', label: 'Fan', opts: all('round-fan', 0, 1, 2, 3) }, { slot: 'shoes', pic: 'ay-shoes', label: 'Shoes', opts: all('silk-flats', 0, 1, 2, 3, 4) }] },
  { id: 'thai', pic: 'ay-thai', label: 'Chut thai', scene: 'pavilion', her: 'chut-thai wedge-sandals jasmine-garland', him: 'raj-jacket chong-kraben slim-loafers', parts: [
    { slot: 'dress', pic: 'ay-thai', label: 'Chut thai', opts: all('chut-thai', 0, 1, 2, 3, 4) }, { slot: 'hair', pic: 'ay-hair', label: 'Hair', opts: hair(13, 1) }, { slot: 'clip', pic: 'ay-garland', label: 'Jasmine', opts: all('jasmine-garland', 0, 1, 2) }, { slot: 'shoes', pic: 'ay-shoes', label: 'Sandals', opts: all('wedge-sandals', 5, 0, 1) }] },
];

/** The turntable: Seoul and Tokyo layers. `''` leaves that part off. */
export const MIX: Part1[] = [
  { slot: 'top', pic: 'ay-top', label: 'Top', opts: [['boxy-cable-vest', 0], ['boxy-tee', 0], ['knot-button-top', 2], ['boxy-cable-vest', 3], ['boxy-tee', 1], ['knot-button-top', 1], ['boxy-cable-vest', 4]] },
  { slot: 'coat', pic: 'ay-layer', label: 'Jacket', opts: [['silk-bomber', 0], ['cropped-jacket', 0], ['tech-shell', 0], ['silk-bomber', 2], ['cropped-jacket', 3], ['tech-shell', 3], ['cropped-jacket', 1], ['', 0]] },
  { slot: 'bottom', pic: 'ay-pants', label: 'Pants', opts: [['wide-pleat-trousers', 0], ['skirt-over-trousers', 0], ['tech-trousers', 0], ['wide-pleat-trousers', 1], ['pleated-skirt', 1], ['skirt-over-trousers', 3], ['wide-pleat-trousers', 5], ['tech-trousers', 2]] },
  { slot: 'shoes', pic: 'ay-loafers', label: 'Shoes', opts: [['platform-loafers', 0], ['split-toe-boots', 0], ['platform-sneakers', 0], ['platform-loafers', 1], ['split-toe-boots', 1], ['high-tops', 3]] },
  { slot: 'bag', pic: 'ay-bag', label: 'Bag', opts: [['tiny-bag', 1], ['knot-bag', 0], ['tiny-bag', 4], ['knot-bag', 4], ['tiny-bag', 0], ['', 0]] },
  { slot: 'hat', pic: 'ay-hat', label: 'Hat', opts: [['deep-bucket-hat', 0], ['deep-bucket-hat', 1], ['slouchy-beanie', 0], ['deep-bucket-hat', 4], ['deep-bucket-hat', 5], ['', 0]] },
];

/** The outfit and hair for the choices made so far: undefined is a part that is not on yet. */
export function dressed(parts: Part1[], pick: (number | undefined)[], look: Look, base: Outfit = {}): { look: Look; outfit: Outfit } {
  const outfit: Outfit = { ...base }; let l = look;
  parts.forEach((q, i) => { const n = pick[i]; if (n === undefined) return; const [id, col] = q.opts[n % q.opts.length]!; if (q.slot === 'hair') { if (col >= 0) l = { ...look, hair: col }; } else if (id) outfit[q.slot] = { id, col }; else delete outfit[q.slot]; });
  return { look: l, outfit };
}
/** Clothes for a friend, in colors that differ from hers. */
export function kitFor(words: string, n: number, cols: (id: string) => number): Outfit | null { if (!words) return null; const o: Outfit = {}; for (const id of words.split(' ')) { const s = SLOT[id]; if (s) o[s] = { id, col: n % cols(id) }; } return o; }
const SLOT: Record<string, Slot> = { hanbok: 'dress', kimono: 'dress', yukata: 'dress', 'plain-yukata': 'dress', qipao: 'dress', 'chut-thai': 'dress', 'flower-shoes': 'shoes', 'zori-and-tabi': 'shoes', 'wooden-geta': 'shoes', 'silk-flats': 'shoes', 'wedge-sandals': 'shoes', 'slim-loafers': 'shoes', 'braid-ribbon': 'clip', 'folded-flower-pins': 'clip', 'jasmine-garland': 'clip', 'tang-jacket': 'coat', henley: 'top', 'pleated-trousers': 'bottom', 'hanbok-vest-top': 'top', 'gathered-baji': 'bottom', 'hakama-set': 'dress', changshan: 'dress', 'raj-jacket': 'top', 'chong-kraben': 'bottom' };
