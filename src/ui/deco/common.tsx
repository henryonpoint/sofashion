import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import thumbs from '../../data/item-thumbs.json';
import { isDish } from '../../game/dishes';
import { BOOKS } from '../../game/loans';
import { pictureOf, slotOf } from '../../game/painting';
import { isPiece } from '../../game/pieces';
import { bare } from '../../game/restyle';
import { store } from '../../store';
import { picUrl } from '../../view/pics';
import { swatches, type Chip } from '../../view/swatch';
import type { Stage } from '../../view/stage';
import { Pic } from '../App';
import { PiecePic } from '../PiecePic';

/** The big sheets of small pictures made by tools/item-thumbs.cjs. Each loads when the first picture of it is shown. */
const T = thumbs as { cols: number; rows: number; per?: number; sheets?: string[]; at: Record<string, number> };
export const hasPic = (k: string): boolean => k in T.at;
export function sheetStyle(k: string): CSSProperties { const n = T.at[k] ?? 0; const { cols: C, rows: R } = T; const per = T.per ?? C * R; const s = Math.floor(n / per); const m = n % per; const f = T.sheets?.[s] ?? 'items.webp'; return { backgroundImage: `url(${picUrl(f)})`, backgroundSize: `${C * 100}% ${R * 100}%`, backgroundPosition: `${m % C / Math.max(1, C - 1) * 100}% ${Math.floor(m / C) / Math.max(1, R - 1) * 100}%`, backgroundRepeat: 'no-repeat' }; }
/** The later diplomas share the small picture of the first. */
const plain = (k: string): string => (k.startsWith('own-diploma') ? 'college-diploma' : k);
export const Thumb = ({ k }: { k: string }): ReactNode => (isPiece(k) ? <Hers k={k} /> : isDish(k) ? <PiecePic p={{ item: k }} /> : k.startsWith('lib-') ? <i className="deco-pic" style={{ display: 'grid', padding: '12%' }}><Pic n={`x-lb-b${BOOKS.findIndex((b) => `lib-${b.id}` === k)}`} /></i> : slotOf(k) >= 0 && pictureOf(store.get(), slotOf(k)) ? <i className="deco-pic" style={{ backgroundImage: `url(${pictureOf(store.get(), slotOf(k))})`, backgroundSize: 'contain', backgroundPosition: 'center', backgroundRepeat: 'no-repeat' }} /> : hasPic(plain(k)) ? <i className="deco-pic" style={sheetStyle(plain(k))} /> : <i className="deco-pic none" />);
function Hers({ k }: { k: string }): ReactNode { const p = store.get().pieces.find((q) => q.id === k); return p ? <PiecePic p={p} /> : <i className="deco-pic none" />; }
export const two = (l: readonly string[]): CSSProperties => { const c = l.map(bare); return { background: c[1] && c[1] !== c[0] ? `linear-gradient(135deg,${c[0]} 50%,${c[1]} 50%)` : c[0]! }; };
/** Pictures of real materials, a moment after they are asked for, so a panel opens at once. */
export function useSwatches(stage: Stage, list: readonly Chip[]): (string | undefined)[] {
  const key = JSON.stringify(list); const [got, setGot] = useState<{ key: string; l: string[] }>({ key: '', l: [] });
  useEffect(() => { const t = setTimeout(() => setGot({ key, l: list.length ? swatches(stage, list) : [] }), 30); return () => clearTimeout(t); }, [key, stage]); // eslint-disable-line
  return got.l;
}
export const Chipped = ({ url, c }: { url?: string; c: string }): ReactNode => <i className="deco-sw" style={url ? { backgroundImage: `url(${url})` } : { background: c }} />;
