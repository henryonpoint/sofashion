import type { Part } from '../../game/types';
export { B, C, D, F, L, O, S, T, bulb } from '../rides/kit';
/** A pointed cone. */
export const K0 = (r: number, h: number, x: number, y: number, z: number, c: string, n = 8, m?: Partial<Part>): Part => ({ s: 'cone', d: [r, h], p: [x, y, z], c, n, ...m });
