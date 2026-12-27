import type { TimeOfDay } from '../game/types';
import { mixHex } from './patterns';

/** What the far views share: light of the hour, windows with lamps on, and leaves. */
export type X = CanvasRenderingContext2D; export type View = (x: X, W: number, H: number, y0: number, U: number, t: TimeOfDay) => void;
export const rnd = (i: number, k = 1): number => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
/** Colors in the light of the hour, paler the further away they are. */
export const toner = (t: TimeOfDay) => { const dim = { day: 0, sunset: 0.3, night: 0.68 }[t]; const tint = { day: '#ffffff', sunset: '#b0647a', night: '#1c2350' }[t]; const air = { day: '#dbe8f0', sunset: '#f3b096', night: '#363a7c' }[t]; return (c: string, k = 0): string => mixHex(mixHex(c, tint, dim), air, k); };
export const LIT = '#ffd98c';
export const glass = (t: TimeOfDay, on: boolean, tone: (c: string, k?: number) => string, k: number): string => (on && t !== 'day' ? LIT : tone(t === 'day' ? '#8fa9b8' : '#59688a', k));
export const bush = (x: X, u: number, v: number, r: number, c: string[], seed: number): void => { for (let q = 0; q < c.length; q++) { x.fillStyle = c[q]!; const n = [15, 12, 8][q] ?? 8; for (let i = 0; i < n; i++) { const a = rnd(i + q * 31, seed) * 6.28; const d = Math.sqrt(rnd(i + q * 17, seed + 1)) * r * (0.8 - q * 0.12); x.beginPath(); x.ellipse(u + Math.cos(a) * d * 1.05 - q * r * 0.08, v + Math.sin(a) * d * 0.8 - q * r * 0.13, r * [0.4, 0.28, 0.15][q]!, r * [0.33, 0.23, 0.1][q]!, 0, 0, 7); x.fill(); } } };

