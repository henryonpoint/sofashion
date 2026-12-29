import type { Part } from '../../../game/types';
import { awning, face, pane, win } from '../kit';
import { mold, type Mold } from '../mesh';

const SIGN: Part[] = [{ s: 'cyl', d: [1.7, 0.16], c: '#fffaf4', e: [90, 0, 0], n: 28 }, { s: 'torus', d: [1.68, 0.1], p: [0, 0, 0.16], c: '#d9b26a', n: 28 }, { s: 'flat', shape: 'heart', d: [2.1, 1.95, 0.2], p: [0, -0.1, 0.24], c: '#e58f8d', n: 6 }, { s: 'flat', shape: 'leaf', d: [0.42, 0.85, 0.1], p: [-0.2, 0.42, 0.42], e: [0, 0, -38], c: '#5f8c70', n: 6 }];
/** The hospital downtown, as its front looks when she walks by: pale walls, a glass hall, slats of wood, a heart with a leaf, and the ambulance beside it. It looks to +z. */
export const hospital = (): Mold => mold((m) => {
  const w = 20; const d = 10; const [wall, trim, wood, gold, sage] = ['#f6eadc', '#fffaf4', '#c99a6c', '#d9b26a', '#a9c4a7']; const f = face(0, d / 2); const g = face(0, d / 2 + 0.9);
  m.box(w, 10.4, d, 0, 0, 0, wall, { top: '#cfe0c8' }); for (const y of [3.7, 6.9, 10.1]) m.box(w + 0.6, 0.3, d + 0.6, 0, y, 0, trim, { under: true }); m.box(7.4, 11.4, 1.8, 0, 0, d / 2, trim, { top: sage });
  pane(m, g, -3.3, 3.3, 0, 7.2, 0.04, '#ffe9bd', 'pane'); for (let i = 0; i < 7; i++) pane(m, g, -3.3 + i * 1.1 - 0.06, -3.3 + i * 1.1 + 0.06, 0, 7.2, 0.08, trim); pane(m, g, -3.3, 3.3, 3.2, 3.4, 0.1, gold); for (let i = 0; i < 15; i++) pane(m, g, -3.2 + i * 0.44, -3 + i * 0.44, 7.6, 10.9, 0.06, wood);
  pane(m, g, -1.4, 1.4, 0, 3, 0.12, gold); pane(m, g, -1.25, -0.05, 0, 2.85, 0.15, '#fff4d8', 'pane'); pane(m, g, 0.05, 1.25, 0, 2.85, 0.15, '#fff4d8', 'pane'); m.box(5.6, 0.3, 1.8, 0, 3.4, d / 2 + 1.7, trim, { under: true }); m.parts(SIGN, 0, 5.6, d / 2 + 1.05); for (const t of [-1, 1]) m.parts(SIGN, t * (w / 2 + 0.35), 7, 0.4, t * 90, 0.95);
  for (const s of [-1, 1]) { const x = s * 6.8; pane(m, f, x - 2.2, x + 2.2, 0.6, 3.1, 0.05, wood); pane(m, f, x - 2.05, x + 2.05, 0.75, 2.95, 0.08, '#ffe6b0', 'pane'); awning(m, f, x, 3.6, 4.8, s < 0 ? sage : '#f4cfc5', trim, 1.1, 0.6); for (const y of [4.6, 7.6]) win(m, f, x, y, 3.6, 1.8, wood, { bars: true, box: '#e58f8d' }); }
  for (const [q, L] of [[face(90, w / 2), d], [face(-90, w / 2), d], [face(180, d / 2), w]] as const) for (let i = 0; i < Math.round(L / 3.2); i++) for (const y of L === d ? [1.2] : [1.2, 4.6, 7.6]) win(m, q, (i - (Math.round(L / 3.2) - 1) / 2) * 3.1, y, 1.7, 1.7, trim, { bars: true });
  for (let i = 0; i < 9; i++) if (Math.abs(i - 4) > 1) m.ball(1, 0.9, 0.9, (i - 4) * 2.2, 10.7, 1.5, ['#6fae72', '#5f9a63', '#8fc78a'][i % 3]!, 7, { kind: 'sway' }); for (const x of [-4.6, 4.6]) { m.cyl(0.5, 0.42, 0.8, x, 0, d / 2 + 1, sage, 10); m.ball(0.75, 0.75, 0.75, x, 1.4, d / 2 + 1, '#5f9a63', 8, { kind: 'sway' }); }
});
/** Round and pale, with a sage stripe. No siren: it has all the time in the world. It looks to +x. */
export const ambulance = (): Mold => mold((m) => {
  m.parts([{ s: 'box', d: [4.6, 1.3, 2], p: [0, 0.45, 0], c: '#fbf4ea', r: 0.3 }, { s: 'box', d: [3.3, 0.95, 1.86], p: [-0.6, 1.6, 0], c: '#fbf4ea', r: 0.25 }, { s: 'box', d: [4.64, 0.24, 2.04], p: [0, 0.98, 0], c: '#a9c4a7', r: 0.06 }, { s: 'box', d: [0.08, 0.7, 1.5], p: [1.16, 1.62, 0], e: [0, 0, 24], c: '#bfe6ff', r: 0.02 }, { s: 'box', d: [0.8, 0.55, 1.9], p: [0.4, 1.7, 0], c: '#bfe6ff', r: 0.05 }, { s: 'ball', d: [0.2, 0.16, 0.2], p: [-0.3, 2.55, 0.4], c: '#ff9d94', n: 9 }, { s: 'ball', d: [0.2, 0.16, 0.2], p: [-0.3, 2.55, -0.4], c: '#ffe08a', n: 9 }, { s: 'flat', shape: 'heart', d: [0.75, 0.7, 0.06], p: [-1.1, 1.55, 0.97], c: '#e58f8d', n: 5 }, ...[-1.45, 1.4].flatMap((x): Part[] => [-0.9, 0.9].map((z): Part => ({ s: 'cyl', d: [0.46, 0.26], p: [x, 0.46, z - 0.13], e: [90, 0, 0], c: '#4a4550', n: 14 })))]);
});
