import type { Part } from '../../game/types';
import { AMERICAS } from './dish-americas';
import { ASIA } from './dish-asia';
import { CAMPUS } from './dish-campus';
import { EAST } from './dish-east';
import { EUROPE } from './dish-europe';
import { ITALY } from './dish-italy';
import { SOUTH } from './dish-south';

const ALL: Record<string, () => Part[]> = { ...EUROPE, ...ITALY, ...AMERICAS, ...SOUTH, ...EAST, ...CAMPUS, ...ASIA };
/** A finished dish on its own plate, or null when nobody has made it. */
export const dishOf = (id: string): Part[] | null => ALL[id]?.() ?? null;
