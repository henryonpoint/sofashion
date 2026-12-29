/** The corporation she runs. She is the boss from the first day; good decisions only ever make it grow. */
export const KINDS = ['fashion', 'beauty', 'sweets', 'games', 'travel', 'green', 'pets', 'homes'] as const;
export type Kind = (typeof KINDS)[number];
/** `name` is typed by her and never leaves the device. `sign` is the emblem and `col` the color of the company, both numbers in lists of the drawing side. `deals`: everything she has got done. */
export interface Company { name: string; kind: Kind; sign: number; col: number; deals: number }
export interface Size { id: string; name: string; need: number }
/** What the company has grown to. */
export const SIZES: readonly Size[] = [
  { id: 'city', name: 'City company', need: 0 }, { id: 'country', name: 'Big company', need: 5 }, { id: 'world', name: 'World company', need: 14 }, { id: 'legend', name: 'Legend', need: 28 },
];
export const MAX_COMPANY = 20;
export const sizeOf = (deals: number, free = false): number => (free ? SIZES.length - 1 : SIZES.reduce((n, t, i) => (deals >= t.need ? i : n), 0));
/** What it becomes when the last deal took it from `before` to `after`, if it grew. */
export const grown = (before: number, after: number): Size | null => { const l = sizeOf(after); return l > sizeOf(before) ? SIZES[l]! : null; };
const whole = (v: unknown, max: number): number => (typeof v === 'number' && Number.isFinite(v) ? Math.min(max, Math.max(0, Math.floor(v))) : 0);
/** A company from a saved game, or none when there is nothing usable. */
export function fitCompany(v: unknown): Company | null {
  if (typeof v !== 'object' || v === null) return null; const r = v as Record<string, unknown>;
  return { name: typeof r.name === 'string' ? r.name.trim().slice(0, MAX_COMPANY) : '', kind: KINDS.find((k) => k === r.kind) ?? 'fashion', sign: whole(r.sign, 99), col: whole(r.col, 99), deals: whole(r.deals, 1e6) };
}
/** Without the name she typed, for the copy that leaves the device; and with it again. */
export const namelessCompany = (c: Company | null): Company | null => c && { ...c, name: '' };
export const renamedCompany = (c: Company | null, mine: Company | null): Company | null => c && { ...c, name: mine?.name ?? '' };
