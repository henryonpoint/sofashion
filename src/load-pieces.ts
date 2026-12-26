import { hasShapes, piecesNow } from './game/pieces';

/** The shapes of the furniture she designed, before any room is read: a room without them would lose her pieces. Every world that comes from a file or from online reloads the page, so the start is the only moment this is needed. The offline worker keeps the file from the first visit on. */
export async function loadPieces(): Promise<void> {
  if (!piecesNow().length || hasShapes()) return;
  for (let i = 0; ; i++) try { await import('./game/pieces-build'); return; } catch (e) { if (i >= 3) throw e; await new Promise((f) => setTimeout(f, 700)); }
}
