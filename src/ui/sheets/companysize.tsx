import type { ReactNode } from 'react';
import { sfx } from '../../audio/sfx';
import { SIZES } from '../../game/company';
import { store } from '../../store';
import { colorOf, emblemSvg } from '../../view/emblem';
import { Pic, type SheetProps } from '../App';
import './promoted.css';
import './companysize.css';

/** What stands on her tower now, for each size. */
const NEW = [{ pic: 'hq-tower', text: 'Your own tower' }, { pic: 'spring', text: 'A roof garden' }, { pic: 'hq-pad', text: 'A landing pad' }, { pic: 'crown', text: 'A golden crown' }] as const;
/** The company has grown: confetti, how tall the tower is now and what is new on top. */
export default function Companysize({ w, close, props }: SheetProps): ReactNode {
  const { size } = props as { size: number }; const c = store.get().company; const s = SIZES[size] ?? SIZES[0]!; const n = NEW[size] ?? NEW[0]; if (!c) return null; const k = colorOf(c); const cols = [k.hex, k.pale, '#f0c96f', '#ff8fb8', '#8fd0e6'];
  return <div className="promo cosize"><div className="rain" aria-hidden="true">{Array.from({ length: 34 }, (_, i) => <i key={i} style={{ left: `${(i * 37) % 100}%`, background: cols[i % 5], animationDelay: `${(i * 0.13) % 2.4}s`, borderRadius: i % 3 ? 3 : 9 }} />)}</div>
    <div className="towers" aria-hidden="true">{SIZES.map((_, i) => <b key={i} className={i === size ? 'now' : i < size ? 'was' : ''} style={{ height: `${34 + i * 22}%`, background: i <= size ? `linear-gradient(${k.pale},${k.hex})` : undefined }}>{i === size && <span dangerouslySetInnerHTML={{ __html: `<svg viewBox="0 0 32 32">${emblemSvg(c)}</svg>` }} />}</b>)}</div>
    <h2>{s.name}!</h2><p><Pic n={n.pic} />{n.text}</p><div className="row"><button className="done" onClick={() => { sfx.ding(); close(); void w.go('avenue.hqlobby'); }}>See it</button><button className="done soft" onClick={() => { sfx.pop(); close(); }}>Lovely</button></div></div>;
}
