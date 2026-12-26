/** Everything on the map, by part of town. The outdoor places lie side by side (see `src/game/ways.ts`), and rooms belong to the place whose door leads to them. */
export interface Spot { to: string; name: string; icon: string }
/** `x`, `y`: the middle of its button on a map of 360 × 226. `in`: other rooms that count as being here. */
export interface Area extends Spot { x: number; y: number; col: string; spots: Spot[]; in?: string[] }
export const AREAS: Area[] = [
  { to: 'country', name: 'Countryside', icon: 't-barn', x: 44, y: 62, col: '#5fb878', spots: [] },
  { to: 'neighborhood', name: 'Garden Lane', icon: 't-lane', x: 90, y: 138, col: '#2fae85', spots: [{ to: 'market', name: 'Food market', icon: 'm-market' }] },
  { to: 'avenue', name: 'Avenue', icon: 's-avenue', x: 160, y: 98, col: '#9a62e8', spots: [
    { to: 'bakery', name: 'Bakery', icon: 's-cupcake' }, { to: 'bakerykitchen', name: 'Baking', icon: 'm-bake' }, { to: 'perfume', name: 'Perfume', icon: 'm-scent' }, { to: 'jewels', name: 'Jewelry', icon: 'k-gem' }, { to: 'shoes', name: 'Shoes', icon: 'shoe' },
    { to: 'furniture', name: 'Furniture', icon: 'sofa' }, { to: 'showhome', name: 'Showrooms', icon: 'm-rooms' }, { to: 'workshop', name: 'Design studio', icon: 'm-studio' }, { to: 'arcade', name: 'Arcade', icon: 's-stick' }, { to: 'bowling', name: 'Bowling', icon: 'm-bowl' }, { to: 'karaoke', name: 'Karaoke', icon: 'm-mic' }] },
  { to: 'mall', name: 'Mall', icon: 'm-mall', x: 196, y: 32, col: '#ff5a92', spots: [
    { to: 'cinema', name: 'Movies', icon: 'm-movie' }, { to: 'mallup', name: 'Food court', icon: 'pizza' }, { to: 'denim', name: 'Denim', icon: 'm-denim' }, { to: 'records', name: 'Records', icon: 'm-record' }, { to: 'toys', name: 'Plush', icon: 'm-plush' }, { to: 'candy', name: 'Candy', icon: 'm-candy' }, { to: 'artshop', name: 'Art', icon: 'm-paint' }], in: ['screen'] },
  { to: 'street', name: 'Downtown', icon: 'street', x: 240, y: 128, col: '#ff7f50', spots: [
    { to: 'cafe', name: 'Café', icon: 'coffee' }, { to: 'cafeup', name: 'Rooftop', icon: 'm-roof' }, { to: 'boutique', name: 'Boutique', icon: 'hanger' }, { to: 'atelier', name: 'Atelier', icon: 'm-dress' }, { to: 'salon', name: 'Salon', icon: 'brush' }, { to: 'spa', name: 'Spa', icon: 'm-spa' },
    { to: 'petshop', name: 'Pets', icon: 'petshop' }, { to: 'petgarden', name: 'Pet garden', icon: 'paw' }, { to: 'florist', name: 'Flowers', icon: 't-bouquet' }, { to: 'bookshop', name: 'Books', icon: 'book' }, { to: 'grocery', name: 'Groceries', icon: 'm-grocery' }, { to: 'lobby', name: 'Work', icon: 'k-tower' }], in: ['studio', 'cubicle', 'office', 'corner', 'subway'] },
  { to: 'park', name: 'Park', icon: 'spring', x: 172, y: 186, col: '#58b34e', spots: [] },
  { to: 'beach', name: 'Beach', icon: 'summer', x: 318, y: 78, col: '#3f8fe8', spots: [{ to: 'surfshop', name: 'Surf shop', icon: 'surf' }] },
  { to: 'funpark', name: 'Amusement park', icon: 'm-ferris', x: 322, y: 28, col: '#ff4f9a', spots: [] },
  { to: 'waterpark', name: 'Water park', icon: 'm-slide', x: 260, y: 40, col: '#19b5d8', spots: [] },
];
/** The pin for her homes. */
export const HOME_PIN = { x: 290, y: 186, col: '#e8508a' };
/** Every place the map can take her to, homes aside. */
export const TRAVEL: Spot[] = [{ to: 'home', name: 'Apartment', icon: 'h-home' }, ...AREAS.flatMap((a) => [{ to: a.to, name: a.name, icon: a.icon }, ...a.spots])];
/** The part of town a place is in. Her homes give `home`. */
export const areaOf = (id: string): string => AREAS.find((a) => a.to === id || a.in?.includes(id) || a.spots.some((s) => s.to === id))?.to ?? 'home';
