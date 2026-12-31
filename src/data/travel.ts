/** Everything on the map, by part of town. The outdoor places lie side by side (see `src/game/ways.ts`), and rooms belong to the place whose door leads to them. */
export interface Spot { to: string; name: string; icon: string }
/** `x`, `y`: the middle of its button on a map of 360 × 226. `in`: other rooms that count as being here. */
export interface Area extends Spot { x: number; y: number; col: string; spots: Spot[]; in?: string[]; /** Which map it is on; the home town when left out. */ city?: 'france' | 'italy' | 'asia' | 'montana'; /** One of her homes that also has a door here: shown with the rest, but it stays a home. */ home?: Spot }
/** These rooms are on the map as soon as they are built. */
const rooms = Object.keys(import.meta.glob(['./places/clinic.json', './places/kidsclinic.json', './places/library.json', './places/sorority.json', './places/college.json', './places/field.json'])); const built = (l: Spot[]): Spot[] => l.filter((q) => rooms.includes(`./places/${q.to}.json`));
export const AREAS: Area[] = [
  { to: 'country', name: 'Countryside', icon: 't-barn', x: 44, y: 62, col: '#5fb878', spots: [{ to: 'stable', name: 'Stable', icon: 'h-horse' }], in: ['trail'] },
  { to: 'neighborhood', name: 'Garden Lane', icon: 't-lane', x: 90, y: 138, col: '#2fae85', spots: [{ to: 'market', name: 'Food market', icon: 'm-market' }] },
  { to: 'avenue', name: 'Avenue', icon: 's-avenue', x: 160, y: 98, col: '#9a62e8', spots: [
    { to: 'bakery', name: 'Bakery', icon: 's-cupcake' }, { to: 'bakerykitchen', name: 'Baking', icon: 'm-bake' }, { to: 'perfume', name: 'Perfume', icon: 'm-scent' }, { to: 'jewels', name: 'Jewelry', icon: 'k-gem' }, { to: 'shoes', name: 'Shoes', icon: 'shoe' },
    { to: 'furniture', name: 'Furniture', icon: 'sofa' }, { to: 'showhome', name: 'Showrooms', icon: 'm-rooms' }, { to: 'workshop', name: 'Design studio', icon: 'm-studio' }, { to: 'arcade', name: 'Arcade', icon: 's-stick' }, { to: 'bowling', name: 'Bowling', icon: 'm-bowl' }, { to: 'karaoke', name: 'Karaoke', icon: 'm-mic' }, { to: 'motors', name: 'Cars', icon: 'c-mini' }, { to: 'garage', name: 'My garage', icon: 'c-key' }, { to: 'hqlobby', name: 'My company', icon: 'hq-tower' }], in: ['hq', 'boardroom'] },
  { to: 'mall', name: 'Mall', icon: 'm-mall', x: 196, y: 32, col: '#ff5a92', spots: [
    { to: 'cinema', name: 'Movies', icon: 'm-movie' }, { to: 'mallup', name: 'Food court', icon: 'pizza' }, { to: 'denim', name: 'Denim', icon: 'm-denim' }, { to: 'records', name: 'Records', icon: 'm-record' }, { to: 'toys', name: 'Plush', icon: 'm-plush' }, { to: 'candy', name: 'Candy', icon: 'm-candy' }, { to: 'artshop', name: 'Art', icon: 'm-paint' }], in: ['drive', 'screen'] },
  { to: 'street', name: 'Downtown', icon: 'street', x: 240, y: 128, col: '#ff7f50', spots: [
    { to: 'cafe', name: 'Café', icon: 'coffee' }, { to: 'cafeup', name: 'Rooftop', icon: 'm-roof' }, { to: 'boutique', name: 'Boutique', icon: 'hanger' }, { to: 'atelier', name: 'Atelier', icon: 'm-dress' }, { to: 'salon', name: 'Salon', icon: 'brush' }, { to: 'spa', name: 'Spa', icon: 'm-spa' },
    { to: 'petshop', name: 'Pets', icon: 'petshop' }, { to: 'petgarden', name: 'Pet garden', icon: 'paw' }, { to: 'florist', name: 'Flowers', icon: 't-bouquet' }, { to: 'bookshop', name: 'Books', icon: 'book' }, { to: 'grocery', name: 'Groceries', icon: 'm-grocery' }, { to: 'lobby', name: 'Work', icon: 'k-tower' }, { to: 'hospital', name: 'Hospital', icon: 'hp-heart' }, ...built([{ to: 'clinic', name: 'Exam room', icon: 'hp-steth' }, { to: 'kidsclinic', name: 'Kids\' doctor', icon: 'hp-teddy' }])], in: ['studio', 'cubicle', 'office', 'corner', 'subway', 'ward', 'docoffice'] },
  { to: 'campus', name: 'Campus', icon: 'cu-campus', x: 262, y: 80, col: '#8e2f4f', home: { to: 'dorm', name: 'Dorm room', icon: 'h-dorm' }, in: ['stacks', 'co-lecture', 'co-studio', 'co-lab', 'co-music'], spots: built([{ to: 'library', name: 'Library', icon: 'cu-library' }, { to: 'sorority', name: 'Starlight House', icon: 'cu-starlight' }, { to: 'college', name: 'Old Hall', icon: 'cu-hall' }, { to: 'field', name: 'Game day', icon: 'fd-soccer' }]) },
  { to: 'park', name: 'Park', icon: 'spring', x: 172, y: 186, col: '#58b34e', spots: [{ to: 'comet', name: 'Star dinner', icon: 'cm-comet' }, { to: 'chefkitchen', name: 'Star kitchen', icon: 'x-ch-hat' }] },
  { to: 'beach', name: 'Beach', icon: 'summer', x: 324, y: 124, col: '#3f8fe8', spots: [{ to: 'surfshop', name: 'Surf shop', icon: 'surf' }, { to: 'club', name: 'Dance club', icon: 'cb-club' }], in: ['beachride'] },
  { to: 'funpark', name: 'Fun park', icon: 'm-ferris', x: 324, y: 60, col: '#ff4f9a', spots: [] },
  { to: 'waterpark', name: 'Water park', icon: 'm-slide', x: 266, y: 30, col: '#19b5d8', spots: [] },
  { to: 'fr-country', name: 'Countryside', icon: 'f-lavender', x: 40, y: 48, col: '#9a6fd8', city: 'france', spots: [], in: ['fr-ride'] },
  { to: 'fr-versailles', name: 'Versailles', icon: 'f-palace', x: 74, y: 136, col: '#d9a93a', city: 'france', spots: [] },
  { to: 'fr-eiffel', name: 'Eiffel Tower', icon: 'f-eiffel', x: 146, y: 152, col: '#a87f62', city: 'france', spots: [{ to: 'fr-tower', name: 'The top', icon: 'f-eiffel' }] },
  { to: 'fr-champs', name: 'Champs-Élysées', icon: 'f-arc', x: 146, y: 62, col: '#e8508a', city: 'france', in: ['fr-drive'], spots: [{ to: 'fr-mode', name: 'Fashion house', icon: 'f-gown' }, { to: 'fr-macarons', name: 'Tea room', icon: 'f-macaron' }, { to: 'fr-cafe', name: 'Grand café', icon: 'coffee' }] },
  { to: 'fr-parc', name: 'Gardens', icon: 'f-fountain', x: 200, y: 104, col: '#58b34e', city: 'france', spots: [] },
  { to: 'fr-louvre', name: 'Louvre', icon: 'f-pyramid', x: 262, y: 62, col: '#3fa8d0', city: 'france', spots: [{ to: 'fr-gallery', name: 'Museum', icon: 'f-canvas' }] },
  { to: 'fr-quarter', name: 'Montmartre', icon: 'f-mill', x: 318, y: 126, col: '#d8443f', city: 'france', spots: [{ to: 'fr-jazz', name: 'Jazz club', icon: 'f-sax' }, { to: 'fr-cinema', name: 'Little cinema', icon: 'f-cinema' }, { to: 'fr-bistro', name: 'Bistro', icon: 'f-bistro' }, { to: 'fr-vintage', name: 'Vintage shop', icon: 'f-beret' }] },
  { to: 'it-village', name: 'Harbor village', icon: 'i-village', x: 142, y: 76, col: '#ff7f6a', city: 'italy', spots: [] },
  { to: 'it-drive', name: 'Coast road', icon: 'i-coast', x: 238, y: 118, col: '#2fa5c8', city: 'italy', spots: [] },
  { to: 'as-mountain', name: 'Mountains', icon: 'as-peak', x: 46, y: 50, col: '#4fa58a', city: 'asia', spots: [] },
  { to: 'as-garden', name: 'Garden valley', icon: 'as-garden', x: 92, y: 118, col: '#5fae5a', city: 'asia', spots: [{ to: 'as-tea', name: 'Tea house', icon: 'as-cup' }, { to: 'as-onsen', name: 'Hot springs', icon: 'as-spring' }] },
  { to: 'as-neon', name: 'Neon crossing', icon: 'as-lantern', x: 164, y: 74, col: '#e8408f', city: 'asia', spots: [{ to: 'as-beauty', name: 'Beauty lab', icon: 'as-mask' }, { to: 'as-arcade', name: 'Claw arcade', icon: 'as-claw' }, { to: 'as-dress', name: 'Dress house', icon: 'as-robe' }] },
  { to: 'as-night', name: 'Night market', icon: 'as-bowl', x: 206, y: 140, col: '#f0852e', city: 'asia', spots: [{ to: 'as-noodle', name: 'Noodle bar', icon: 'as-steam' }] },
  { to: 'as-harbor', name: 'Harbor', icon: 'as-ferry', x: 266, y: 84, col: '#3f7fe0', city: 'asia', spots: [] },
  { to: 'as-island', name: 'Green island', icon: 'as-isle', x: 318, y: 158, col: '#2fa5a0', city: 'asia', spots: [] },
  // Montana, a plane ride away (its map is in src/ui/sheets/map.tsx). From the ski mountain east to the wide valley of Yellowstone.
  { to: 'mt-slopes', name: 'Lone Peak', icon: 'mt-ski', x: 48, y: 64, col: '#5f8fe0', city: 'montana', spots: [] },
  { to: 'mt-village', name: 'Big Sky', icon: 'mt-lodge', x: 116, y: 104, col: '#b0713f', city: 'montana', spots: [{ to: 'mt-outfit', name: 'Boot shop', icon: 'mt-boot' }] },
  { to: 'mt-ranch', name: 'River ranch', icon: 'mt-barn', x: 180, y: 158, col: '#c8463e', city: 'montana', spots: [], in: ['mt-ride'] },
  { to: 'mt-geyser', name: 'Geysers', icon: 'mt-geyser', x: 240, y: 92, col: '#2fa5b8', city: 'montana', spots: [] },
  { to: 'mt-valley', name: 'Bison valley', icon: 'mt-bison', x: 310, y: 142, col: '#8a6a3a', city: 'montana', spots: [] },
];
/** The pin for her homes. */
export const HOME_PIN = { x: 280, y: 188, col: '#e8508a' };
/** The same on the map of Paris. */
export const FRENCH_HOME_PIN = { x: 240, y: 182, col: '#e8508a' };
export const ITALIAN_HOME_PIN = { x: 312, y: 132, col: '#e8508a' };
export const ASIAN_HOME_PIN = { x: 136, y: 186, col: '#e8508a' };
export const MONTANA_HOME_PIN = { x: 84, y: 180, col: '#e8508a' };
/** Every place the map can take her to, homes aside. */
export const TRAVEL: Spot[] = [{ to: 'home', name: 'Apartment', icon: 'h-home' }, ...AREAS.flatMap((a) => [{ to: a.to, name: a.name, icon: a.icon }, ...a.spots])];
/** The part of town a place is in. Her homes give `home`. */
export const areaOf = (id: string): string => AREAS.find((a) => a.to === id || a.in?.includes(id) || a.spots.some((s) => s.to === id))?.to ?? 'home';
