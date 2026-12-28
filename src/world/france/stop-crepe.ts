import type { StopDef } from '../../game/roads';
import type { Part } from '../../game/types';
import type { Dish } from '../../view/food';
import type { Company } from '../drive/along';
import type { Driving } from '../drive/index';
import { props } from '../drive/kit';
import { Site } from '../drive/stops/kit';
import { serve } from '../drive/stops/snack';
import { S } from '../rides/kit';
import { croissant } from './goods';

const BLUE = '#4a6fc4'; const CREAM = '#fff6ea'; const GOLD = '#e8b94a'; const ROSE = '#ff9fb8';
/** A folded crêpe in a paper cone, with strawberries and cream. */
const CREPE: Part[] = [{ s: 'cone', d: [0.046, 0.12], p: [0, 0.06, 0], e: [180, 0, 0], c: '#fff6ea', n: 14 }, { s: 'cone', d: [0.05, 0.1], p: [0, 0.082, 0], e: [180, 0, 0], c: '#f0bf6c', n: 14 }, { s: 'torus', d: [0.036, 0.011], p: [0, 0.128, 0], e: [90, 0, 0], c: '#d9964a', n: 14 }, S(0.032, 0.022, 0.032, 0, 0.134, 0, '#fffaf0', 10), S(0.014, 0.017, 0.014, 0.014, 0.156, 0.008, '#ff4f6a', 8), S(0.014, 0.017, 0.014, -0.014, 0.153, 0.01, '#ff4f6a', 8), S(0.012, 0.014, 0.012, 0, 0.156, -0.014, '#ff6f86', 8)];
const LEMON: Part[] = [{ s: 'cyl', d: [0.028, 0.1, 0.036], p: [0, 0.05, 0], c: '#ffe98a', n: 14 }, { s: 'cyl', d: [0.0365, 0.012], p: [0, 0.1, 0], c: '#fffdf2', n: 14 }, { s: 'cyl', d: [0.005, 0.12], p: [0.014, 0.12, 0], e: [0, 0, -10], c: '#ff8fa8', n: 6 }, { s: 'cyl', d: [0.022, 0.006], p: [-0.03, 0.104, 0], e: [90, 0, 0], c: '#ffd23f', n: 12 }];
const GLACE: Part[] = [{ s: 'cone', d: [0.03, 0.09], p: [0, 0.045, 0], e: [180, 0, 0], c: '#e0a25a', n: 12 }, S(0.033, 0.03, 0.033, 0, 0.108, 0, '#ffb7c8', 12), S(0.028, 0.027, 0.028, 0, 0.148, 0, '#bfe6c0', 12)];
const MACARON: Part[] = ['#ffb3c9', '#bfe3c4', '#d3bdf5'].flatMap((c, i): Part[] => { const y = 0.012 + i * 0.036; return [S(0.034, 0.014, 0.034, 0, y, 0, c, 12), { s: 'cyl', d: [0.03, 0.01], p: [0, y + 0.01, 0], c: '#fff6ea', n: 12 }, S(0.034, 0.014, 0.034, 0, y + 0.018, 0, c, 12)]; });
export const TREATS: Dish[] = [{ id: 'crepe', name: 'Crêpe', price: 12, pic: 'fi-crepe', parts: CREPE }, { id: 'croissant', name: 'Croissant', price: 8, pic: 'fi-croissant', parts: croissant(0.02) }, { id: 'macarons', name: 'Macarons', price: 10, pic: 'f-macaron', parts: MACARON }, { id: 'glace', name: 'Ice cream', price: 9, pic: 'fe-glace', parts: GLACE }, { id: 'lemonade', name: 'Lemonade', price: 0, pic: 'fe-lemonade', parts: LEMON }];
/** The crêpe window on the quay: a blue kiosk between the lane and the river road, with bunting and a big crêpe on its roof. */
export function crepeStop(d: Driving, c: Company): void {
  const stop: StopDef | undefined = d.map.stops.find((s) => s.act === 'crepe'); if (!stop) return; const site = new Site(d, c, stop, [118, 33]);
  site.still((m) => {
    m.fade = 0; m.box(21, 0.05, 3.6, 0.5, 0, 0, '#c9b8a4', { kind: 'road' }).box(3.8, 0.045, 11, 10.4, 0, 6.6, '#c9b8a4', { kind: 'road' }).box(3.8, 0.045, 11, -9.6, 0, 6.6, '#c9b8a4', { kind: 'road' }); for (const z of [-1.95, 1.75]) m.box(15.6, 0.12, 0.16, 0.4, 0, z, CREAM);
    const f = 1.95; const wall = (x: number, ww: number, y: number, h: number): void => { m.box(ww, h, 0.16, x, y, f, BLUE); }; m.box(7.4, 0.14, 4, 0, 0, 3.8, '#e9dcc4'); wall(-2.35, 2.3, 0.12, 3); wall(2.35, 2.3, 0.12, 3); wall(0, 2.4, 0.12, 0.88); wall(0, 2.4, 2.35, 0.77); m.box(7, 3, 0.16, 0, 0.12, 5.6, BLUE).box(0.16, 3, 3.6, -3.42, 0.12, 3.8, BLUE).box(0.16, 3, 3.6, 3.42, 0.12, 3.8, BLUE);
    // Panels with golden edges, as on an old shop front.
    for (const x of [-2.9, -1.85, 1.85, 2.9]) m.box(0.86, 0.72, 0.03, x, 0.26, f - 0.09, GOLD).box(0.74, 0.6, 0.02, x, 0.32, f - 0.11, '#5f86d8'); m.box(2.6, 0.1, 0.6, 0, 1, f - 0.16, CREAM).box(2.4, 0.06, 0.14, 0, 2.32, f - 0.08, GOLD); for (const x of [-1.25, 1.25]) m.box(0.1, 1.4, 0.2, x, 1, f, GOLD);
    m.box(6.7, 2.8, 0.05, 0, 0.2, 5.46, '#ffeacb', { kind: 'glow' }).box(3, 0.1, 0.4, 0, 1.75, 5.2, '#a9744a').box(3, 0.9, 0.7, 0, 0.12, 4.9, '#e9dcc4').cyl(0.36, 0.36, 0.09, -0.8, 1.02, 4.9, '#4a4458', 16).cyl(0.31, 0.31, 0.02, -0.8, 1.11, 4.9, '#f4cc7e', 16); for (let i = 0; i < 6; i++) m.cyl(0.09, 0.09, 0.24, -1.2 + i * 0.48, 1.85, 5.2, ['#ff5f7e', '#f0b04a', '#7a4a34', '#ffe07a'][i % 4]!, 8).cyl(0.1, 0.1, 0.05, -1.2 + i * 0.48, 2.09, 5.2, CREAM, 8);
    m.box(7.8, 0.2, 4.6, 0, 3.12, 3.8, GOLD, { under: true }).hip(7.6, 4.4, 1.05, 0, 3.32, 3.8, '#6f86a8'); for (let i = 0; i < 10; i++) m.box(0.74, 0.05, 1.1, -3.33 + i * 0.74, 2.84, f - 0.6, i % 2 ? CREAM : BLUE).box(0.74, 0.2, 0.05, -3.33 + i * 0.74, 2.66, f - 1.16, i % 2 ? CREAM : ROSE);
    for (let i = 0; i < 12; i++) m.ball(0.065, 0.065, 0.065, -3.6 + i * 0.655, 3.4, 1.48, '#ffe2a0', 6, { kind: 'neon' }); m.parts(CREPE, 0, 3.7, 2.4, 0, 13);
    TREATS.forEach((s, i) => { const x = i < 2 ? -2.9 + i * 0.98 : 1.62 + (i - 2) * 0.72; m.box(i < 2 ? 0.86 : 0.68, 0.95, 0.05, x, 1.4, f - 0.1, GOLD).box(i < 2 ? 0.76 : 0.58, 0.85, 0.02, x, 1.45, f - 0.135, '#fffaf0', { kind: 'pane' }).parts(s.parts, x, 1.58, f - 0.2, 180, 3.8); });
    m.stamp(props.planter(CREAM, ['#b79bff', '#fff6ec', '#ff9fc0']), -2.35, 0.1, 1.45).stamp(props.planter(CREAM, ['#b79bff', '#fff6ec', '#ff9fc0']), 2.35, 0.1, 1.45); for (const [x, z] of [[5.6, 4], [-5.2, 4.2]] as const) { m.stamp(props.parasol(x < 0 ? '#ff9fb8' : BLUE), x, 0, z).cyl(0.55, 0.55, 0.06, x, 0.72, z, CREAM, 12); for (const s of [-1, 1]) m.cyl(0.22, 0.22, 0.45, x + s * 0.8, 0, z + 0.3, '#5f9f7a', 9); }
  });
  serve(site, { dishes: TREATS, look: { skin: 2, hair: 20, hairCol: 5, eyeCol: 2 }, outfit: { top: { id: 'mariniere', col: 0 }, bottom: { id: 'pleated-skirt', col: 1 }, shoes: { id: 'ballet-flats', col: 0 } }, way: [[10.4, 10.5], [10.2, 4.5], [8.6, 0.8]], out: [[-8.4, 0.9], [-9.7, 4.6], [-9.8, 9], [-11.4, 12.4], [-15, 13.6]] });
}
