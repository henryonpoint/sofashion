import { garment, type Outfit } from '../../../game/outfit';
import { wears } from '../../../game/salon';

/** The cotton robe lent at the hot springs (tools/as_robe.py): cloth, collar, sash, line in the sash. It is known only while this place is loaded, and it is in no shop. */
garment.set('ag-robe', { id: 'ag-robe', name: 'Bath robe', slot: 'coat', styles: ['cozy'], price: 0, cols: [['#f4f1e8', '#3f5f8f', '#35507c', '#dfe7f2'], ['#3b5a86', '#f4f1e8', '#b8463f', '#f3d9b0'], ['#f6e3e0', '#a8506a', '#8f3f5c', '#f4cfd8'], ['#dfe8d8', '#4f7358', '#3f6349', '#e9efdc']] });
export const swim = (guy: boolean, k = 3): Outfit => (guy ? wears('plain-tee:0 sweat-shorts:0') : wears(`swimsuit:${k}`));
/** The robe over a swimsuit, with sandals. */
export const robe = (guy: boolean, k = 0): Outfit => ({ ...swim(guy), ...wears(`ag-robe:${k} flip-flops:3`) });
