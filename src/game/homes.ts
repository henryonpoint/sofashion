import type { SaveFile } from './save';

/** Every home she can have, in the order of the pictures. Bought once with `home:<id>`, and kept for good. */
export interface HomeDef { id: string; name: string; price: number; icon: string; /** Its door in the street, on the beach in the countryside or in the neighborhood. */ door: string }
export const HOMES: readonly HomeDef[] = [
  { id: 'home', name: 'Apartment', price: 0, icon: 'h-home', door: 'street.home' },
  { id: 'loft', name: 'Loft', price: 150, icon: 'h-loft', door: 'street.home' },
  { id: 'cottage', name: 'Cottage', price: 250, icon: 'h-cottage', door: 'country.house' },
  { id: 'penthouse', name: 'Penthouse', price: 400, icon: 'h-penthouse', door: 'street.home' },
  { id: 'beachhouse', name: 'Beach house', price: 400, icon: 'h-beach', door: 'beach.house' },
  { id: 'bungalow', name: 'Bungalow', price: 600, icon: 'h-bungalow', door: 'neighborhood.bungalow' },
];
export const homeKey = (id: string): string => `home:${id}`;
export const isMine = (h: HomeDef, s: Pick<SaveFile, 'free' | 'owned'>): boolean => h.price === 0 || s.free || s.owned.includes(homeKey(h.id));
/** Homes she can walk into now. The first apartment is always one of them. */
export const myHomes = (s: Pick<SaveFile, 'free' | 'owned'>): HomeDef[] => HOMES.filter((h) => isMine(h, s));
