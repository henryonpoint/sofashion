import list from '../data/ingredients.json';
import book from '../data/recipes.json';
import { CROPS } from './farm';

/** Food for the kitchen: what there is, what she has at home, and the shopping rules. Nothing spoils and nothing can go wrong. */
export type Aisle = 'produce' | 'bakery' | 'dairy' | 'meat' | 'pantry' | 'world' | 'spice' | 'staple';
/** `pack`: how many dishes one packet is enough for. Staples are always there and cost nothing. */
export interface Ingredient { id: string; name: string; aisle: Aisle; price: number; pack: number }
/** One thing to do by hand. `of`: what with, `color`: how it looks afterwards. `tools/recipes.py` lists every verb. */
export interface Step { do: string; of?: string[]; cut?: string; pan?: string; color?: string; shape?: string; wrap?: string; on?: string; n?: number; heat?: number }
export interface Recipe { id: string; name: string; from: string; region: string; level: number; needs: string[]; steps: Step[]; /** Not in her own cookbook until she has read it in a borrowed one. */ book?: boolean }
/** How many portions of each thing are at home. */
export type Pantry = Record<string, number>;
export const INGREDIENTS = list as Ingredient[]; const every = book as Recipe[]; export const RECIPES = every.filter((r) => !r.book); /** From the library: `recipe:<id>` in what she has done. */ export const FOUND = every.filter((r) => r.book);
const byId = new Map(INGREDIENTS.map((i) => [i.id, i])); export const ingredient = (id: string): Ingredient | undefined => byId.get(id);
export const recipe = (id: string): Recipe | undefined => every.find((r) => r.id === id);
export const MOST = 99;
/** A full first basket, enough for pancakes, spaghetti and fried rice. */
export const FIRST: Pantry = { flour: 4, milk: 3, egg: 6, blueberry: 2, butter: 4, honey: 4, pasta: 2, tomato: 2, garlic: 4, basil: 3, parmesan: 3, rice: 3, carrot: 2, scallion: 3, 'soy-sauce': 5 };
export const isStaple = (id: string): boolean => byId.get(id)?.aisle === 'staple';
export const amount = (p: Pantry, id: string): number => (isStaple(id) ? MOST : p[id] ?? 0);
/** What is still needed, each thing once. */
export const missing = (p: Pantry, needs: readonly string[]): string[] => [...new Set(needs)].filter((id) => amount(p, id) < 1);
export const canCook = (p: Pantry, r: Recipe): boolean => !missing(p, r.needs).length;
/** Packets bought are put away as portions. */
export function stockUp(p: Pantry, packets: readonly string[]): Pantry { const out = { ...p }; for (const id of packets) { const i = byId.get(id); if (i && i.aisle !== 'staple') out[id] = Math.min(MOST, (out[id] ?? 0) + i.pack); } return out; }
/** Something she picked in a garden, as food. Flowers are not food. */
export function pickCrop(p: Pantry, crop: string, n = 2): Pantry { return CROPS.some((c) => c.id === crop && !c.flower) && byId.has(crop) ? { ...p, [crop]: Math.min(MOST, (p[crop] ?? 0) + n) } : p; }
/** One portion of everything goes into the dish. */
export function useUp(p: Pantry, needs: readonly string[]): Pantry { const out = { ...p }; for (const id of new Set(needs)) { if (isStaple(id)) continue; const n = (out[id] ?? 0) - 1; if (n > 0) out[id] = n; else delete out[id]; } return out; }

/* ---------- Paying ---------- */
/** Bringing it to the door costs a fifth more. */
export const DELIVERY = 0.2;
export interface Bill { goods: number; fee: number; total: number }
/** Whole coins, the fee rounded up. In free play everything is free. */
export function bill(packets: readonly string[], delivered: boolean, free = false): Bill { const goods = free ? 0 : packets.reduce((a, id) => a + (byId.get(id)?.price ?? 0), 0); const fee = delivered ? Math.ceil(goods * DELIVERY - 1e-9) : 0; return { goods, fee, total: goods + fee }; }
/** Pay and put away, or null when there are not enough coins. */
export function shop(s: { coins: number; pantry: Pantry; free: boolean }, packets: readonly string[], delivered: boolean): { coins: number; pantry: Pantry } | null { const b = bill(packets, delivered, s.free); return b.total > s.coins ? null : { coins: s.coins - b.total, pantry: stockUp(s.pantry, packets) }; }

/* ---------- A run to the store ---------- */
/** She left the kitchen for what a dish needs: where to go back to, and what for. */
export interface Errand { home: string; recipe: string }

/* ---------- From the save ---------- */
const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
/** A world from before there was cooking starts with the first basket. */
export const fitPantry = (v: unknown): Pantry => (isObj(v) ? Object.fromEntries(Object.entries(v).filter((e): e is [string, number] => byId.has(e[0]) && !isStaple(e[0]) && typeof e[1] === 'number' && Number.isFinite(e[1]) && e[1] >= 1).map(([k, n]) => [k, Math.min(MOST, Math.floor(n))])) : { ...FIRST });
export const fitErrand = (v: unknown): Errand | null => (isObj(v) && typeof v.home === 'string' && typeof v.recipe === 'string' && recipe(v.recipe) ? { home: v.home, recipe: v.recipe } : null);
export const fitCooked = (v: unknown): Record<string, number> => (isObj(v) ? Object.fromEntries(Object.entries(v).filter((e): e is [string, number] => !!recipe(e[0]) && typeof e[1] === 'number' && Number.isFinite(e[1]) && e[1] >= 1).map(([k, n]) => [k, Math.min(9999, Math.floor(n))])) : {});
