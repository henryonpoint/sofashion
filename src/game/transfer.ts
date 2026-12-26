import { openSave, SAVE_VERSION, type SaveFile } from './save';
import { keepPieces, piecesNow } from './pieces';

/** A saved game is far smaller than this, even with a dozen people in it. */
export const MAX_FILE = 6_000_000;
export type Peek = { ok: true; save: SaveFile } | { ok: false; why: 'notgame' | 'newer' };
/** Look inside a file before anything is replaced. */
export function peek(text: string): Peek {
  if (text.length > MAX_FILE) return { ok: false, why: 'notgame' }; let r: unknown; try { r = JSON.parse(text.replace(/^\uFEFF/, '')); } catch { return { ok: false, why: 'notgame' }; }
  const o = r as { v?: unknown; people?: unknown } | null; if (typeof o !== 'object' || !o || typeof o.v !== 'number' || !Array.isArray(o.people) || !o.people.length) return { ok: false, why: 'notgame' };
  if (o.v > SAVE_VERSION) return { ok: false, why: 'newer' }; const mine = piecesNow(); const save = openSave(JSON.stringify(r)); keepPieces(mine); return { ok: true, save }; // only a look: her own furniture stays as it is
}
/** "so-fashion-2026-05-04.json": the date only, never a name. */
export const fileName = (d: Date): string => `so-fashion-${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}.json`;
