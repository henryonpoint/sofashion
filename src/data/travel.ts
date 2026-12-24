/** Places on the map, in order. Shops are reached by walking in from the street. */
export const TRAVEL: { to: string; name: string; icon: string }[] = [
  { to: 'home', name: 'Apartment', icon: 'h-home' },
  { to: 'street', name: 'Downtown', icon: 'street' },
  { to: 'avenue', name: 'Avenue', icon: 's-avenue' },
  { to: 'neighborhood', name: 'Garden Lane', icon: 't-lane' },
  { to: 'lobby', name: 'Work', icon: 'k-tower' },
  { to: 'park', name: 'Park', icon: 'spring' },
  { to: 'beach', name: 'Beach', icon: 'summer' },
  { to: 'country', name: 'Countryside', icon: 't-barn' },
];
