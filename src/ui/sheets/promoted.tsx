import type { ReactNode } from 'react';
import { sfx } from '../../audio/sfx';
import type { Desk } from '../../game/work';
import { trip } from '../../world/lift';
import { Pic, type SheetProps } from '../App';
import './promoted.css';

const COLS = ['#ff5a92', '#ffd45e', '#8fc9f7', '#b79cf5', '#8fdcb8'];
/** She has moved up: confetti, and a ride to her new office. */
export default function Promoted({ w, close, props }: SheetProps): ReactNode {
  const { desk } = props as { desk: Desk };
  const ride = (): void => { sfx.ding(); const from = w.place!.def.id; close(); trip.from = from; trip.to = desk.id; void w.go('lobby.lift'); };
  return <div className="promo"><div className="rain" aria-hidden="true">{Array.from({ length: 34 }, (_, i) => <i key={i} style={{ left: `${(i * 37) % 100}%`, background: COLS[i % 5], animationDelay: `${(i * 0.13) % 2.4}s`, borderRadius: i % 3 ? 3 : 9 }} />)}</div>
    <div className="medal"><Pic n={desk.icon} /></div><h2>You moved up!</h2><p>{desk.name}</p><button className="done" onClick={ride}>Go up</button></div>;
}
