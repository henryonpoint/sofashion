import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { sfx } from '../audio/sfx';
import wearAt from '../data/clothes-thumbs.json';
import { isOwn, type Garment } from '../game/outfit';
import { picUrl } from '../view/pics';
import { askPicture, keptPicture, picKey } from '../view/wearpic';
import { Pic } from './App';
import { wearArt } from './art/clothes';
import './Wear.css';

const COLS = 10; const at = wearAt as Record<string, number>; const rows = Math.max(1, Math.ceil((Math.max(-1, ...Object.values(at)) + 1) / COLS));
/** Where a garment is on the big sheet of small pictures, which shows everything in its first colors. */
export function wearStyle(id: string): CSSProperties | undefined {
  const i = at[id]; if (i === undefined) return undefined;
  return { backgroundImage: `url(${picUrl('doll/clothes.webp')})`, backgroundSize: `${COLS * 100}% ${rows * 100}%`, backgroundPosition: `${(i % COLS) / (COLS - 1) * 100}% ${rows > 1 ? Math.floor(i / COLS) / (rows - 1) * 100 : 0}%`, backgroundRepeat: 'no-repeat' };
}
/** Any other color, and everything she designed, is drawn while she plays. Until that is ready the first color or a simple drawing is shown. */
function Live({ g, col }: { g: Garment; col: number }): ReactNode {
  const key = picKey(g, col); const [got, setGot] = useState({ key: '', url: '' }); const url = keptPicture(key) ?? (got.key === key ? got.url : '');
  useEffect(() => (keptPicture(key) ? undefined : askPicture(key, g, col, (u) => setGot({ key, url: u }))), [key]); // eslint-disable-line
  const first = wearStyle(g.id); if (url) return <i className="wear" style={{ backgroundImage: `url(${url})`, backgroundSize: '100% 100%' }} />;
  return first ? <i className="wear" style={first} /> : <svg className="wear" viewBox="0 0 32 32" aria-hidden="true" dangerouslySetInnerHTML={{ __html: wearArt(g.slot, g.cols[col] ?? g.cols[0]) }} />;
}
/** A garment's picture. */
export function Wear({ g, col = 0 }: { g: Garment; col?: number }): ReactNode { const s = !col && !isOwn(g.id) ? wearStyle(g.id) : undefined; return s ? <i className="wear" style={s} /> : <Live g={g} col={col} />; }

/** Buttons to see one style of clothes. Choosing the same one again shows everything. */
export const StylePicks = ({ list, on, pick }: { list: readonly { id: string; name: string }[]; on: string; pick: (id: string) => void }): ReactNode => <>{list.map((s) => <button key={s.id} className="by-style" aria-pressed={on === s.id} onClick={(e) => { e.currentTarget.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); pick(on === s.id ? '' : s.id); }}><Pic n={`s-${s.id}`} />{s.name}</button>)}</>;
/** For something she designed: change it, or remove it after one more question. */
export function OwnTools({ name, edit, remove }: { name: string; edit: () => void; remove: () => void }): ReactNode {
  const [sure, setSure] = useState(false);
  return <div className="own-tools" role="group" aria-label={name}>{sure ? <><b>Remove it for good?</b><button onClick={() => { sfx.tap(); setSure(false); }}>Keep</button><button className="hot" onClick={() => { sfx.undo(); remove(); }}>Remove</button></> : <><b>{name}</b><button onClick={() => { sfx.pop(); edit(); }}>Change</button><button onClick={() => { sfx.tap(); setSure(true); }}>Remove</button></>}</div>;
}
