import type { Part, PlaceDef, Spot2, TapDef } from './types';

/** Where each end of a place leads. The outdoor places lie side by side: countryside, Garden Lane, Avenue, Downtown, beach, amusement park, water park. `z`: where she comes in. */
export interface Way { side: 'west' | 'east'; to: string; name: string; icon: string; z: number }
export const WAYS: Record<string, Way[]> = {
  country: [{ side: 'east', to: 'neighborhood.west', name: 'Go to Garden Lane', icon: 't-lane', z: 0.9 }],
  neighborhood: [{ side: 'west', to: 'country.east', name: 'Go to the countryside', icon: 't-barn', z: 0.5 }, { side: 'east', to: 'avenue.west', name: 'Go to the Avenue', icon: 's-avenue', z: 0.5 }],
  avenue: [{ side: 'west', to: 'neighborhood.east', name: 'Go to Garden Lane', icon: 't-lane', z: 0.9 }, { side: 'east', to: 'street.west', name: 'Go downtown', icon: 'street', z: 0.9 }],
  street: [{ side: 'west', to: 'avenue.east', name: 'Go to the Avenue', icon: 's-avenue', z: 0.7 }, { side: 'east', to: 'beach.west', name: 'Go to the beach', icon: 'summer', z: 0.7 }],
  beach: [{ side: 'west', to: 'street.east', name: 'Go downtown', icon: 'street', z: 3.9 }, { side: 'east', to: 'funpark.west', name: 'Go to the amusement park', icon: 'm-ferris', z: 3.9 }],
  funpark: [{ side: 'west', to: 'beach.east', name: 'Go to the beach', icon: 'summer', z: 3 }, { side: 'east', to: 'waterpark.west', name: 'Go to the water park', icon: 'm-slide', z: 3 }],
  waterpark: [{ side: 'west', to: 'funpark.east', name: 'Go to the amusement park', icon: 'm-ferris', z: 3 }],
  // France, a plane ride away: countryside, Versailles, Eiffel Tower, Champs-Élysées, gardens, Louvre, Montmartre.
  'fr-country': [{ side: 'east', to: 'fr-versailles.west', name: 'Go to Versailles', icon: 'f-palace', z: 2.6 }],
  'fr-versailles': [{ side: 'west', to: 'fr-country.east', name: 'Go to the countryside', icon: 'f-lavender', z: 2.6 }, { side: 'east', to: 'fr-eiffel.west', name: 'Go to the Eiffel Tower', icon: 'f-eiffel', z: 2.6 }],
  'fr-eiffel': [{ side: 'west', to: 'fr-versailles.east', name: 'Go to Versailles', icon: 'f-palace', z: 2.6 }, { side: 'east', to: 'fr-champs.west', name: 'Go to the Champs-Élysées', icon: 'f-arc', z: 2.6 }],
  'fr-champs': [{ side: 'west', to: 'fr-eiffel.east', name: 'Go to the Eiffel Tower', icon: 'f-eiffel', z: 2.6 }, { side: 'east', to: 'fr-parc.west', name: 'Go to the gardens', icon: 'f-fountain', z: 2.6 }],
  'fr-parc': [{ side: 'west', to: 'fr-champs.east', name: 'Go to the Champs-Élysées', icon: 'f-arc', z: 2.6 }, { side: 'east', to: 'fr-louvre.west', name: 'Go to the Louvre', icon: 'f-pyramid', z: 2.6 }],
  'fr-louvre': [{ side: 'west', to: 'fr-parc.east', name: 'Go to the gardens', icon: 'f-fountain', z: 2.6 }, { side: 'east', to: 'fr-quarter.west', name: 'Go to Montmartre', icon: 'f-mill', z: 2.6 }],
  'fr-quarter': [{ side: 'west', to: 'fr-louvre.east', name: 'Go to the Louvre', icon: 'f-pyramid', z: 2.6 }],
  // Lantern Bay, a plane ride away: mountains, garden valley, the neon crossing, the night market, the harbor. The island is a ferry ride from the harbor.
  'as-mountain': [{ side: 'east', to: 'as-garden.west', name: 'Go to the garden valley', icon: 'as-garden', z: 2.6 }],
  'as-garden': [{ side: 'west', to: 'as-mountain.east', name: 'Go to the mountains', icon: 'as-peak', z: 2.6 }, { side: 'east', to: 'as-neon.west', name: 'Go to the neon crossing', icon: 'as-lantern', z: 2.6 }],
  'as-neon': [{ side: 'west', to: 'as-garden.east', name: 'Go to the garden valley', icon: 'as-garden', z: 2.6 }, { side: 'east', to: 'as-night.west', name: 'Go to the night market', icon: 'as-bowl', z: 2.6 }],
  'as-night': [{ side: 'west', to: 'as-neon.east', name: 'Go to the neon crossing', icon: 'as-lantern', z: 2.6 }, { side: 'east', to: 'as-harbor.west', name: 'Go to the harbor', icon: 'as-ferry', z: 2.6 }],
  'as-harbor': [{ side: 'west', to: 'as-night.east', name: 'Go to the night market', icon: 'as-bowl', z: 2.6 }],
  // Montana, a plane ride away: the ski mountain, Big Sky village, the river ranch, and Yellowstone with its geysers and its wide valley.
  'mt-slopes': [{ side: 'east', to: 'mt-village.west', name: 'Go to Big Sky village', icon: 'mt-lodge', z: 2.6 }],
  'mt-village': [{ side: 'west', to: 'mt-slopes.east', name: 'Go to the ski mountain', icon: 'mt-ski', z: 2.6 }, { side: 'east', to: 'mt-ranch.west', name: 'Go to the river ranch', icon: 'mt-barn', z: 2.6 }],
  'mt-ranch': [{ side: 'west', to: 'mt-village.east', name: 'Go to Big Sky village', icon: 'mt-lodge', z: 2.6 }, { side: 'east', to: 'mt-geyser.west', name: 'Go to the geysers', icon: 'mt-geyser', z: 2.6 }],
  'mt-geyser': [{ side: 'west', to: 'mt-ranch.east', name: 'Go to the river ranch', icon: 'mt-barn', z: 2.6 }, { side: 'east', to: 'mt-valley.west', name: 'Go to the bison valley', icon: 'mt-bison', z: 2.6 }],
  'mt-valley': [{ side: 'west', to: 'mt-geyser.east', name: 'Go to the geysers', icon: 'mt-geyser', z: 2.6 }],
};
/** How far towards the camera she can walk: over the road, where there is one. */
export const front = (d: PlaceDef): number => d.road ?? d.area[3];
const inward = (d: PlaceDef, w: Way, m: number): number => (w.side === 'west' ? d.area[0] + m : d.area[2] - m);
/** Coming in at one end: a few steps from it, facing the middle. */
export const arrival = (d: PlaceDef, door: string): { at: Spot2; face: number } | null => { const w = WAYS[d.id]?.find((x) => x.side === door); return w ? { at: [inward(d, w, 2.9), w.z], face: w.side === 'west' ? 90 : -90 } : null; };
/** The whole end of the place is the way on: she can walk into it anywhere. */
export const wayTaps = (d: PlaceDef): TapDef[] => (WAYS[d.id] ?? []).map((w) => ({ id: `way-${w.side}`, label: w.name, icon: w.icon, at: [inward(d, w, 1.15), 0, w.z], box: [1.6, 2.35, 0.5], ry: w.side === 'west' ? 90 : -90, stand: [inward(d, w, 1.95), w.z], act: `go:${w.to}`, end: true }));
/** The signpost there: a big arrow. */
export const signpost = (w: Way): Part[] => { const s = w.side === 'west' ? -1 : 1; return [
  { s: 'cyl', d: [0.055, 2.05], c: '#7a4fd0', n: 10 }, { s: 'ball', d: [0.1], p: [0, 2.02, 0], c: 'gold', n: 10 }, { s: 'cyl', d: [0.2, 0.08, 0.16], c: '#5b3aa8', n: 14 },
  { s: 'box', d: [0.95, 0.4, 0.08], p: [s * 0.12, 1.42, 0.05], c: '#ff5a92', r: 0.04 }, { s: 'cone', d: [0.29, 0.34], p: [s * 0.58, 1.62, 0.05], e: [0, 0, s * -90], c: '#ff5a92', n: 4, sc: [1, 1, 0.2] },
  { s: 'box', d: [0.62, 0.09, 0.03], p: [s * 0.08, 1.575, 0.1], c: 'white', r: 0.01 }, { s: 'box', d: [0.26, 0.08, 0.03], p: [s * 0.32, 1.65, 0.1], e: [0, 0, s * -42], c: 'white', r: 0.01 }, { s: 'box', d: [0.26, 0.08, 0.03], p: [s * 0.32, 1.5, 0.1], e: [0, 0, s * 42], c: 'white', r: 0.01 },
]; };
