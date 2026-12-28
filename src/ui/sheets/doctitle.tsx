import type { ReactNode } from 'react';
import { sfx } from '../../audio/sfx';
import type { Title } from '../../game/doctor';
import { Pic, type SheetProps } from '../App';
import './promoted.css';

const COLS = ['#e8807f', '#f2cf6a', '#a9c4a7', '#b9a4e2', '#f7b8b4'];
/** A new title at the hospital: confetti, and a look at what is new in her own office. */
export default function Doctitle({ w, close, props }: SheetProps): ReactNode {
  const { title } = props as { title: Title }; const here = w.place?.def.id === 'docoffice';
  const on = (): void => { sfx.ding(); close(); if (!here) void w.go('docoffice.lift'); };
  return <div className="promo"><div className="rain" aria-hidden="true">{Array.from({ length: 34 }, (_, i) => <i key={i} style={{ left: `${(i * 37) % 100}%`, background: COLS[i % 5], animationDelay: `${(i * 0.13) % 2.4}s`, borderRadius: i % 3 ? 3 : 9 }} />)}</div>
    <div className="medal"><Pic n={title.icon} /></div><h2>Hooray!</h2><p>{title.name}</p><button className="done" onClick={on}>{here ? 'Lovely' : 'My office'}</button></div>;
}
