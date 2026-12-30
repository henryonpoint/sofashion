import type { Object3D } from 'three';
import { sfx, tone } from '../../audio/sfx';
import type { Part, Vec3 } from '../../game/types';
import { store } from '../../store';
import { art } from '../../ui/art';
import { sendHome } from '../parcel';
import { B, C, F, L, O, S, T } from '../rides/kit';
import { midOf, type RoomId } from './rooms';
import type { Choice, Stage } from './stage';
import { GIRLS, thanks } from './welcome';
import { host, type Sis } from './who';

// ---------- the sisters: what each one loves, and what she gives ----------
interface Taste { /** Three pictures that tell what she loves. */ clues: [string, string][]; /** The present that fits best. */ best: string; happy: string; /** What she gives, for the room at home. */ gives: { item: string; col: number }[]; hint: string }
export const TASTES: Record<Exclude<Sis, 'so-dot'>, Taste> = {
  'so-tess': { clues: [['so-plan', 'She draws a floor plan for a doghouse. It has a balcony.'], ['bz-pen', 'There are three pencils in her hair. She is looking for a pencil.'], ['h-cottage', 'She waves at a small house across the street. The house does not wave back.']], best: 'house', happy: 'A tiny house! With a tiny door! I am moving in.', gives: [{ item: 'nook-moon-lamp', col: 0 }, { item: 'th-book-stack', col: 0 }], hint: 'so-plan' },
  'so-maeve': { clues: [['so-bead', 'She counts beads in her sleep. She is at nine hundred.'], ['so-pearl', 'A pearl rolls by. She salutes it.'], ['cu-yarn', 'She ties a bow around the TV remote. It looks nice, to be fair.']], best: 'beads', happy: 'A whole box! Do not tell the sofa.', gives: [{ item: 'own-plush-cat', col: 0 }, { item: 'plush-bow', col: 0 }], hint: 'so-bead' },
  'so-priya': { clues: [['cake', 'She smells the oven and smiles. The oven is off.'], ['s-spoon', 'She conducts the radio with a wooden spoon.'], ['s-dough', 'There is flour on her nose. There is always flour on her nose.']], best: 'mixer', happy: 'My own bowl, with a spoon that fits! Nobody touch it. Everybody look at it.', gives: [{ item: 'cc-peony-vase', col: 0 }, { item: 'spa-candles', col: 0 }], hint: 'cake' },
  'so-bex': { clues: [['so-song', 'She hums. The fridge hums back. It is a duet.'], ['music', 'She taps a rhythm on a banana.'], ['note', 'She writes a song about the doorbell. Ding is the best part.']], best: 'musicbox', happy: 'It plays! And in my key! I will write it a verse.', gives: [{ item: 'gramophone', col: 0 }, { item: 'record-player', col: 0 }], hint: 'so-song' },
  'so-imani': { clues: [['so-step', 'She walks to the kitchen. In eight counts, with a turn.'], ['cb-dance', 'She dances with the mop. The mop is good.'], ['co-ribbon', 'She swings a ribbon and hits a lamp. She says sorry to the lamp.']], best: 'bells', happy: 'Bells for my feet! Now the whole street gets the beat.', gives: [{ item: 'mushroom-lamp', col: 0 }, { item: 'globe', col: 0 }], hint: 'so-step' },
  'so-yuki': { clues: [['hanger', 'She hangs up a coat that is not hers. It looked lonely.'], ['k-tape', 'She measures the cat next door. For a cape.'], ['bz-scissors', 'She cuts a paper dress out of the newspaper. The weather is on the sleeve.']], best: 'sewing', happy: 'Buttons, thread and a tiny pillow for the pins. I need to sit down.', gives: [{ item: 'jewel-box', col: 0 }, { item: 'orchid', col: 0 }], hint: 'hanger' },
};
const COLS = ['#a98be0', '#e58aa8', '#f0bf55', '#7fb8a4'] as const; const SIGN: ['star', 'heart', 'moon'] = ['star', 'heart', 'moon'];
const mark = (i: number, w: number, x: number, y: number, z: number, c = '#fff6e4', m: Partial<Part> = {}): Part => F(SIGN[i]!, w, w, 0.012, x, y, z, c, [3, 8, 14][i]!, m);
/** The presents: a picture, a name, and how they look in her color with her sign. About 0.3 m, on y = 0. */
export const GIFTS: Record<string, { pic: string; label: string; parts: (c: string, i: number) => Part[] }> = {
  house: { pic: 'so-house', label: 'Little house', parts: (c, i) => [B(0.24, 0.17, 0.17, 0, 0, 0, '#fff6e6', { r: 0.008 }), ...[-1, 1].map((k) => B(0.185, 0.02, 0.22, k * 0.07, 0.205, 0, c, { e: [0, 0, -k * 38], r: 0.004 })), { s: 'flat', shape: 'tri', d: [0.24, 0.1, 0.16], p: [0, 0.215, 0], c: '#fff6e6', n: 3 } as Part, F('arch', 0.055, 0.09, 0.01, 0, 0.045, 0.088, c, 8), ...[-1, 1].map((k) => B(0.045, 0.05, 0.006, k * 0.078, 0.07, 0.086, '#ffe2a0', { g: 'glow' })), mark(i, 0.05, 0, 0.2, 0.09, '#e8b04a'), B(0.03, 0.08, 0.03, 0.07, 0.22, -0.03, '#c98a62')] },
  beads: { pic: 'so-bead', label: 'Bead box', parts: (c, i) => [B(0.3, 0.075, 0.19, 0, 0, 0, c, { r: 0.01 }), ...[-0.095, 0, 0.095].flatMap((x, k) => [B(0.085, 0.008, 0.16, x, 0.072, 0, '#fff6e6'), ...Array.from({ length: 9 }, (_, j) => S(0.0125, 0.0125, 0.0125, x - 0.027 + (j % 3) * 0.027, 0.08, -0.05 + Math.floor(j / 3) * 0.05, [['#e58aa8', '#fff2c8'], ['#f0bf55', '#a98be0'], ['#7fb8a4', '#c65b7c']][k]![j % 2]!, 7, { f: 'gloss' }))]), B(0.3, 0.17, 0.014, 0, 0.075, -0.1, c, { e: [-14, 0, 0], r: 0.006 }), mark(i, 0.09, 0, 0.165, -0.112, '#fff6e4', { e: [-14, 0, 0] })] },
  mixer: { pic: 's-spoon', label: 'Baking bowl', parts: (c, i) => [L([[0.06, 0], [0.075, 0.006], [0.14, 0.09], [0.152, 0.13], [0.144, 0.132], [0.06, 0.02], [0, 0.018]], c, 26, { f: 'gloss' }), O(0.149, 0.007, 0, 0.131, 0, '#fff6e6', 28, { e: [90, 0, 0] }), C(0.137, 0.006, 0, 0.1, 0, '#fbe6b8', 24), T(0.009, [[0.02, 0.09, 0.02], [0.11, 0.2, -0.02], [0.16, 0.27, -0.04]], '#c4935f', 1), S(0.03, 0.04, 0.014, 0.17, 0.26, -0.045, '#c4935f', 10, { e: [0, 0, -40] }), mark(i, 0.07, 0, 0.066, 0.115, '#fff6e4', { e: [-38, 0, 0] })] },
  musicbox: { pic: 'music', label: 'Music box', parts: (c, i) => [C(0.12, 0.1, 0, 0, 0, c, 28, { r: 0.012 }), O(0.12, 0.007, 0, 0.012, 0, '#e8b04a', 28, { e: [90, 0, 0], f: 'metal' }), O(0.12, 0.007, 0, 0.096, 0, '#e8b04a', 28, { e: [90, 0, 0], f: 'metal' }), C(0.1, 0.008, 0, 0.1, 0, '#fff6e6', 26), C(0.006, 0.05, 0, 0.105, 0, '#e8b04a', 8), { s: 'cone', d: [0.042, 0.075], p: [0, 0.15, 0], c: '#e58aa8', n: 14 } as Part, S(0.02, 0.02, 0.02, 0, 0.215, 0, '#d79a72', 10), S(0.012, 0.012, 0.012, 0, 0.252, -0.004, '#4a3228', 8), ...[-1, 1].map((k) => T(0.005, [[k * 0.012, 0.205, 0], [k * 0.04, 0.24, 0], [k * 0.01, 0.275, 0]], '#d79a72', 2)), mark(i, 0.07, 0, 0.05, 0.122), T(0.007, [[0.12, 0.05, 0], [0.165, 0.05, 0], [0.165, 0.08, 0]], '#e8b04a', 1, { f: 'metal' })] },
  bells: { pic: 'bell', label: 'Dance bells', parts: (c, i) => [-1, 1].flatMap((k) => [O(0.068, 0.017, k * 0.08, 0.085, 0, c, 24, { e: [12, k * 12, 0] }), ...Array.from({ length: 8 }, (_, j) => { const a = j / 8 * Math.PI * 2; return S(0.017, 0.017, 0.017, k * 0.08 + Math.sin(a) * 0.072, 0.07 + Math.cos(a) * 0.072, 0.022, '#f0bf55', 9, { f: 'metal' }); }), mark(i, 0.05, k * 0.08, 0.085, 0.012, '#fff6e4')]) },
  sewing: { pic: 'bz-scissors', label: 'Sewing set', parts: (c, i) => [B(0.28, 0.06, 0.2, 0, 0, 0, c, { r: 0.012 }), B(0.25, 0.006, 0.17, 0, 0.058, 0, '#fff6e6'), ...[['#c65b7c', -0.09], ['#7fb8a4', -0.045], ['#f0bf55', 0.0]].flatMap(([q, x]) => [C(0.015, 0.05, x as number, 0.064, -0.045, q as string, 12), C(0.019, 0.005, x as number, 0.112, -0.045, '#c4935f', 12), C(0.019, 0.005, x as number, 0.062, -0.045, '#c4935f', 12)]), S(0.045, 0.034, 0.045, 0.075, 0.06, -0.03, '#d8485a', 14), ...[0, 1, 2, 3, 4].map((k) => S(0.0055, 0.0055, 0.0055, 0.075 + Math.sin(k * 1.4) * 0.022, 0.124 - (k % 2) * 0.006, -0.03 + Math.cos(k * 1.4) * 0.022, ['#ffd45e', '#fff', '#a98be0'][k % 3]!, 6)), ...[0, 1, 2, 3].map((k) => C(0.014, 0.005, -0.09 + k * 0.034, 0.064, 0.02 + (k % 2) * 0.03, ['#a98be0', '#e58aa8', '#f0bf55', '#7fb8a4'][k]!, 12)), mark(i, 0.055, 0.075, 0.03, 0.104)] },
};
const PAPER = [['#cdb6ee', '#8f73c9'], ['#fbe3a6', '#e8a94a'], ['#f6c3d2', '#d8688c'], ['#bfe0d3', '#5f9c8a']] as const; const RIBBON = ['#fff8ee', '#e8b04a', '#c65b7c', '#8f73c9'] as const;
/** Wrapped up: paper with small dots, a ribbon and a big bow. */
const wrapped = (p: number, r: number, bow = true): Part[] => { const [a, b] = PAPER[p]!; const c = RIBBON[r]!; const H = 0.27; return [B(0.34, H, 0.27, 0, 0, 0, a, { r: 0.008 }), ...Array.from({ length: 12 }, (_, i) => S(0.016, 0.016, 0.003, -0.14 + (i % 4) * 0.093, 0.03 + Math.floor(i / 4) * 0.085, 0.135, b, 8)), ...(bow ? [B(0.05, H + 0.006, 0.276, 0, 0, 0, c), B(0.346, H + 0.006, 0.05, 0, 0, 0, c), F('bow', 0.26, 0.17, 0.03, 0, H + 0.075, 0.02, c, 8, { e: [-14, 0, 0] }), S(0.028, 0.03, 0.026, 0, H + 0.045, 0.035, c, 9)] : [])]; };

// ---------- where to hide it ----------
interface Den { id: string; pic: string; label: string; room: RoomId; at: Vec3; ry: number; /** Where she looks last, and where she comes from. */ stand: [number, number]; from: [number, number]; peek: [number, number]; look: Vec3 }
const L0 = midOf('living'); const K0 = midOf('kitchen'); const G0 = midOf('garden'); const D0 = midOf('dressing');
export const DENS: readonly Den[] = [
  { id: 'piano', pic: 'x-piano', label: 'Piano', room: 'living', at: [L0 - 2.72, 0, -0.95], ry: 18, stand: [L0 - 2.2, -0.35], from: [L0 + 1.9, 1.5], peek: [L0 + 0.4, 1.65], look: [L0 - 1.3, 0.95, 0] },
  { id: 'sofa', pic: 'sofa', label: 'Sofa', room: 'living', at: [L0 + 1.3, 0.02, -0.1], ry: -12, stand: [L0 + 1.5, 0.7], from: [L0 - 2.4, 1.4], peek: [L0 + 2.75, 1.35], look: [L0 + 0.4, 0.95, 0.1] },
  { id: 'table', pic: 'kt-eat', label: 'Kitchen', room: 'kitchen', at: [K0 + 2.75, 0, 0.62], ry: 14, stand: [K0 + 2.1, 1.05], from: [K0 - 1.8, 1.4], peek: [K0 + 0.4, 1.55], look: [K0 + 1.5, 0.95, 0.3] },
  { id: 'swing', pic: 'so-garden', label: 'Porch swing', room: 'garden', at: [G0 + 1.35, 0.3, -1.15], ry: -14, stand: [G0 + 0.9, -0.1], from: [G0 - 2.6, 1.5], peek: [G0 + 2.7, 0.7], look: [G0 + 0.7, 1.0, -0.1] },
  { id: 'shoes', pic: 'shoe', label: 'Shoes', room: 'dressing', at: [D0 - 0.7, 0, -1.35], ry: 10, stand: [D0 - 0.2, -0.7], from: [D0 + 2.6, 1.1], peek: [D0 - 2.0, 0.6], look: [D0 - 0.1, 0.95, -0.1] },
];

// ---------- the week ----------
/** Six days and what comes on each: draw, look, a surprise for her, make, hide, and everybody together. */
export interface Week { to: Sis; from: Sis; day: number; gift: string; col: number; sign: number; paper: number; ribbon: number; den: string }
const KEY = 'so:week:'; const DAYS = ['so-letter', 'eyes', 'question', 'gift', 'so-house', 'so-heart'];
const isSis = (v: unknown): v is Sis => GIRLS.includes(v as Sis);
/** Kept as one line with the other things she has done, so old saves and old games can both live with it. */
export function readWeek(done: readonly string[]): Week | null {
  const l = done.find((d) => d.startsWith(KEY))?.slice(KEY.length).split(','); if (!l) return null; const [to, from, day, gift, col, sign, paper, ribbon, den] = l; const n = (v: string | undefined, most: number): number => { const q = Math.floor(Number(v)); return q >= 0 && q <= most ? q : 0; };
  if (!isSis(to) || !isSis(from) || to === from) return null; const g = gift && GIFTS[gift] ? gift : ''; const d = DENS.some((q) => q.id === den) ? den! : ''; let at = n(day, 5); if (at > 3 && !g) at = 3; return { to, from, day: at, gift: g, col: n(col, 3), sign: n(sign, 2), paper: n(paper, 3), ribbon: n(ribbon, 3), den: d };
}
export const writeWeek = (done: readonly string[], w: Week | null): string[] => [...done.filter((d) => !d.startsWith(KEY)), ...(w ? [`${KEY}${[w.to, w.from, w.day, w.gift, w.col, w.sign, w.paper, w.ribbon, w.den].join(',')}`] : [])];
const save = (w: Week | null): void => store.set({ done: writeWeek(store.get().done, w) });
const knew = (id: Sis): boolean => store.did(`so:ss:${id}`);
const any = <X>(l: readonly X[]): X => l[Math.floor(Math.random() * l.length)]!;
/** Whom the next note can name: first everybody she has not had yet. */
export const drawFrom = (done: readonly string[], not?: Sis): Sis[] => { const l = GIRLS.filter((g) => !done.includes(`so:ss:${g}`) && g !== not); return l.length ? l : GIRLS.filter((g) => g !== not); };

/** The strip of days at the top. */
const strip = (s: Stage, day: number): void => { s.extra('so-week', DAYS.map((p, i) => `<u class="${i === day ? 'now' : i < day ? 'past' : ''}">${art[p] ?? ''}</u>`).join('')); };
/** On a phone lying down the days take a strip off the top: everything sits a little lower. */
const short = (): number => (innerHeight < 460 ? 0.16 : 0);
const night = async (s: Stage): Promise<void> => { [784, 659, 523].forEach((f, i) => tone(f, f, 0.4, 0.05, 'sine', i * 0.14)); await s.wait(0.2); };

/** Secret sister: a week of small surprises, one day after the other. She can go at any time; the week waits for her. */
export async function secret(s: Stage): Promise<void> {
  let q = readWeek(store.get().done);
  for (;;) {
    const day = q?.day ?? 0; strip(s, day);
    if (day === 0) q = await draw(s); else if (day === 1) await clues(s, q!); else if (day === 2) await surprise(s, q!); else if (day === 3) await make(s, q!); else if (day === 4) await hide(s, q!); else { await reveal(s, q!); return; }
    q = { ...q!, day: day + 1 }; save(q); strip(s, day + 1); await night(s); s.hush();
    if (await s.pick([{ id: 'next', pic: 'sun', label: 'Next day', hot: true }, { id: 'bye', pic: 'so-moon', label: 'Good night' }]) === 'bye') return;
  }
}

// ---------- 1: a note from the hat ----------
async function draw(s: Stage): Promise<Week> {
  const { me } = s; const x = L0 - 0.75; const at: Vec3 = [x + 0.05, 0.3, 0.62];
  await s.blink(() => { me.sit([x - 0.5, 0.53, -0.84], 6); s.sit('so-dot', [x + 0.55, 0.53, -0.84], -10); s.sit('so-maeve', [L0 + 1.55, 0.48, -1.15], -10); s.sit('so-bex', [x - 1.1, 0.53, -0.7], 16); s.company([{ at: [x - 2.17, 0.5, 0.06], face: 50, pose: 'sit', sit: true }, { at: [x + 1.2, 0.53, -0.66], face: -24, pose: 'sit', sit: true }]); s.make([C(0.17, 0.2, 0, 0, 0, '#5d4b8f', 26, { d: [0.17, 0.2, 0.19] }), C(0.3, 0.014, 0, 0.19, 0, '#5d4b8f', 30, { r: 0.005 }), C(0.165, 0.01, 0, 0.198, 0, '#2f2650', 24), O(0.176, 0.016, 0, 0.04, 0, '#e8b04a', 28, { e: [90, 0, 0] }), ...Array.from({ length: 7 }, (_, i) => B(0.085, 0.012, 0.05, Math.sin(i * 2.4) * 0.08, 0.2 + (i % 3) * 0.012, Math.cos(i * 2.4) * 0.08, i % 2 ? '#fff8ee' : '#efe6fb', { e: [12 * (i % 3), i * 50, 8] }))], at); s.look([x, 0.85, 0], 2.3, { pitch: 14, wide: 2.9, slim: [2.3, x + 0.05], ease: 20 }); });
  await s.say('so-dot', 'Secret sister week! Draw a name. Be sneaky and be nice, all week long.', ['so-secret', 'heart']); let last: Sis | undefined;
  for (;;) {
    s.look([at[0] - 0.12, 0.84 + short(), 0], 1.75 + short(), { pitch: 20, slim: [Math.max(0.95, 2.45 * innerWidth / innerHeight), at[0] - 0.16], clear: 1.4 }); s.hush(); await s.pick([0, 1, 2].map((i) => ({ id: String(i), pic: 'so-letter', label: 'A note' }))); const to = any(drawFrom(store.get().done, last)); last = to; sfx.zip();
    const note = s.make([B(0.2, 0.004, 0.15, 0, 0, 0, '#fff8ee', { r: 0.001 }), F('heart', 0.09, 0.09, 0.006, 0, 0.004, 0, '#a98be0', 8, { e: [-90, 0, 0] })], [at[0], 0.52, at[2]]); await s.tween(0.7, (k) => { const e = 1 - (1 - k) ** 3; note.position.set(at[0], 0.52 + e * 0.2, at[2] + e * 0.14); note.rotation.x = e * 0.7; note.scale.setScalar(0.5 + e * 0.5); }); s.g.fx.burst([at[0], 0.75, at[2] + 0.1], { n: 12, up: 0.7, out: 0.4, size: 0.025 }); sfx.sparkle();
    const h = host(to); s.extra('so-card', `<i>${art[h.pic] ?? ''}</i><b>${h.name}</b>`); s.look([x, 0.9, 0], 2.2, { pitch: 12, wide: 2.8, slim: [2.2, x + 0.05] }); await s.say(null, 'Shh! Only you can see this.', [], 2); s.hush(); const a = await s.pick([{ id: 'keep', pic: 'so-heart', label: 'Keep it', hot: true }, { id: 'again', pic: 'd-redo', label: 'Draw again' }]); s.extra('so-card', '').remove(); s.g.drop(note);
    if (a === 'again') continue; me.doll.pose = 'cheer'; await s.say('so-dot', 'No names, no hints. I know everything, and I say nothing.', ['s-hug', 'laugh']); return { to, from: any(GIRLS.filter((g) => g !== to)), day: 0, gift: '', col: 0, sign: 0, paper: 0, ribbon: 0, den: '' };
  }
}

// ---------- 2: what does she love? ----------
const SEEN: { id: string; pic: string; label: string; set: (s: Stage, to: Sis) => void }[] = [
  { id: 'garden', pic: 'so-garden', label: 'Garden', set: (s, to) => { s.put(to, [G0 + 0.9, 0.75], 8, 'idle'); s.me.put([G0 - 1.05, 1.25], 60); s.company([{ at: [G0 - 1.75, 0, 0.75], face: 60, pose: 'idle' }, { at: [G0 - 2.3, 0, 1.25], face: 60, pose: 'idle' }]); s.look([G0 + 0.05, 1.0 + short(), 0.9], 2.5, { pitch: 9, wide: 3.4, slim: [2.75, G0 - 0.1], ease: 20 }); } },
  { id: 'kitchen', pic: 'd-kitchen', label: 'Kitchen', set: (s, to) => { s.put(to, [K0 + 0.9, 1.05], -4, 'idle'); s.me.put([K0 - 0.95, 1.4], 60); s.company([{ at: [K0 - 1.6, 0, 0.95], face: 60, pose: 'idle' }, { at: [K0 - 2.2, 0, 1.4], face: 60, pose: 'idle' }]); s.look([K0, 1.05 + short(), 0.9], 2.5, { pitch: 9, wide: 3.4, slim: [2.75, K0 - 0.05], ease: 20 }); } },
  { id: 'dressing', pic: 'so-dress', label: 'Upstairs', set: (s, to) => { s.put(to, [D0 + 0.9, 0.75], -4, 'idle'); s.me.put([D0 - 0.95, 1.15], 60); s.company([{ at: [D0 - 1.6, 0, 0.6], face: 60, pose: 'idle' }, { at: [D0 - 2.2, 0, 1.1], face: 60, pose: 'idle' }]); s.look([D0, 1.05 + short(), 0.7], 2.5, { pitch: 9, wide: 3.4, slim: [2.75, D0 - 0.05], ease: 20 }); } },
];
const taste = (id: Sis): Taste => TASTES[id as Exclude<Sis, 'so-dot'>];
async function clues(s: Stage, q: Week): Promise<void> {
  const h = host(q.to); const t = taste(q.to); const got: string[] = []; const seen = new Set<string>(); await s.say(null, `What does ${h.name} love? Watch her for a day.`, [], 2.4);
  while (got.length < 3) {
    s.hush(); s.dots(got, 3); const id = await s.pick(SEEN.filter((k) => !seen.has(k.id)).map((k) => ({ id: k.id, pic: k.pic, label: k.label }))); seen.add(id); const [pic, text] = t.clues[got.length]!; await s.blink(() => { SEEN.find((k) => k.id === id)!.set(s, q.to); }); s.dots(got, 3); const p = s.who(q.to); p.doll.pose = (['dance', 'work', 'model'] as const)[got.length]!; s.me.doll.pose = 'idle';
    s.w.say(p, [pic, 'heart'], 60); sfx.pop(); await s.say(null, text, [], 3.6); s.hush(); await s.pick([{ id: 'note', pic, label: 'Got it!', hot: true }]); got.push(pic); s.dots(got, 3); tone(660 + got.length * 110, 660 + got.length * 110, 0.2, 0.08, 'triangle'); s.w.say(s.me, [pic], 1.4); s.w.say(p, ['heart'], 0.6);
    if (got.length === 2) { p.face(s.me.x, s.me.z); p.doll.pose = 'wave'; s.me.act('wave', 1.4); await s.say(q.to, 'Oh, hi! Were you standing there the whole time?', ['question', 'laugh']); }
  }
  await s.wait(0.4); s.noDots();
}

// ---------- 3: somebody has thought of her, too ----------
async function surprise(s: Stage, q: Week): Promise<void> {
  const { me } = s; const t = taste(q.from); const x = 0.55; const z = 1.15; let box = null as Object3D | null;
  await s.blink(() => { s.put('so-bex', [L0 - 0.6, 1.5], 0, 'dance'); s.put('so-tess', [L0 + 0.6, 1.6]); me.put([x - 0.55, z + 0.1], 40); s.put('so-dot', [x + 0.98, z - 0.1], -36); s.company([{ at: [x - 1.25, 0, z - 0.35], face: 40, pose: 'idle' }, { at: [x + 1.8, 0, z - 0.5], face: -40, pose: 'idle' }]); s.make([C(0.21, 0.42, 0, 0, 0, '#efe6fb', 26, { r: 0.02 }), C(0.225, 0.05, 0, 0.42, 0, '#8f73c9', 26, { r: 0.015 })], [x + 0.2, 0, z + 0.15]); box = s.make(wrapped(1, 3), [x + 0.2, 0.47, z + 0.15], 8); s.look([x + 0.25, 0.95 + short(), z], 2.1, { pitch: 9, wide: 2.6, slim: [2.1, x + 0.2], ease: 20 }); });
  await s.say('so-dot', 'This was on the stairs. It has your name on it, and glitter.', ['gift', 'wow']); s.hush(); await s.pick([{ id: 'open', pic: 'gift', label: 'Open it', hot: true }]); sfx.zip(); const b = box!; await s.tween(0.5, (k) => { b.scale.set(1 + 0.12 * Math.sin(k * 9), 1 - 0.1 * Math.sin(k * 9), 1); }); s.g.drop(b); s.confetti([x + 0.2, 0.8, z + 0.2], 30); sfx.sparkle();
  s.make([C(0.13, 0.012, 0, 0, 0, '#fff8ee', 22), ...[0, 1, 2, 3].flatMap((i) => [C(0.05, 0.016, Math.sin(i * 1.6) * 0.05, 0.012 + i * 0.013, Math.cos(i * 1.6) * 0.05, '#d9a566', 14), ...[0, 1, 2].map((j) => S(0.008, 0.007, 0.008, Math.sin(i * 1.6) * 0.05 + Math.sin(j * 2.1) * 0.024, 0.026 + i * 0.013, Math.cos(i * 1.6) * 0.05 + Math.cos(j * 2.1) * 0.024, '#5e3a28', 5))]), B(0.13, 0.17, 0.006, -0.12, 0.0, 0.05, '#cdb6ee', { e: [-14, 14, 0] })], [x + 0.2, 0.47, z + 0.15]);
  me.doll.pose = 'cheer'; await s.say(null, 'Cookies, and a card. No name, only two pictures.', [], 2.6); s.extra('so-card', `<i>${art[t.hint] ?? ''}</i><i>${art[t.clues[1]![0]] ?? ''}</i>`); s.w.say(me, [t.hint, 'question'], 4); await s.say('so-dot', 'Hm! Who could that be? I know. I will not tell. It is very hard.', ['eyes', 'laugh']); s.hush(); await s.pick([{ id: 'yum', pic: 'treat-cookie', label: 'Yum!', hot: true }]); s.extra('so-card', '').remove(); me.doll.pose = 'eat'; sfx.munch(); s.w.say(me, ['yum', 'heart'], 2); await s.wait(1.5); me.doll.pose = 'idle';
}

// ---------- 4: the present ----------
async function make(s: Stage, q: Week): Promise<void> {
  const { me } = s; const h = host(q.to); const x = K0 + 0.1; const z = 1.35; const top = 0.72; const at: Vec3 = [x, top, z + 0.05]; /** Her whole face, the table under it, and room for the days above and the buttons below. */ const near = (ease = 4): void => s.look([x - 0.08, innerHeight < 460 ? 1.06 : 1.17, z - 0.2], innerHeight < 460 ? 1.52 : 1.62, { pitch: 14, wide: 1.6, slim: [0.74, x - 0.08], ease, clear: 1.6 }); let o = null as Object3D | null; const t = taste(q.to);
  await s.blink(() => { me.put([x - 0.18, z - 0.62], 6); s.company([{ at: [x - 0.95, 0, z - 0.6], face: 20, pose: 'idle' }, { at: [x + 0.8, 0, z - 0.6], face: -20, pose: 'idle' }]); s.make([B(1.3, 0.035, 0.62, 0, top - 0.035, 0, '#c4935f', { r: 0.01, f: 'woodx' }), ...[-1, 1].flatMap((a) => [-1, 1].map((b) => B(0.05, top - 0.035, 0.05, a * 0.58, 0, b * 0.25, '#fff8ee', { r: 0.008 }))), ...PAPER.map(([c, e], i) => ({ s: 'cyl', d: [0.026, 0.3], p: [0.44, top - 0.124 + (i > 2 ? 0.045 : 0), -0.16 + (i % 3) * 0.054 + (i > 2 ? 0.027 : 0)], c: i % 2 ? c : e, n: 12, e: [0, 0, 90] }) as Part), ...RIBBON.map((c, i) => C(0.034, 0.03, -0.5 + (i % 2) * 0.075, top, -0.16 + Math.floor(i / 2) * 0.08, c, 14))], [x, 0, z]); near(20); });
  await s.say(null, `A present for ${h.name}. What will make her smile?`, [], 2.6); s.dots(t.clues.map((c) => c[0]), 3); s.hush(); q.gift = await s.pick(Object.entries(GIFTS).map(([id, g]) => ({ id, pic: g.pic, label: g.label }))); const g = GIFTS[q.gift]!; s.noDots();
  s.hush(); const own = (await s.pick([{ id: 'make', pic: 'hand', label: 'Make it', hot: true }, { id: 'shop', pic: 'kt-bag', label: 'From the shop' }])) === 'make'; const show = (bounce = true): void => { s.g.drop(o); o = s.make(g.parts(COLS[q.col]!, q.sign), at, -8); o.scale.setScalar(1.25); if (bounce) s.g.fx.jump(o, 0.05); };
  if (own) {
    // Glue, paint, polish: three small things to do, then it is there.
    near(); me.doll.pose = 'work'; o = s.make(g.parts('#f3e9d8', q.sign), at, -8); o.scale.setScalar(1.25); sfx.pop(); q.col = +(await s.pick(COLS.map((c, i) => ({ id: String(i), pic: tin(c), label: ['Lilac', 'Rose', 'Gold', 'Sage'][i]! })))); show(false); const f = o!; f.scale.setScalar(0.01); sfx.whoosh(); await s.tween(0.8, (k) => { f.scale.setScalar(1.25 * Math.max(0.01, k + Math.sin(k * Math.PI) * 0.18)); }); s.g.fx.burst([x, top + 0.2, z], { n: 14, up: 0.7, out: 0.5, size: 0.03 });
    for (const [i, [pic, label]] of ([['bz-scissors', 'Glue it'], ['t-paint', 'Paint it'], ['k-sparkle', 'Polish it']] as const).entries()) { await s.pick([{ id: 'do', pic, label, hot: true }]); s.g.fx.jump(o!, 0.06); [sfx.zip, sfx.brush, sfx.sparkle][i]!(); s.g.fx.burst([x, top + 0.2, z + 0.12], { n: 12, up: 0.6, out: 0.5, size: 0.028, cols: [COLS[q.col]!, '#fff6e4', '#f0bf55'] }); await s.wait(0.5); }
  } else { q.col = Math.floor(Math.random() * 4); show(); sfx.pop(); near(); }
  const sign = await s.pick(SIGN.map((k, i) => ({ id: String(i), pic: `so-${k}`, label: ['Star', 'Heart', 'Moon'][i]! }))); q.sign = +sign; show(); sfx.star(); await s.say(null, own ? 'Handmade. It leans a little. That is how you know.' : 'Straight from the gift shop, with a sign from you.', [], 2.4);
  // ---------- paper and ribbon ----------
  const wrap = (bow: boolean): void => { if (o) s.g.drop(o); o = s.make(wrapped(q.paper, q.ribbon, bow), at, -8); s.g.fx.jump(o, 0.06); }; s.hush(); q.paper = +(await s.pick(PAPER.map(([a], i) => ({ id: String(i), pic: tin(a, 'roll'), label: ['Lilac', 'Yellow', 'Pink', 'Mint'][i]! })))); wrap(false); sfx.zip(); await s.wait(0.5); q.ribbon = +(await s.pick(RIBBON.map((a, i) => ({ id: String(i), pic: tin(a, 'bow'), label: ['Cream', 'Gold', 'Berry', 'Purple'][i]! })))); wrap(true); sfx.sparkle(); s.confetti([x, top + 0.5, z], 24);
  near(); me.doll.pose = 'cheer'; await s.say(null, 'Wrapped! Tomorrow it needs a very good hiding place.', [], 2.6);
}
/** Small pictures of paint, paper and ribbon in a color. */
function tin(c: string, kind = 'pot'): string { const k = `so-t-${kind}-${c.slice(1)}`; art[k] ??= `<svg viewBox="0 0 32 32" aria-hidden="true">${kind === 'roll' ? `<path d="M5 9h17v18H5z" fill="${c}"/><path d="M22 6a3 3 0 0 1 3 3v18a3 3 0 0 1-6 0V9a3 3 0 0 1 3-3z" fill="${c}" stroke="#5d4b8f" stroke-width="1.200"/><path d="M8.500 13h.1M13 17h.1M8.500 21h.1M15 23h.1M15.500 12h.1" stroke="#5d4b8f" stroke-width="2.600" stroke-linecap="round"/>` : kind === 'bow' ? `<path d="M16 15C6 4 2 9 4 15s7 6 12 1c5 5 10 5 12-1s-2-11-12 0z" fill="${c}" stroke="#5d4b8f" stroke-width="1.200"/><path d="M14 17l-5 11 5-2 2 4 2-4 5 2-5-11z" fill="${c}" stroke="#5d4b8f" stroke-width="1.200" stroke-linejoin="round"/>` : `<path d="M6 12h20l-1.500 16h-17z" fill="#f4eefc"/><ellipse cx="16" cy="12" rx="10" ry="4" fill="${c}"/><path d="M8 13c1 6 3 7 4 3s3-1 3-3z" fill="${c}"/><path d="M6 12c0-9 20-9 20 0" stroke="#5d4b8f" stroke-width="1.500" fill="none"/>`}</svg>`; return k; }

// ---------- 5: hide it, and watch ----------
async function hide(s: Stage, q: Week): Promise<void> {
  const { me } = s; const p = s.who(q.to); s.hush(); await s.say(null, 'Quick, while nobody is looking. Where does it go?', [], 2.4); s.hush(); q.den = await s.pick(DENS.map((d) => ({ id: d.id, pic: d.pic, label: d.label }))); const d = DENS.find((k) => k.id === q.den)!; let o = null as Object3D | null; const up = s.w.cam.aspect < 0.8; const dir = Math.sign(d.peek[0] - d.at[0]); const peek: [number, number] = [up && Math.abs(d.peek[0] - d.at[0]) > 1.95 ? d.at[0] + dir * 1.95 : d.peek[0], d.peek[1]]; const away = d.room === 'kitchen' ? L0 : K0;
  await s.blink(() => { GIRLS.filter((g) => g !== q.to).forEach((g, i) => s.put(g, [away - 1.6 + i * 0.8, 1.5])); s.put(q.to, [0.9, 1.6]); me.put([d.stand[0], d.stand[1]], 180); o = s.make(wrapped(q.paper, q.ribbon), [d.at[0], d.at[1], d.at[2]], d.ry); s.company([{ at: [peek[0], 0, peek[1] - 0.45], face: 0, pose: 'idle' }, { at: [peek[0] + dir * 0.6, 0, peek[1] - 0.6], face: 0, pose: 'idle' }]); s.look([d.look[0], d.look[1] + short(), d.look[2]], 2.5, { pitch: 11, wide: 3.9, slim: [Math.max(2.2, Math.abs(peek[0] - d.at[0]) + 0.75), (peek[0] + d.at[0]) / 2], ease: 20 }); }); const box = o!; const y = box.position.y; box.position.y = y + 0.9; sfx.whoosh(); await s.tween(0.6, (k) => { box.position.y = y + 0.9 * (1 - k * k); }); s.g.fx.jump(box, 0.1); sfx.drop(); await s.wait(0.3); me.pace = 3.6; s.w.say(me, ['x-lb-shh', 'laugh'], 2); await s.walk(me, peek, -dir * 50);
  p.pace = 1.5; p.put(d.from, 0); await s.walk(p, [(d.from[0] + d.stand[0]) / 2, (d.from[1] + d.stand[1]) / 2 + 0.15], 0); await s.say(q.to, 'I have a feeling. It is a present-shaped feeling.', ['question', 'gift']);
  // Two small hints from her, whichever she likes. Every one of them helps.
  const mid: [number, number] = [(d.from[0] + d.stand[0]) / 2, (d.from[1] + d.stand[1]) / 2 + 0.15];
  for (let n = 0; n < 2; n++) { s.hush(); const a = await s.pick([{ id: 'hum', pic: 'music', label: 'Hum' }, { id: 'laugh', pic: 'laugh', label: 'Giggle' }, { id: 'eyes', pic: 'eyes', label: 'Look there' }]); if (a === 'hum') { [523, 587, 659].forEach((f, i) => tone(f, f, 0.25, 0.07, 'triangle', i * 0.14)); s.w.say(me, ['music'], 1.5); } else if (a === 'laugh') { sfx.giggle(); me.act('laugh', 1.4); s.w.say(me, ['laugh'], 1.5); } else { me.face(d.at[0], d.at[2]); s.w.say(me, ['eyes'], 1.5); } s.g.fx.jump(box, 0.05); await s.wait(0.5); const k = (n + 1) / 2; await s.walk(p, [mid[0] + (d.stand[0] - mid[0]) * k, mid[1] + (d.stand[1] - mid[1]) * k]); p.face(d.at[0], d.at[2]); if (!n) await s.say(q.to, a === 'hum' ? 'The house is humming. Warmer?' : a === 'laugh' ? 'Something giggled. The plants are in on it.' : 'Everybody is looking at that corner. Interesting!', ['eyes', 'question']); }
  s.hush(); s.w.say(p, ['gift', 'wow'], 2.5); p.doll.pose = 'cheer'; sfx.star(); s.look([(d.at[0] + d.stand[0]) / 2, d.look[1], d.stand[1]], 2.0, { pitch: 9, wide: 2.4, slim: [2.0, (d.at[0] + d.stand[0]) / 2] }); await s.wait(0.9); const from = box.position.clone(); p.faceAngle(0); p.doll.pose = 'hold'; await s.tween(0.7, (k) => { const e = k * k * (3 - 2 * k); box.position.set(from.x + (p.x + 0.0 - from.x) * e, from.y + (0.62 - from.y) * e, from.z + (p.z + 0.34 - from.z) * e); box.scale.setScalar(1 - 0.2 * e); box.rotation.y *= 1 - e; });
  s.confetti([p.x, 1.7, p.z + 0.2], 40); await s.say(q.to, 'For me? The paper is so pretty, I will open it when everybody is there.', ['gift', 'heart']); s.pose([p], 'cheer'); me.act('cheer', 1.5); s.w.say(me, ['laugh', 'heart'], 2); await s.wait(1.2);
}

// ---------- 6: everybody together ----------
async function reveal(s: Stage, q: Week): Promise<void> {
  const { me } = s; const x = G0 + 0.9; const up = s.w.cam.aspect < 0.8; const to = s.who(q.to); const from = s.who(q.from); const rest = GIRLS.filter((g) => g !== q.to && g !== q.from); const t = taste(q.to); const f = taste(q.from); const g = GIFTS[q.gift] ?? GIFTS[t.best]!; /** The others stand up on the porch, so everybody can be seen. */ const row = up ? [-1.02, -0.4, 0.42, 1.06] : [-1.85, -0.85, 1.14, 1.8]; let box = null as Object3D | null; let mine: Object3D | null = null;
  await s.blink(() => { s.time('sunset'); rest.forEach((id, i) => s.sit(id, Math.abs(row[i]!) > 1.5 ? [x + row[i]!, 0, 0.25] : [x + row[i]!, 0.3, -1.05], -row[i]! * 8, 'idle').doll.seated = false); s.put('so-dot', [x + 0.2, 0.1], 0); s.put(q.to, [x + 0.62, 1.12], -14); s.put(q.from, [x - (up ? 1.02 : 1.3), 0.95], 14); me.put([x - 0.42, 1.25], 14); s.company([{ at: [x + (up ? 1.25 : 2.45), 0, up ? 0.35 : 0.3], face: -18, pose: 'idle' }, { at: [x - (up ? 1.3 : 2.5), 0, up ? 0.1 : 0.3], face: 18, pose: 'idle' }]); box = s.make(wrapped(q.paper, q.ribbon), [x + 0.62, 0.62, 1.46]); box.scale.setScalar(0.8); s.look([x, 1.1, 0.8], 2.9, { pitch: 9, wide: 4.3, slim: [3.0, x], ease: 20 }); s.w.extraLamps.push({ at: { x, y: 2.4, z: 1.8 } as never, col: '#3a2c1c', r: 5 }); });
  await s.say('so-dot', 'The week is over. Hands on hearts. Who was whose secret sister?', ['so-secret', 'heart']);
  // What she made, for everybody to see.
  s.hush(); await s.pick([{ id: 'tell', pic: 'so-heart', label: 'It was me!', hot: true }]); me.act('wave', 1.5); to.face(me.x, me.z); s.w.say(to, ['wow', 'heart'], 2); s.g.drop(box); const o = s.make(g.parts(COLS[q.col]!, q.sign), [x + 0.62, 0.74, 1.46], -6); o.scale.setScalar(1.05); sfx.sparkle(); s.confetti([x + 0.6, 1.4, 1.4], 40); s.look([x + 0.15, 1.02, 1.1], 2.0, { pitch: 9, wide: 2.4, slim: [2.1, x + 0.12] }); to.doll.pose = 'cheer'; s.pose(rest.map((id) => s.who(id)), 'cheer');
  await s.say(q.to, q.gift === t.best ? t.happy : `${g.label}! I did not know I needed one. I do. I love it already.`, [g.pic, 'heart']); await s.say(q.to, 'You watched me all week? I thought you were just very fond of doorways.', ['laugh', 's-hug']);
  // And who was hers?
  s.look([x, 1.1, 0.8], 2.9, { pitch: 9, wide: 4.3, slim: [3.0, x] }); s.pose(rest.map((id) => s.who(id)), 'idle'); await s.say('so-dot', 'And who left cookies for you?', ['treat-cookie', 'question']); s.extra('so-card', `<i>${art[f.hint] ?? ''}</i><i>${art[f.clues[1]![0]] ?? ''}</i>`); const wrong = rest.slice().sort(() => Math.random() - 0.5).slice(0, 2); const l = [q.from, ...wrong].sort((a, b) => a.localeCompare(b)); const out = new Set<string>();
  for (;;) { s.hush(); const a = (await s.pick(l.filter((id) => !out.has(id)).map((id) => ({ id, pic: host(id).pic, label: host(id).name })))) as Sis; if (a === q.from) break; out.add(a); s.pose([s.who(a)], 'laugh'); await s.say(a, 'I wish it was me! I would have eaten the cookies.', ['laugh', 'treat-cookie']); }
  s.extra('so-card', '').remove(); from.pace = 2.6; const present = f.gives[knew(q.to) ? 1 : 0]!; await s.say(q.from, 'It was me! All week! I nearly burst.', ['heart', 'wow']); s.look([x - 0.55, 1.02, 1.0], 2.0, { pitch: 9, wide: 2.4, slim: [2.1, x - 0.6] }); from.face(me.x, me.z); me.face(from.x, from.z); from.doll.pose = me.doll.pose = 'cheer'; sfx.star(); s.confetti([x - 0.7, 1.7, 1.1], 50);
  mine = s.g.make({ use: present.item, col: present.col } as Parameters<typeof s.g.make>[0]); mine.position.set(x - 0.72, 0.62, 1.55); s.keepMade(mine); s.g.fx.jump(mine, 0.12);
  // It counts from here, whatever she does next.
  store.once(`so:ss:${q.to}`); save(null); const home = sendHome([present]).catch(() => null); thanks('so:secret', 30); await s.say(q.from, 'And this is for your room. I carried it past you twice.', ['gift', 'heart']); const h = await s.promise<Awaited<typeof home>>((done) => { void home.then(done); }); await s.say(null, `It is on its way: open the moving box at home${h ? ` in your ${h.name.toLowerCase()}` : ''}.`, [], 3.2);
  s.look([x, 1.1, 0.8], 2.9, { pitch: 9, wide: 4.3, slim: [3.0, x] }); me.faceAngle(0); from.faceAngle(8); to.faceAngle(-8); s.pose([me, to, from, s.who('so-dot'), ...rest.map((id) => s.who(id))], 'cheer'); sfx.applause(); s.confetti([x, 2.0, 1.1], 80); await s.say('so-dot', 'Six sneaky girls and nobody told. I am so proud. And so tired.', ['so-star', 'so-heart', 'so-moon']); s.extra('so-week', '').remove();
}
export type { Choice };
