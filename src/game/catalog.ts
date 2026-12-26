/** Where a thing is found in the decorating panel. All of it is read from the data, so new things find their own place. No three, no React. */
import type { RoomKind } from './styles';
import { cozyOf } from './rest';
import type { ItemDef } from './types';

export type ShelfId = 'look' | 'mine' | 'saved' | 'walls' | 'seat' | 'bed' | 'pillow' | 'table' | 'store' | 'light' | 'rug' | 'green' | 'wall' | 'small' | 'kitchen' | 'bath' | 'fun' | 'holiday' | 'party' | 'out';
export interface Shelf { id: ShelfId; name: string; pic: string; subs: readonly [id: string, name: string][] }
export const SHELVES: readonly Shelf[] = [
  { id: 'look', name: 'Looks', pic: 'd-look', subs: [] },
  { id: 'mine', name: 'My designs', pic: 'ws-mine', subs: [] },
  { id: 'saved', name: 'Saved', pic: 'd-saved', subs: [['liked', 'Saved'], ['recent', 'Recent']] },
  { id: 'walls', name: 'Walls', pic: 'd-wall', subs: [['paint', 'Paint'], ['wall', 'Wallpaper'], ['floor', 'Floor'], ['curtain', 'Curtains'], ['window', 'Window'], ['door', 'Door'], ['mood', 'Ceiling light']] },
  { id: 'seat', name: 'Seating', pic: 'd-sofa', subs: [['sofa', 'Sofas'], ['chair', 'Chairs'], ['stool', 'Stools']] },
  { id: 'bed', name: 'Beds', pic: 'd-rest', subs: [] },
  { id: 'pillow', name: 'Pillows', pic: 'd-pillow', subs: [['pillow', 'Pillows'], ['throw', 'Throws']] },
  { id: 'table', name: 'Tables', pic: 'd-table', subs: [['coffee', 'Coffee'], ['dining', 'Dining'], ['side', 'Side'], ['desk', 'Desks']] },
  { id: 'store', name: 'Storage', pic: 'd-store', subs: [['low', 'Dressers'], ['shelf', 'Shelves'], ['closet', 'Closet']] },
  { id: 'light', name: 'Lights', pic: 'd-light', subs: [['ceiling', 'Ceiling'], ['floor', 'Floor'], ['table', 'Table'], ['wall', 'Wall'], ['fire', 'Fireplaces']] },
  { id: 'rug', name: 'Rugs', pic: 'd-rug', subs: [] },
  { id: 'green', name: 'Plants', pic: 'd-green', subs: [['floor', 'Big'], ['small', 'Small']] },
  { id: 'wall', name: 'Wall', pic: 'd-wallart', subs: [['poster', 'Posters'], ['art', 'Art'], ['mirror', 'Mirrors'], ['shelf', 'Shelves']] },
  { id: 'small', name: 'Little things', pic: 'd-small', subs: [] },
  { id: 'kitchen', name: 'Kitchen', pic: 'd-kitchen', subs: [['unit', 'Cabinets'], ['machine', 'Appliances'], ['counter', 'Countertop'], ['upper', 'On the wall'], ['food', 'Food']] },
  { id: 'bath', name: 'Bath', pic: 'd-bath', subs: [['tub', 'Tubs'], ['basin', 'Basins'], ['extra', 'Extras']] },
  { id: 'fun', name: 'Fun', pic: 'd-fun', subs: [['music', 'Music'], ['screen', 'Screens'], ['more', 'More']] },
  { id: 'holiday', name: 'Holidays', pic: 'd-holiday', subs: [['big', 'Trees and floor'], ['hang', 'Garlands and wreaths'], ['table', 'Table'], ['small', 'Little touches']] },
  { id: 'party', name: 'Party', pic: 'd-party', subs: [] },
  { id: 'out', name: 'Outdoors', pic: 'd-out', subs: [] },
];
const spots = new WeakMap<ItemDef, [ShelfId, string]>();
/** The shelf of a thing, and the part of that shelf. */
export function shelfOf(d: ItemDef): [ShelfId, string] { let s = spots.get(d); if (!s) { s = find(d); spots.set(d, s); } return s; }
function find(d: ItemDef): [ShelfId, string] {
  const [w, h] = d.size; if (/^closet-/.test(d.id) && d.cat !== 'light') return ['store', 'closet']; const is = (r: RegExp): boolean => r.test(d.id);
  const soft = d.cat === 'small' ? cozyOf(d) : null; if (soft === 'lean' || soft === 'lie') return ['pillow', soft === 'lean' ? 'pillow' : 'throw'];
  switch (d.cat) {
    case 'rest': if (d.seats?.[0]?.pose === 'lie' && !is(/chaise/)) return ['bed', '']; return ['seat', w >= 1.35 && !is(/bench/) || is(/sofa|chaise|module|corner/) ? 'sofa' : is(/stool|pouf|ottoman|bench|cushion/) || h < 0.55 ? 'stool' : 'chair'];
    case 'table': case 'desk': case 'storage':
      if (is(/desk|vanity/)) return ['table', 'desk']; if (is(/nightstand/) || (w <= 0.66 && h < 0.8)) return ['table', 'side']; if (d.tap === 'closet' || is(/wardrobe|closet/)) return ['store', 'closet'];
      if (h > 1.15) return ['store', 'shelf']; if (d.back || is(/dresser|sideboard|console|credenza|cabinet/)) return ['store', 'low']; return ['table', h < 0.65 ? 'coffee' : 'dining'];
    case 'light': return ['light', is(/fireplace|-stove$/) ? 'fire' : d.place === 'hang' ? 'ceiling' : d.place === 'wall' ? 'wall' : d.place === 'small' ? 'table' : 'floor'];
    case 'rug': return ['rug', ''];
    case 'green': return ['green', d.place === 'small' ? 'small' : 'floor'];
    case 'wall': return ['wall', d.surfaces?.length ? 'shelf' : is(/mirror/) || d.tap === 'closet' ? 'mirror' : is(/poster/) ? 'poster' : 'art'];
    case 'kitchen': return ['kitchen', d.place === 'wall' ? 'upper' : d.tap === 'eat' ? 'food' : is(/fridge|stove|range|cooktop|dishwasher|toaster|kettle|coffee|espresso|mixer/) ? 'machine' : d.place === 'small' ? 'counter' : 'unit'];
    case 'bath': return ['bath', is(/tub|shower/) ? 'tub' : is(/basin|sink|vanity|pedestal|toilet|washstand/) ? 'basin' : 'extra'];
    case 'fun': if (is(/mirror/)) return ['wall', 'mirror']; if (is(/coat-rail/)) return ['store', 'closet']; if (is(/-basket$/)) return ['small', '']; return ['fun', d.tap === 'music' || d.tap === 'strum' ? 'music' : d.tap === 'tv' ? 'screen' : 'more'];
    case 'holiday': return ['holiday', d.place === 'wall' || d.place === 'hang' ? 'hang' : d.place !== 'small' ? 'big' : is(/taper|pillar|candle|runner|setting|table|menorah|diya|coupes|donuts|sweets|cake|pie|turkey|cocoa|cracker|chocolates|tangerines|lemonade|picnic|bucket|gingerbread|cauldron/) ? 'table' : 'small'];
    case 'party': case 'out': return [d.cat, ''];
    default: return ['small', ''];
  }
}
const FIRST: Partial<Record<RoomKind | 'studio' | 'open', ShelfId[]>> = {
  living: ['seat', 'look', 'walls', 'pillow', 'table', 'rug', 'light', 'store', 'wall', 'green', 'small'], dining: ['table', 'look', 'walls', 'seat', 'light', 'rug', 'store', 'wall', 'green'], kitchen: ['kitchen', 'look', 'walls', 'seat', 'table', 'light', 'rug', 'small'],
  bed: ['bed', 'look', 'walls', 'pillow', 'table', 'store', 'light', 'rug', 'wall', 'green'], bath: ['bath', 'look', 'walls', 'light', 'rug', 'store', 'green', 'wall'], powder: ['bath', 'look', 'walls', 'light', 'wall', 'green'], closet: ['store', 'look', 'walls', 'light', 'rug', 'seat', 'wall', 'small', 'green'], kids: ['bed', 'look', 'walls', 'pillow', 'fun', 'table', 'store', 'rug', 'light'], open: ['out', 'look', 'seat', 'pillow', 'green', 'light', 'table', 'rug'],
};
/** Shelves in the order that helps in this kind of room. The first one is open at the start. */
export function shelvesFor(kind: RoomKind | 'studio' | 'open'): Shelf[] { const l = FIRST[kind] ?? []; const at = (s: Shelf): number => { const i = l.indexOf(s.id); return s.id === 'mine' ? (l.length ? 0.5 : 49.995) : s.id === 'saved' ? (l.length ? 2.5 : 49.997) : i < 0 ? (s.id === 'look' ? 49.9 : 50) : i; }; return SHELVES.map((s, i) => [s, at(s) + i / 100] as const).sort((a, b) => a[1] - b[1]).map(([s]) => s); }

/** Things made together share the start of their name, such as "paris-". */
const line = (d: ItemDef): string => (/^(mid|paris|quiet|cc|sc|sm|pp|th|dune|loft|dorm|nook|kit|cook|spa|closet|coast|deco|farm|hol)-/.exec(d.id)?.[0] ?? '');
/** Things for one sort of room, by the names they come in: a bath mat does not belong with a sofa. */
const zone = (d: ItemDef): string => (/^spa-|bath|towel/.test(d.id) || d.cat === 'bath' ? 'bath' : /^(cook|kit)-/.test(d.id) || d.cat === 'kitchen' ? 'kitchen' : /^closet-/.test(d.id) ? 'closet' : /^nook-/.test(d.id) ? 'kids' : d.cat === 'holiday' ? 'holiday' : '');
const suits = (a: ItemDef, b: ItemDef): boolean => { const z = zone(b); return !z || z === zone(a) || (z === 'kitchen' && shelfOf(a)[1] === 'dining'); };
/** How much two things have in common. Something that is in nearly every style counts for less. */
const shared = (a: ItemDef, b: ItemDef): number => 4 * a.styles.reduce((n, s) => n + (b.styles.includes(s) ? 1 : 0), 0) / Math.sqrt(Math.max(1, a.styles.length * b.styles.length)) + (line(a) && line(a) === line(b) ? 1.5 : 0);
const near = (a: ItemDef, b: ItemDef): number => Math.abs(a.size[0] - b.size[0]) + Math.abs(a.size[1] - b.size[1]) * 0.5;
/** Things of the same sort, the most alike first. `swap` keeps only what can take its place. */
export function alike(d: ItemDef, all: readonly ItemDef[], swap = false): ItemDef[] {
  const [s, u] = shelfOf(d); const score = (o: ItemDef): number => (shelfOf(o)[1] === u ? 0 : 6) + near(d, o) - shared(d, o) * 0.8;
  return all.filter((o) => o.id !== d.id && shelfOf(o)[0] === s && (!swap || o.place === d.place)).sort((a, b) => score(a) - score(b));
}
const WITH: Partial<Record<ShelfId, string[]>> = {
  pillow: ['pillow/pillow', 'pillow/throw', 'seat/sofa', 'rug', 'light/table'], seat: ['pillow/pillow', 'table/coffee', 'rug', 'light/floor', 'seat/chair', 'table/side', 'wall/art', 'wall/poster', 'small', 'green/floor', 'seat/stool'], bed: ['pillow/pillow', 'pillow/throw', 'table/side', 'light/table', 'rug', 'store/low', 'seat/stool', 'wall/art', 'wall/poster', 'light/ceiling'], table: ['seat/chair', 'light/ceiling', 'rug', 'small', 'green/small', 'light/table'], store: ['light/table', 'wall/mirror', 'small', 'green/small', 'wall/art'],
  light: ['seat/chair', 'table/side', 'small', 'green/floor'], rug: ['seat/sofa', 'table/coffee', 'light/floor', 'green/floor'], green: ['seat/chair', 'light/floor', 'store/shelf', 'small'], wall: ['store/low', 'light/wall', 'wall/poster', 'wall/art', 'green/small'], small: ['small', 'light/table', 'green/small', 'table/coffee'],
  kitchen: ['kitchen/unit', 'kitchen/machine', 'kitchen/upper', 'seat/stool', 'light/ceiling', 'kitchen/food'], bath: ['bath/basin', 'bath/tub', 'bath/extra', 'rug', 'light/wall', 'wall/mirror', 'green/small'], fun: ['seat/chair', 'light/floor', 'rug', 'small'], holiday: ['holiday/big', 'holiday/up', 'holiday/small', 'light/table', 'small'], party: ['party', 'kitchen/food', 'light/ceiling'], out: ['out', 'green/floor', 'seat/chair', 'light/floor'],
};
/** What suits a thing: other sorts of furniture in the same style, taken in turns. */
export function goesWith(d: ItemDef, all: readonly ItemDef[], most = 36): ItemDef[] {
  const rows = (WITH[shelfOf(d)[0]] ?? []).map((k) => { const [s, u] = k.split('/'); return all.filter((o) => o.id !== d.id && o.id !== 'moving-box' && shelfOf(o)[0] === s && (!u || shelfOf(o)[1] === u) && shared(d, o) > 0 && suits(d, o)).sort((a, b) => shared(d, b) - shared(d, a)); });
  const out: ItemDef[] = []; for (let n = 0; out.length < most && rows.some((r) => r.length > n * 2); n++) for (const r of rows) for (const o of r.slice(n * 2, n * 2 + 2)) if (!out.includes(o)) out.push(o); return out.slice(0, most);
}
export const MAX_LIKED = 200; export const MAX_RECENT = 24;
export const usedNow = (l: readonly string[], id: string): string[] => [id, ...l.filter((q) => q !== id)].slice(0, MAX_RECENT);
export const toggled = (l: readonly string[], id: string): string[] => (l.includes(id) ? l.filter((q) => q !== id) : [id, ...l].slice(0, MAX_LIKED));
