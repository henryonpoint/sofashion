import { store } from './store';

const nap = (ms: number): Promise<void> => new Promise((r) => { setTimeout(r, ms); });
/** Opens the game afresh, with everything saved. False when that cannot help: it was just done, or there is no connection. */
export async function restart(): Promise<boolean> {
  try { if (Date.now() - +(sessionStorage.getItem('again') ?? 0) < 60_000) return false; if (!(await fetch('./', { cache: 'no-store' })).ok) return false; sessionStorage.setItem('again', String(Date.now())); } catch { return false; }
  store.pack(); location.reload(); return true;
}
/** Fetches a part of the game. A page that stayed open while the game was updated may ask for a part that is gone: then the game opens afresh. */
export async function part<T>(get: () => Promise<T>): Promise<T> {
  for (let i = 0; ; i++) try { return await get(); } catch (e) { if (i < 2) { await nap(400 * (i + 1)); continue; } if (await restart()) return new Promise(() => {}); throw e; }
}
