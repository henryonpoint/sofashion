import type { Part } from '../../../game/types';
import { C, S, T } from '../../rides/kit';

/** The soft toys of the claw machine: six round animals, about 30 cm tall, standing on the ground. */
export const TOYS = ['cat', 'panda', 'bunny', 'frog', 'tiger', 'penguin'] as const;
interface Fur { a: string; b: string; ear: string; belly: string }
const FUR: Fur[] = [{ a: '#ffb870', b: '#fff1dc', ear: '#ffb870', belly: '#fff1dc' }, { a: '#fffaf4', b: '#4a3f5a', ear: '#4a3f5a', belly: '#fffaf4' }, { a: '#ffc4da', b: '#fff0f5', ear: '#ffc4da', belly: '#fff0f5' }, { a: '#8fd68a', b: '#eafbd9', ear: '#8fd68a', belly: '#eafbd9' }, { a: '#ffa04e', b: '#fff4e2', ear: '#ffa04e', belly: '#fff4e2' }, { a: '#6f8fe0', b: '#fffaf4', ear: '#6f8fe0', belly: '#fffaf4' }];
export function toy(i: number): Part[] {
  const f = FUR[i]!; const ink = '#3b2350'; const l: Part[] = [S(0.1, 0.085, 0.09, 0, 0.0, 0, f.a, 11), S(0.068, 0.062, 0.03, 0, 0.018, 0.068, f.belly, 9), S(0.128, 0.108, 0.112, 0, 0.12, 0.005, f.a, 13)];
  for (const s of [-1, 1]) {
    l.push(S(0.036, 0.03, 0.045, s * 0.062, -0.004, 0.07, i === 1 ? f.b : i === 5 ? '#ffb347' : f.a, 7), S(0.03, 0.048, 0.03, s * 0.098, 0.05, 0.03, i === 1 ? f.b : f.a, 7, { e: [0, 0, s * 28] }), S(0.012, 0.015, 0.008, s * 0.048, i === 3 ? 0.312 : 0.215, i === 3 ? 0.075 : 0.112, ink, 7), S(0.018, 0.011, 0.007, s * 0.08, 0.186, 0.097, '#ff9ab4', 6));
    if (i === 0 || i === 4) l.push({ s: i ? 'ball' : 'cone', d: i ? [0.034, 0.034, 0.02] : [0.04, 0.06], p: [s * 0.078, i ? 0.292 : 0.302, 0], e: [0, 0, -s * 18], c: f.ear, n: 7 }); else if (i === 1) l.push(S(0.036, 0.036, 0.022, s * 0.09, 0.295, 0, f.b, 7), S(0.027, 0.031, 0.008, s * 0.05, 0.198, 0.105, f.b, 8, { e: [0, 0, s * 20] }), S(0.007, 0.009, 0.006, s * 0.047, 0.222, 0.116, '#fff', 5));
    else if (i === 2) l.push(S(0.028, 0.078, 0.018, s * 0.05, 0.3, 0, f.a, 7, { e: [0, 0, -s * 9] }), S(0.014, 0.055, 0.008, s * 0.05, 0.318, 0.015, '#ff9fc0', 6, { e: [0, 0, -s * 9] })); else if (i === 3) l.push(S(0.04, 0.04, 0.036, s * 0.05, 0.29, 0.04, f.a, 8), S(0.024, 0.026, 0.01, s * 0.049, 0.304, 0.066, '#fff', 7));
    if (i === 4) l.push(T(0.008, [[s * 0.1, 0.25, 0.066], [s * 0.066, 0.246, 0.095]], '#7c4c38', 2), T(0.008, [[s * 0.112, 0.222, 0.06], [s * 0.084, 0.22, 0.086]], '#7c4c38', 2));
  }
  if (i === 5) l.push(S(0.092, 0.075, 0.03, 0, 0.142, 0.088, f.b, 10), { s: 'cone', d: [0.02, 0.034], p: [0, 0.2, 0.11], e: [90, 0, 0], c: '#ffb347', n: 6 }); else if (i === 3) l.push(T(0.005, [[-0.05, 0.19, 0.108], [0, 0.172, 0.118], [0.05, 0.19, 0.108]], ink, 4)); else l.push(S(0.034, 0.024, 0.014, 0, 0.174, 0.108, f.b === '#4a3f5a' ? '#fff' : f.b, 7), S(0.01, 0.007, 0.006, 0, 0.198, 0.119, '#c9506a', 5));
  if (i === 4) l.push(T(0.008, [[0, 0.335, 0.03], [0, 0.31, 0.075]], '#7c4c38', 2)); l.push(C(0.075, 0.018, 0, 0.115, 0.01, ['#4fb8a0', '#ff5f8f', '#7fb8f0', '#ff8fba', '#4f9fd8', '#ff5f7a'][i]!, 12)); return l;
}
