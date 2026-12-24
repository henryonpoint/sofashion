import { ITEMS } from './build';

/** Everything with a price, cheapest first. */
export const FOR_SALE = Object.values(ITEMS).filter((d) => (d.price ?? 0) > 0 && d.cat !== 'hidden').sort((a, b) => a.price! - b.price! || a.id.localeCompare(b.id));
