import type { Part } from '../../game/types';
import { ball, lathe, lay, many, seeds, TAU } from './kit';
import { G, PLATE, plate } from './ware';

const FROST = ['#c9b3f2', '#ffd0dc', '#fff2c8'];
/** The two sweets that Starlight House bakes for its own table. They are not in the recipe book. */
export const CAMPUS: Record<string, () => Part[]> = {
  // Star, heart and moon, iced.
  'so-cookies': () => [...plate(0.14, '#fbf4ec', '#a98be0'), ...many(6, (i) => { const a = i / 6 * TAU + 0.3; const x = i ? Math.sin(a) * 0.076 : 0; const z = i ? Math.cos(a) * 0.076 : 0; const s = ['star', 'heart', 'moon'][i % 3]!; const y = PLATE + (i % 2) * 0.004; const w = s === 'star' ? 0.078 : 0.066; const n = s === 'moon' ? 14 : 6; return [lay(x, y, z, s, w, w, 0.009, '#dfa860', i * 22 - 40, n), lay(x, y + 0.0092, z, s, w * 0.8, w * 0.8, 0.003, FROST[i % 3]!, i * 22 - 40, n, G), ...many(4, (j) => ball(x + Math.sin(j * 1.7 + i) * 0.012, y + 0.0155, z + Math.cos(j * 1.7 + i) * 0.012, 0.0024, ['#e8b04a', '#ffffff', '#8f73c9', '#c65b7c'][j]!, 6))]; })],
  // A swirl on each, and something small on top.
  'so-cupcakes': () => [...plate(0.14, '#fbf4ec', '#e8b04a'), ...many(5, (i) => { const a = i / 5 * TAU; const x = Math.sin(a) * 0.076; const z = Math.cos(a) * 0.076; const y = PLATE; const c = FROST[i % 3]!; return [lathe(x, y, z, [[0.021, 0], [0.032, 0.03], [0, 0.03]], ['#8f73c9', '#e0a3b8', '#e8b04a'][i % 3]!, 12, { f: 'fluted' }), lathe(x, y + 0.029, z, [[0.034, 0], [0.037, 0.007], [0.029, 0.014], [0.03, 0.018], [0.02, 0.026], [0.02, 0.029], [0.008, 0.038], [0, 0.042]], c, 14), ...(i % 2 ? [ball(x, y + 0.075, z, 0.0095, '#c9334a', 9, G)] : [lay(x, y + 0.068, z + 0.004, i ? 'heart' : 'star', 0.026, 0.026, 0.006, i ? '#c65b7c' : '#e8b04a', 0, 4, { e: [-20, 0, 0] })]), seeds(9, x, z, 0.026, 0.0016, '#ffffff', (r) => y + 0.052 - r * 0.35, i)]; })],
};
