import { useEffect, useState, type ReactNode } from 'react';
import { askPiece, keptPiece, pieceKey, type Drawn } from '../view/piecepic';

/** A picture of furniture she designed or a plate she painted. Call drawPiecesWith once before, with the page's renderer. */
export function PiecePic({ p, S = 128, cls = 'deco-pic' }: { p: Drawn; S?: number; cls?: string }): ReactNode {
  const key = pieceKey(p, S); const [got, setGot] = useState<[string, string]>(['', '']); const old = keptPiece(key);
  useEffect(() => (keptPiece(key) ? undefined : askPiece(p, S, (u) => setGot([key, u]))), [key]); // eslint-disable-line
  const u = old ?? (got[0] === key ? got[1] : ''); return <i className={cls} style={u ? { backgroundImage: `url(${u})`, backgroundSize: 'contain', backgroundPosition: 'center', backgroundRepeat: 'no-repeat' } : undefined} />;
}
