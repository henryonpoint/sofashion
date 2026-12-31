import { store } from '../store';

/** The mountain passport: one picture stamp for each adventure, kept in the save as `mt:<id>`. */
export interface Stamp { id: string; name: string; /** What shows where to go. */ at: string }
export const PAGES: readonly { id: string; name: string; pic: string; tint: string; stamps: readonly Stamp[] }[] = [
  { id: 'mt-slopes', name: 'Slopes', pic: 'mt-ski', tint: '#dff0ff', stamps: [{ id: 'ski', name: 'Skiing', at: 'mt-slopes' }, { id: 'tube', name: 'Tubing', at: 'mt-slopes' }, { id: 'zip', name: 'Zip line', at: 'mt-slopes' }, { id: 'smores', name: 'S’mores', at: 'mt-slopes' }] },
  { id: 'mt-village', name: 'Village', pic: 'mt-lodge', tint: '#ffe6ee', stamps: [{ id: 'skate', name: 'The square', at: 'mt-village' }, { id: 'sleigh', name: 'Horses', at: 'mt-village' }, { id: 'pie', name: 'Pie', at: 'mt-village' }, { id: 'tub', name: 'Hot tub', at: 'mt-village' }] },
  { id: 'mt-ranch', name: 'Ranch', pic: 'mt-ranch', tint: '#fff0d0', stamps: [{ id: 'raft', name: 'Rafting', at: 'mt-ranch' }, { id: 'fish', name: 'Fishing', at: 'mt-ranch' }, { id: 'ride', name: 'Trail ride', at: 'mt-ranch' }, { id: 'dance', name: 'Barn dance', at: 'mt-ranch' }, { id: 'stars', name: 'Stars', at: 'mt-ranch' }] },
  { id: 'mt-geyser', name: 'Geysers', pic: 'mt-geyser', tint: '#dcf5f2', stamps: [{ id: 'geyser', name: 'Geyser', at: 'mt-geyser' }, { id: 'spring', name: 'Hot spring', at: 'mt-geyser' }, { id: 'ranger', name: 'Ranger', at: 'mt-geyser' }] },
  { id: 'mt-valley', name: 'Valley', pic: 'mt-bison', tint: '#e8f2d4', stamps: [{ id: 'bison', name: 'Bison', at: 'mt-valley' }, { id: 'bear', name: 'Bears', at: 'mt-valley' }, { id: 'fall', name: 'Waterfall', at: 'mt-valley' }, { id: 'album', name: 'Album', at: 'mt-valley' }] },
];
export const STAMPS: readonly Stamp[] = PAGES.flatMap((p) => p.stamps);
/** A gift for every six stamps, and one when the passport is full. */
export const GIFTS = [{ n: 6, wear: 'fairisle-sweater', coins: 40 }, { n: 12, wear: 'cowboy-hat', coins: 60 }, { n: 18, wear: 'cowboy-boots', coins: 80 }, { n: STAMPS.length, wear: 'shearling-jacket', coins: 200 }] as const;
export const got = (did: (id: string) => boolean): number => STAMPS.filter((s) => did(`mt:${s.id}`)).length;
/** The gift she can open now, or null. */
export const waiting = (did: (id: string) => boolean): (typeof GIFTS)[number] | null => GIFTS.find((g) => got(did) >= g.n && !did(`mt-gift:${g.n}`)) ?? null;
/** Opens it: something to wear, or a bigger bag of coins when she has it already. Never twice. */
export function open(g: (typeof GIFTS)[number]): 'wear' | 'coins' | null {
  if (got(store.did) < g.n || !store.once(`mt-gift:${g.n}`)) return null; if (store.get().owned.includes(g.wear)) { store.earn(g.coins * 2, 2); return 'coins'; } store.set({ owned: [...store.get().owned, g.wear] }); store.earn(g.coins, 2); return 'wear';
}
