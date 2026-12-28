import { MENU, type Dish } from '../view/food';

/** The snack window: what one can choose, by picture. Free things stay free, and with an empty purse a treat is on the house. */
const pick = (id: string): Dish => [...MENU.burger, ...MENU.sweet].find((d) => d.id === id)!;
export const SNACKS: readonly Dish[] = ['burger', 'fries', 'shake', 'sundae', 'cookie', 'berries'].map(pick);
export const snackPrice = (d: Pick<Dish, 'price'>, coins: number): number => (coins >= d.price ? d.price : 0);
/** What a friend takes: something else than she did, so there is more to look at. */
export const friendSnack = (hers: number, k: number, n = SNACKS.length): number => (hers + 1 + (k * 2) % (n - 1)) % n;
/** Drinks are sipped, the rest is bitten. */
export const sips = (id: string): boolean => ['shake', 'sundae', 'lemonade', 'glace'].includes(id);
export const FOAMS = ['#ff9cc4', '#8fe3d0', '#c3aaff'] as const;
/** All three colors of foam in one wash. */
export const rainbow = (used: ReadonlySet<number>): boolean => FOAMS.every((_, i) => used.has(i));
