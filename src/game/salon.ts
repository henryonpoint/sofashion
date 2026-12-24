import { NAIL_COLORS, START, TABS, type Key, type Look } from './look';
import { garment, type Outfit } from './outfit';

/** What a client can ask for. Each is one tap. */
export type WishKind = 'hair' | 'hairCol' | 'lips' | 'looks' | 'nails' | 'sticker';
export interface Wish { kind: WishKind; want: number; also: number[] }
export interface Client { id: string; name: string; look: Partial<Look>; outfit: Outfit; wishes: Wish[]; /** What she says when nothing matches. */ wild: string }

const wish = (kind: WishKind, want: number, ...also: number[]): Wish => ({ kind, want, also });
/** An outfit written short: "sundress:3 sandals". The number is the colour. */
export const wears = (list: string): Outfit => { const o: Outfit = {}; for (const w of list.split(' ')) { const [id, col = '0'] = w.split(':') as [string, string?]; const g = garment.get(id); if (!g) throw new Error(`No garment "${id}"`); o[g.slot] = { id, col: +col }; } return o; };
/** Every client brings three wishes. `want` is what she hopes for; `also` are the other choices on the tray. */
export const CLIENTS: Client[] = [
  { id: 'bride', name: 'The bride', look: { skin: 3, hair: 1, hairCol: 5, eye: 1, eyeCol: 6 }, outfit: wears('sundress:3 ballet-flats:2 pearl-necklace'), wishes: [wish('hair', 13, 5, 19, 20, 7), wish('looks', 12, 4, 8, 6, 5), wish('nails', 12, 9, 6, 1, 4)], wild: 'Bold wedding. Love it!' },
  { id: 'rocker', name: 'The rock star', look: { skin: 1, hair: 2, hairCol: 2, eye: 3, eyeCol: 4 }, outfit: wears('plain-tee:3 pleated-skirt:2 ankle-boots denim-jacket:2'), wishes: [wish('hair', 19, 0, 15, 9, 13), wish('hairCol', 16, 7, 14, 20, 12), wish('looks', 4, 13, 10, 0, 11)], wild: 'My drummer will cry!' },
  { id: 'birthday', name: 'The birthday girl', look: { skin: 9, hair: 7, tex: 3, hairCol: 1, eye: 0, eyeCol: 1 }, outfit: wears('party-dress:2 ballet-flats:4'), wishes: [wish('hair', 5, 13, 11, 18, 3), wish('lips', 3, 11, 9, 5, 7), wish('sticker', 5, 4, 3, 9, 1)], wild: 'I match my cake!' },
  { id: 'astronaut', name: 'The astronaut', look: { skin: 10, hair: 8, tex: 3, hairCol: 1, eye: 2, eyeCol: 2 }, outfit: wears('sport-tee:3 track-pants:0 sneakers star-necklace:1'), wishes: [wish('hair', 21, 9, 3, 14, 4), wish('hairCol', 18, 11, 8, 14, 20), wish('nails', 7, 5, 9, 4, 6)], wild: 'Aliens will be jealous!' },
  { id: 'dancer', name: 'The ballerina', look: { skin: 6, hair: 12, hairCol: 3, eye: 1, eyeCol: 0 }, outfit: wears('puff-top ruffle-skirt:0 ballet-flats:0'), wishes: [wish('hair', 8, 11, 19, 2, 9), wish('lips', 2, 14, 10, 9, 6), wish('sticker', 3, 4, 8, 5, 9)], wild: 'Swan Lake… remix!' },
  { id: 'mermaid', name: 'The surfer', look: { skin: 5, hair: 1, tex: 1, hairCol: 7, eye: 8, eyeCol: 5 }, outfit: wears('beach-shirt:1 plain-tee:0 denim-shorts:0 sandals:2'), wishes: [wish('hair', 16, 5, 21, 13, 2), wish('hairCol', 19, 12, 15, 9, 10), wish('looks', 11, 4, 7, 2, 14)], wild: 'The fish will stare!' },
  { id: 'star', name: 'The movie star', look: { skin: 2, hair: 2, hairCol: 8, eye: 2, eyeCol: 6 }, outfit: wears('sweater-dress:1 ankle-boots:0 hoop-earrings'), wishes: [wish('hairCol', 12, 9, 17, 20, 1), wish('looks', 14, 5, 13, 8, 0), wish('nails', 3, 9, 5, 8, 10)], wild: 'A whole new movie!' },
  { id: 'gamer', name: 'The gamer', look: { skin: 4, hair: 14, hairCol: 1, eye: 6, eyeCol: 10 }, outfit: wears('star-hoodie:4 leggings:1 high-tops:4'), wishes: [wish('hair', 18, 20, 12, 3, 13), wish('hairCol', 15, 7, 19, 13, 17), wish('nails', 9, 5, 1, 2, 12)], wild: 'New skin unlocked!' },
  { id: 'baker', name: 'The baker', look: { skin: 8, hair: 11, tex: 2, hairCol: 3, eye: 5, eyeCol: 3 }, outfit: wears('sundress:0 sneakers:2'), wishes: [wish('hair', 20, 7, 4, 19, 17), wish('lips', 5, 2, 9, 11, 8), wish('nails', 4, 7, 9, 8, 6)], wild: 'I look like frosting!' },
];
const LOVE = ['Obsessed!', 'So iconic!', 'Call the magazines!', 'I may never blink!'];
const TWIST = ['Ooh, plot twist!', 'Even better!', 'My dog won’t know me!', 'Wait… I’m stunning!'];

export const clientLook = (c: Client): Look => ({ ...START, ...c.look });
const sets = (() => { for (const t of TABS) for (const s of t.sections) for (const i of s.items) if (i.t === 'set') return i.sets; return []; })();
/** The look after one treatment. */
export function treat(l: Look, kind: WishKind, v: number): Look {
  if (kind === 'looks') return { ...l, ...sets[v]?.l };
  if (kind === 'lips') return { ...l, lipFin: 2, lipCol: v };
  if (kind === 'hairCol') return { ...l, hairCol: v, fade: 0 };
  if (kind === 'nails') return { ...l, ...NAIL_COLORS[v], nailArt: v, nailShape: 2 };
  return { ...l, [kind as Key]: v };
}
/** The tray for a wish: what she wants is in there, in a different spot each time. */
export function tray(w: Wish, seed: number): number[] { const l = [...w.also]; l.splice(Math.abs(seed) % (l.length + 1), 0, w.want); return l; }
/** Whatever happens she pays and leaves happy; the more wishes came true, the bigger the tip. */
export function react(c: Client, picks: (number | null)[], seed: number): { hits: number; coins: number; line: string } {
  const hits = c.wishes.filter((w, i) => picks[i] === w.want).length; const all = hits === c.wishes.length; const list = all ? LOVE : TWIST;
  return { hits, coins: 10 + hits * 5, line: hits === 0 ? c.wild : list[Math.abs(seed) % list.length]! };
}
export function today(n: number, rnd: () => number = Math.random): Client[] { const l = [...CLIENTS]; const out: Client[] = []; while (out.length < n && l.length) out.push(...l.splice(Math.floor(rnd() * l.length), 1)); return out; }
