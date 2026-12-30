import { resigned, unsigned } from './boss';
import { renamedCars, unnamed } from './cars';
import { namelessCompany, renamedCompany } from './company';
import { namelessHorse, renamedHorses } from './horses';
import { MAX_THANKS } from './clinic';
import { mended, noPaintings } from './painting';
import { MAX_COVERS, MAX_FABRICS, MAX_PHOTOS, SAVE_VERSION, type SaveFile } from './save';

/** The rules of the online world: secret codes, scrambling, and what may leave the device. Nothing here talks to the internet (see src/sync.ts). */
const WORDS = 'acorn amber apple apricot aqua arrow aspen atlas autumn bagel bamboo banana basil beacon berry birch biscuit blossom blue bonnet bramble breeze brook bubble butter button cactus camera candle canyon caramel carousel castle cedar cello cherry chestnut cinnamon cider citrus clover cloud coast cobalt cocoa coconut comet copper coral cotton cookie cricket crystal cupcake daisy dahlia dancer dawn denim desert dolphin domino dragon dream drum dune eagle echo ember emerald falcon feather fern fiddle fig finch firefly flamingo flute forest fossil fountain fox galaxy garden garnet gelato ginger glacier glitter globe gold grape guitar harbor harp hazel heather hickory holly honey horizon iris island ivory ivy jade jasmine jigsaw jungle juniper kayak kettle kite kiwi koala lagoon lantern lark laurel lava lavender lemon lilac lily lime linen lotus lunar lynx magnet magnolia mango maple marble marigold marina meadow melon meteor mint mirror mitten mocha moon mosaic moss muffin mustard nectar nest nutmeg oasis ocean olive onyx opal orange orbit orchid otter owl paddle panda papaya parade parrot pasta peach peacock pearl pebble pecan penguin peony pepper petal piano pickle pine pink pistachio planet plum pocket polka pony poppy prairie prism puffin pumpkin purple puzzle quartz quilt rabbit radio rainbow raven ribbon river robin rocket rose ruby saffron sailor salsa sandal sapphire satin scarlet seashell sequin shadow silver sketch sky snowy sparrow spice spruce star stone storm sugar summit sunny sunset swan tango teapot tiger timber toffee topaz tulip turtle twilight valley vanilla velvet violet waffle walnut water whisper willow windmill winter wonder yellow zebra zephyr zinnia'.split(' ');
type Bytes = Uint8Array<ArrayBuffer>;
/** Four words and two digits: easy to copy down, and far too many to guess. */
export function makeCode(): string { const r = crypto.getRandomValues(new Uint8Array(6)); const d = ((r[4]! << 8) | r[5]!) % 90 + 10; return [...r.slice(0, 4)].map((i) => WORDS[i]).concat(String(d)).join('-'); }
/** Reads what somebody typed. Capitals, spaces and dots do not matter. Null if it cannot be a code. */
export function tidyCode(text: string): string | null {
  const l = text.toLowerCase().match(/[a-z]+|[0-9]+/g) ?? []; return l.length === 5 && l.slice(0, 4).every((w) => WORDS.includes(w)) && /^[0-9]{2}$/.test(l[4]!) ? l.join('-') : null;
}
export interface Keys { /** Where the world is kept. The code cannot be worked out from it. */ id: string; key: CryptoKey }
export async function keysOf(code: string): Promise<Keys> {
  const from = await crypto.subtle.importKey('raw', new TextEncoder().encode(code), 'PBKDF2', false, ['deriveBits']);
  const bits = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode('fashion-world-1'), iterations: 310_000 }, from, 512));
  return { id: [...bits.slice(0, 32)].map((b) => b.toString(16).padStart(2, '0')).join(''), key: await crypto.subtle.importKey('raw', bits.slice(32), 'AES-GCM', false, ['encrypt', 'decrypt']) };
}
const pipe = async (b: Bytes, t: CompressionStream | DecompressionStream): Promise<Bytes> => new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(t)).arrayBuffer());
/** Pack small, then scramble with the code. */
export async function seal(text: string, key: CryptoKey): Promise<Bytes> {
  const raw = new TextEncoder().encode(text); const zip = typeof CompressionStream === 'function'; const b = zip ? await pipe(raw, new CompressionStream('gzip')) : raw; const iv = crypto.getRandomValues(new Uint8Array(12));
  const c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, b)); const out = new Uint8Array(13 + c.length); out[0] = zip ? 1 : 0; out.set(iv, 1); out.set(c, 13); return out;
}
export async function unseal(box: Bytes, key: CryptoKey): Promise<string> {
  const b = new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: box.slice(1, 13) }, key, box.slice(13))); return new TextDecoder().decode(box[0] ? await pipe(b, new DecompressionStream('gzip')) : b);
}
export const toText = (b: Uint8Array): string => { let s = ''; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192)); return btoa(s); };
export const toBytes = (t: string): Bytes => Uint8Array.from(atob(t), (c) => c.charCodeAt(0));

/** What goes online. Her characters' names stay on the device, and so do the sound switches. `cut` says some pictures were left out for size: 0 for none. */
export function outgoing(s: SaveFile, cut = 0): string {
  const keep = <T,>(l: T[]): T[] => (cut ? l.slice(Math.ceil(l.length * Math.min(1, cut / 4))) : l); const { sound: _s, music: _m, ...rest } = s;
  return JSON.stringify({ ...rest, people: s.people.map((p) => ({ ...p, name: '' })), pals: s.pals.map((p) => ({ ...p, name: '' })), cars: s.cars.map(unnamed), horses: s.horses.map(namelessHorse), company: namelessCompany(s.company), boss: unsigned(s.boss), album: keep(s.album), covers: keep(s.covers), fabrics: keep(s.fabrics), thanks: keep(s.thanks), ...(cut > 1 && { works: {}, framed: {} }), ...(cut > 2 && { paintings: noPaintings() }), ...(cut && { cut }) });
}
const both = (a: string[], b: string[], most: number): string[] => [...a.filter((x) => !b.includes(x)), ...b].slice(-most);
/** Puts an online world on this device: names this device knows stay, and so do its sound switches. Null when it was made by a newer game. */
export function incoming(text: string, mine: SaveFile): string | null {
  const r = JSON.parse(text) as SaveFile & { cut?: number }; if (typeof r.v !== 'number' || !Array.isArray(r.people)) throw new Error('not a world'); if (r.v > SAVE_VERSION) return null;
  const { cut, ...w } = r; const left = mine.people.filter((p) => p.name); const look = (l: unknown): string => JSON.stringify(l);
  const named: string[] = w.people.map((p) => { const i = left.findIndex((q) => look(q.look) === look(p.look)); return i < 0 ? '' : left.splice(i, 1)[0]!.name; });
  // Somebody with a new hairstyle is still the same person, when nobody was added or removed.
  if (w.people.length === mine.people.length) mine.people.forEach((q, i) => { const at = left.indexOf(q); if (at >= 0 && !named[i]) { named[i] = q.name; left.splice(at, 1); } });
  return JSON.stringify({ ...w, people: w.people.map((p, i) => ({ ...p, name: named[i] })), ...(w.pals && { pals: w.pals.map((p) => ({ ...p, name: mine.pals.find((q) => q.id === p.id)?.name ?? '' })) }), ...(w.cars && { cars: renamedCars(w.cars, mine.cars) }), ...(w.horses && { horses: renamedHorses(w.horses, mine.horses) }), ...(w.company && { company: renamedCompany(w.company, mine.company) }), ...(w.boss && { boss: resigned(w.boss, mine.boss) }), sound: mine.sound, music: mine.music, ...(cut && { works: { ...mine.works, ...w.works }, framed: { ...mine.framed, ...w.framed }, album: both(mine.album, w.album, MAX_PHOTOS), covers: both(mine.covers, w.covers, MAX_COVERS), fabrics: both(mine.fabrics, w.fabrics, MAX_FABRICS), thanks: both(mine.thanks, w.thanks ?? [], MAX_THANKS), paintings: mended(mine.paintings, w.paintings) }) });
}
