import data from '../data/cafe.json';
import type { Part } from './types';

/** The coffee shop's menu and the rules of a café shift. No timers, no losing. */
export type SizeId = 's' | 'm' | 'l';
export interface Drink { id: string; name: string; col: string; foam: string; hot?: boolean; price: number }
export interface Topping { id: string; name: string; from: number; art?: boolean; odd?: boolean }
export interface Treat { id: string; name: string; price: number; from: number; cols: string[][] }
export const SIZES = data.sizes as { id: SizeId; name: string; r: number; h: number }[];
export const DRINKS = data.drinks as Drink[];
export const TOPPINGS = data.toppings as Topping[];
export const TREATS = data.treats as Treat[];
const find = <T extends { id: string }>(l: T[], id: string): T => l.find((x) => x.id === id) ?? l[0]!;
export const sizeOf = (id: string): (typeof SIZES)[number] => find(SIZES, id);
export const drinkOf = (id: string): Drink => find(DRINKS, id);
export const treatOf = (id: string): Treat => find(TREATS, id);

/** What someone wants, or what was made. An empty word means not chosen; treat "none" means no treat wanted. */
export interface Order { size: SizeId | ''; drink: string; top: string; treat: string; col: number }
export const EMPTY: Order = { size: '', drink: '', top: '', treat: '', col: 0 };
export const STEPS = ['size', 'drink', 'top', 'treat'] as const;
export type Step = (typeof STEPS)[number];
export const CUSTOMERS = 5;
/** Each customer's tip, and the thank-you at the end of a shift. */
export const TIP = 3; export const BONUS = 5;

/** What the bar has on a given visit (0 is the first). New things turn up each time she comes back. */
export const openDrinks = (visit: number): Drink[] => DRINKS.slice(0, visit < 1 ? 5 : visit < 2 ? 6 : 8);
export const openToppings = (visit: number): Topping[] => TOPPINGS.filter((t) => t.from <= visit);
export const openTreats = (visit: number): Treat[] => TREATS.filter((t) => t.from <= visit);
/** Picture names of what is new this time, to show off at the start. */
export function whatsNew(visit: number): { drinks: Drink[]; toppings: Topping[]; treats: Treat[] } {
  if (visit < 1) return { drinks: [], toppings: [], treats: [] };
  const had = openDrinks(visit - 1); return { drinks: openDrinks(visit).filter((d) => !had.includes(d)), toppings: TOPPINGS.filter((t) => t.from === visit), treats: TREATS.filter((t) => t.from === visit) };
}

export type Rand = () => number;
/** Five orders, none the same as the one before. Odd wishes only come from regulars, once she has been a few times. */
export function makeOrders(visit: number, rand: Rand = Math.random): Order[] {
  const any = <T,>(l: T[]): T => l[Math.floor(rand() * l.length)]!; const out: Order[] = [];
  const drinks = openDrinks(visit); const tops = openToppings(visit); const treats = openTreats(visit); const odd = tops.filter((t) => t.odd);
  const oddAt = odd.length ? 1 + Math.floor(rand() * (CUSTOMERS - 1)) : -1;
  for (let i = 0; i < CUSTOMERS; i++) {
    let o: Order; let tries = 0;
    do {
      const d = any(drinks); const top = i === oddAt ? any(odd) : any(tops.filter((t) => !t.odd && (!t.art || d.hot)));
      const treat = i === 0 && visit === 0 ? 'none' : rand() < 0.25 ? 'none' : any(treats).id;
      o = { size: any(SIZES).id, drink: d.id, top: top.id, treat, col: 0 };
    } while (tries++ < 20 && out.some((p) => p.drink === o.drink && (p.top === o.top || p === out[out.length - 1])));
    out.push(o);
  }
  // The newest thing always turns up at least once.
  const fresh = whatsNew(visit); const t = fresh.toppings.filter((x) => !x.odd); if (t.length && !out.some((o) => t.some((x) => x.id === o.top))) { const x = any(t); const at = oddAt === 0 ? 1 : 0; out[at] = { ...out[at]!, top: x.id, drink: x.art ? (drinks.find((d) => d.hot)!).id : out[at]!.drink }; }
  return out;
}
export interface Match { size: boolean; drink: boolean; top: boolean; treat: boolean; right: number }
export function matchOrder(want: Order, made: Order): Match {
  const none = (v: string): string => v || 'none'; const m = { size: want.size === made.size, drink: want.drink === made.drink, top: none(want.top) === none(made.top), treat: none(want.treat) === none(made.treat) };
  return { ...m, right: +m.size + +m.drink + +m.top + +m.treat };
}
/** Everyone leaves happy: just right, almost, or very silly. */
export const mood = (m: Match): 'love' | 'giggle' | 'silly' => (m.right === 4 ? 'love' : m.right >= 2 ? 'giggle' : 'silly');
/** A drink can be served as soon as there is something in the cup. */
export const canServe = (o: Order): boolean => !!o.size && !!o.drink;
export const nextStep = (o: Order): Step | null => STEPS.find((s) => !o[s]) ?? null;
export const priceOf = (o: Order): number => Math.min(3, (o.drink ? drinkOf(o.drink).price : 0) + (o.treat && o.treat !== 'none' ? treatOf(o.treat).price : 0));

/** The cup, as shapes. Groups: "glass" the see-through part, "fill" the drink, "top" what goes on it. The bottom is at y = 0. */
export function cupParts(o: Order): Part[] {
  const { r, h } = sizeOf(o.size); const out: Part[] = [
    { s: 'cyl', d: [r * 1.02, 0.018], c: 'white' }, { s: 'cyl', d: [r, h - 0.01, r * 1.12], r: 0.012, p: [0, 0.012, 0], c: '#e6f6ff', g: 'glass' }, { s: 'torus', d: [r * 1.11, 0.007], p: [0, h, 0], e: [90, 0, 0], c: 'white' },
    { s: 'torus', d: [h * 0.27, 0.012, 200], p: [r * 1.06, h * 0.52, 0], e: [0, 0, -100], c: 'white' },
  ];
  if (!o.drink) return out;
  const d = drinkOf(o.drink); const y = h * 0.86;
  out.push({ s: 'cyl', d: [r * 0.93, y * 0.88, r * 1.02], r: 0.01, p: [0, 0.018, 0], c: d.col, g: 'fill' }, { s: 'cyl', d: [r * 1.02, y * 0.12, r * 1.03], r: 0.004, p: [0, 0.018 + y * 0.87, 0], c: d.foam, g: 'fill' });
  if (!d.hot) out.push({ s: 'cap', d: [0.011, h * 1.25], p: [-r * 0.45, 0.04, -r * 0.3], e: [0, 0, 10], c: 'hot', g: 'fill' }, { s: 'box', d: [0.05, 0.05, 0.05], r: 0.012, p: [r * 0.35, h * 0.8, r * 0.3], e: [20, 30, 15], c: '#f2fbff', g: 'fill' });
  const top = 0.018 + y; const P = (...p: Part[]): void => { for (const x of p) out.push({ ...x, g: 'top' }); };
  const cream = (n: number): void => { for (let i = 0; i < n; i++) { const k = 1 - i / (n + 0.6); P({ s: 'ball', d: [r * 1.05 * k, 0.03, r * 1.05 * k], p: [Math.sin(i * 2.1) * 0.006, top + i * 0.042 - 0.008, 0], c: i % 2 ? '#fff4f8' : 'white' }); } P({ s: 'cone', d: [r * 0.22, 0.05], p: [0, top + n * 0.042, 0], c: 'white' }); };
  switch (o.top) {
    case 'cream': cream(3); break;
    case 'tower': cream(9); P({ s: 'ball', d: [0.024], p: [0, top + 9 * 0.042 + 0.03, 0], c: 'red' }); break;
    case 'cherry': cream(2); P({ s: 'ball', d: [0.03], p: [0, top + 0.09, 0], c: 'red' }, { s: 'tube', d: [0.004], pts: [[0, top + 0.145, 0], [0.012, top + 0.18, 0], [0.034, top + 0.2, 0]], c: 'leafd' }); break;
    case 'sprinkle': cream(3); ['hot', 'yellow', 'sky', 'mint', 'violet', 'orange'].forEach((c, i) => P({ s: 'cap', d: [0.006, 0.03], p: [r * 0.62, top + 0.028, 0.0], e: [70, i * 50, i * 40], c, ring: 1 }, { s: 'ball', d: [0.009], p: [Math.cos(i * 1.05) * r * 0.8, top + 0.03, Math.sin(i * 1.05) * r * 0.8], c }, { s: 'ball', d: [0.009], p: [Math.cos(i * 1.05 + 0.5) * r * 0.55, top + 0.072, Math.sin(i * 1.05 + 0.5) * r * 0.55], c })); break;
    case 'marsh': [0, 1, 2, 3, 4].forEach((i) => P({ s: 'cyl', d: [0.022, 0.036], r: 0.01, p: [i === 4 ? 0 : Math.cos(i * 1.57 + 0.5) * r * 0.58, top - 0.008 + (i === 4 ? 0.026 : 0), i === 4 ? 0 : Math.sin(i * 1.57 + 0.5) * r * 0.58], e: [i * 25, 0, 20 - i * 12], c: i % 2 ? '#ffd3e4' : 'white' })); break;
    case 'boba': for (let i = 0; i < 9; i++) P({ s: 'ball', d: [0.018], p: [Math.cos(i * 0.7) * r * 0.86, 0.02 + (i % 3) * 0.026, Math.sin(i * 0.7) * r * 0.86], c: 'ink' }); break;
    case 'heart': P({ s: 'flat', d: [r * 1.3, r * 1.2, 0.012], shape: 'heart', p: [0, top + 0.004, 0.004], e: [-90, 0, 0], c: '#a8623d' }); break;
    case 'leaf': P({ s: 'flat', d: [r * 1.0, r * 1.6, 0.012], shape: 'leaf', p: [0, top + 0.004, 0], e: [-90, 0, 0], c: '#7d9c48' }, { s: 'box', d: [0.006, 0.004, r * 1.3], r: 0.002, p: [0, top + 0.011, 0], c: 'white' }); break;
    case 'cat': P({ s: 'cyl', d: [r * 0.6, 0.008], p: [0, top, 0.004], c: '#a8623d' }, { s: 'flat', d: [r * 0.5, r * 0.6, 0.01], shape: 'tri', p: [r * 0.38, top + 0.004, -r * 0.5], e: [90, 0, 20], c: '#a8623d', mir: 'x' }, { s: 'ball', d: [0.007, 0.003, 0.007], p: [r * 0.22, top + 0.006, 0], c: 'ink', mir: 'x' }, { s: 'ball', d: [0.006, 0.003, 0.004], p: [0, top + 0.006, r * 0.2], c: 'hot' }); break;
    case 'umbrella': P({ s: 'cap', d: [0.004, 0.16], p: [r * 0.3, top - 0.04, 0], e: [0, 0, -14], c: 'wood' }, { s: 'cone', d: [0.085, 0.05], p: [r * 0.3 + 0.022, top + 0.085, 0], e: [0, 0, -14], c: 'hot' }, { s: 'cone', d: [0.045, 0.028], p: [r * 0.3 + 0.026, top + 0.112, 0], e: [0, 0, -14], c: 'yellow' }); break;
    case 'duck': P({ s: 'ball', d: [0.046, 0.03, 0.036], p: [0, top - 0.012, 0], c: 'yellow' }, { s: 'ball', d: [0.028], p: [-0.022, top + 0.034, 0.004], c: 'yellow' }, { s: 'ball', d: [0.018, 0.007, 0.012], p: [-0.052, top + 0.05, 0.008], c: 'orange' }, { s: 'ball', d: [0.005], p: [-0.036, top + 0.066, 0.024], c: 'ink' }, { s: 'cone', d: [0.014, 0.03], p: [0.045, top + 0.02, 0], e: [0, 0, -50], c: 'yellow' }); break;
    case 'pickle': P({ s: 'cap', d: [0.024, 0.15], p: [0.01, top - 0.03, 0], e: [0, 0, -16], c: '#6da83f' }, ...[0, 1, 2, 3, 4].map((i): Part => ({ s: 'ball', d: [0.006], p: [0.012 + (i % 2 ? 0.014 : -0.012) + i * 0.005, top + 0.0 + i * 0.018, 0.022], c: '#8fcf5a' }))); break;
    default:
  }
  return out;
}
/** A treat on its little plate. */
export function treatParts(id: string, col: number): Part[] {
  const t = treatOf(id); const [a, b] = t.cols[col % t.cols.length]! as [string, string];
  const plate: Part[] = [{ s: 'cyl', d: [0.075, 0.014, 0.12], c: 'white' }, { s: 'torus', d: [0.114, 0.006], p: [0, 0.014, 0], e: [90, 0, 0], c: 'blush' }]; const y = 0.016;
  switch (t.id) {
    case 'croissant': return [...plate, ...[-2, -1, 0, 1, 2].map((i): Part => ({ s: 'ball', d: [0.034 - Math.abs(i) * 0.003, 0.034 - Math.abs(i) * 0.006, 0.042 - Math.abs(i) * 0.008], p: [i * 0.036, y, Math.abs(i) * Math.abs(i) * 0.011 - 0.015], e: [0, -i * 24, 0], c: i % 2 ? b : a }))];
    case 'donut': return [...plate, { s: 'torus', d: [0.055, 0.03], p: [0, y + 0.028, 0], e: [90, 0, 0], c: b }, { s: 'torus', d: [0.055, 0.0275], p: [0, y + 0.036, 0], e: [90, 0, 0], c: a }, ...['yellow', 'white', 'sky', 'hot', 'mint', 'white', 'violet', 'yellow'].map((c, i): Part => ({ s: 'cap', d: [0.004, 0.02], p: [Math.cos(i * 0.785) * 0.055, y + 0.054, Math.sin(i * 0.785) * 0.055], e: [90, i * 60, 0], c }))];
    case 'cookie': return [...plate, { s: 'cyl', d: [0.078, 0.026], r: 0.012, p: [0, y, 0], c: a }, { s: 'cyl', d: [0.074, 0.026], r: 0.012, p: [0.014, y + 0.024, 0.006], c: a }, ...[0, 1, 2, 3, 4, 5].map((i): Part => ({ s: 'ball', d: [0.012, 0.007, 0.012], p: [0.014 + Math.cos(i * 1.2) * (i % 2 ? 0.05 : 0.026), y + 0.044, 0.006 + Math.sin(i * 1.2) * (i % 2 ? 0.05 : 0.026)], c: b }))];
    case 'cupcake': return [...plate, { s: 'cyl', d: [0.04, 0.062, 0.056], p: [0, y, 0], c: b }, { s: 'ball', d: [0.066, 0.034, 0.066], p: [0, y + 0.045, 0], c: a }, { s: 'ball', d: [0.047, 0.028, 0.047], p: [0, y + 0.085, 0], c: a }, { s: 'ball', d: [0.026, 0.02, 0.026], p: [0, y + 0.117, 0], c: a }, { s: 'ball', d: [0.017], p: [0, y + 0.145, 0], c: 'red' }];
    case 'macaron': return [...plate, ...[[-0.045, 0, 0.012, 0], [0.045, 0, 0.012, 1], [0, 0.05, -0.004, 0]].map(([x, h, z, k]): Part[] => { const c = t.cols[(col + k!) % t.cols.length]!; return [{ s: 'cyl', d: [0.04, 0.02], r: 0.009, p: [x!, y + h!, z!], c: c[0]! }, { s: 'cyl', d: [0.036, 0.012], p: [x!, y + h! + 0.018, z!], c: c[1]! }, { s: 'cyl', d: [0.04, 0.022], r: 0.012, p: [x!, y + h! + 0.028, z!], c: c[0]! }]; }).flat()];
    default: return [...plate, { s: 'box', d: [0.1, 0.034, 0.12], r: 0.008, p: [0, y, 0], c: b }, { s: 'box', d: [0.1, 0.012, 0.12], r: 0.004, p: [0, y + 0.034, 0], c: 'white' }, { s: 'box', d: [0.1, 0.034, 0.12], r: 0.008, p: [0, y + 0.046, 0], c: b }, { s: 'box', d: [0.106, 0.02, 0.126], r: 0.009, p: [0, y + 0.08, 0], c: a }, { s: 'ball', d: [0.024, 0.028, 0.024], p: [0, y + 0.096, 0.02], c: 'red' }, { s: 'ball', d: [0.02, 0.014, 0.02], p: [0.02, y + 0.098, -0.03], c: 'white', mir: 'x' }];
  }
}
