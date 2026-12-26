import data from '../data/showhome.json';
import type { PlaceDef, PropDef } from './types';

/** One thing in a show room: item, x, height, z from the back wall, turn, and its color in each of the three looks. */
export type Piece = [item: string, x: number, y: number, z: number, ry: number, ...cols: number[]];
export interface RoomSet { id: string; x: number; wall: [string, string[][]]; floor: [string, string[][]]; l: Piece[]; lamp: number[] }
export const ROOM_SETS = data as unknown as RoomSet[];
export const LOOKS_EACH = 3; export const BACK = -3.6;
export const colorOf = (p: Piece, look: number): number => (p[5 + look] as number | undefined) ?? 0;
/** What it costs to have it sent home. Small things cost little, beds and sofas the most. */
export function priceOf(cat: string, place?: string): number { return cat === 'small' || cat === 'kitchen' || place === 'small' ? 5 : cat === 'light' || cat === 'wall' || cat === 'green' ? 10 : cat === 'fun' || cat === 'rest' ? 20 : 15; }
/** The room in one of its looks, ready to build. Everything is kept on one side of x = 0, so it ends up in as few meshes as possible. */
export const SHIFT = 5;
export function propsOf(s: RoomSet, look: number): PropDef[] { return s.l.map((p) => ({ use: p[0], at: p[2] ? [p[1] + SHIFT, p[2], p[3]] : [p[1] + SHIFT, p[3]], ry: p[4], col: colorOf(p, look), block: false }) as PropDef); }
export const defOf = (s: RoomSet, look: number): PlaceDef => ({ id: `set-${s.id}`, name: '', icon: '', kind: 'room', area: [0, 0, 1, 1], arrive: {}, props: propsOf(s, look), taps: [] }) as unknown as PlaceDef;
/** A guest wishes for a room and one of its looks; never the one it has now. */
export function newWish(now: readonly number[], last: number, rnd: () => number = Math.random): { set: number; look: number } { const l = now.map((_, i) => i).filter((i) => i !== last); const set = l[Math.floor(rnd() * l.length)]!; return { set, look: (now[set]! + 1 + Math.floor(rnd() * (LOOKS_EACH - 1))) % LOOKS_EACH }; }
