import type { ReactNode } from 'react';
import { dateOf, lookOf } from '../game/friends';
import { garment } from '../game/outfit';
import { isPal, palName } from '../game/social';
import { useSave } from '../store';
import { Avatar } from './avatar';
import { useNeighbour } from './LifeUI';

/** The face of somebody who can be invited: a neighbor, or a friend she made herself. */
export function Guest({ id, size = 48, name }: { id: string; size?: number; name?: boolean }): ReactNode {
  const s = useSave(); const n = useNeighbour(isPal(id) ? '' : id); const p = isPal(id) ? s.pals.find((x) => x.id === id) : undefined; const w = p && (p.outfit.dress ?? p.outfit.top); const col = w && garment.get(w.id)?.cols[w.col]?.[0];
  return <><span className="life-face" style={{ width: size, height: size }}>{p ? <Avatar look={p.look} {...(col ? { shirt: col } : {})} size={size} /> : n && <Avatar look={lookOf(n, dateOf())} shirt={n.wear.cols[0]} size={size} />}</span>{name && <b>{p ? palName(p) : n?.name ?? ''}</b>}</>;
}
