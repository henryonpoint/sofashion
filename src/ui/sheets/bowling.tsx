import { useEffect, useSyncExternalStore, type ReactNode } from 'react';
import { spare, strike, type Turn } from '../../game/bowling';
import { BALLS, type BowlGame } from '../../places/bowling';
import { Pic, type SheetProps } from '../App';
import './fun.css';

const DOTS = [0, 1, 2, 3].flatMap((r) => Array.from({ length: r + 1 }, (_, i): [number, number] => [16 + (i - r / 2) * 7.4, 26 - r * 6.6]));
/** One turn: ten small pins, and the ones she knocked over shine. */
const Rack = ({ t, on }: { t: Turn; on: boolean }): ReactNode => { const a = t.first ?? 0; const b = a + (t.second ?? 0); const best = strike(t) || spare(t); return <span className={`bowl-turn${on ? ' on' : ''}${best ? ' best' : ''}`} aria-label={`${b} pins`}><svg viewBox="0 0 32 32">{DOTS.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="2.9" fill={i < a ? '#ff4f97' : i < b ? '#ffb52e' : '#ead9e6'} />)}</svg>{best && <Pic n="star" />}</span>; };

/** The balls, the rails, and five racks that fill up. */
export default function Bowling({ close, props }: SheetProps): ReactNode {
  const g = props as BowlGame | undefined; useEffect(() => { if (!g) close(); return () => g?.stop(); }, [g, close]); return g ? <Lane g={g} close={close} /> : null;
}
function Lane({ g, close }: { g: BowlGame; close: () => void }): ReactNode {
  const s = useSyncExternalStore(g.s.sub, g.s.get); return <div className="fun bowl"><div className="fun-row turns">{s.turns.map((t, i) => <Rack key={i} t={t} on={s.phase !== 'end' && i === s.turn} />)}</div>
    {s.phase === 'end' && s.won ? <div className="fun-row end"><span className="prize"><Pic n="coin" />{s.won.coins}{s.won.stars > 0 && <><Pic n="star" />{s.won.stars}</>}</span><button className="done" onClick={() => g.again()}>Play again</button><button className="soft" onClick={close}>All done</button></div>
      : <div className="fun-row balls">{BALLS.map((b, i) => <button key={b} className={`fun-chip${s.ball === i ? ' on' : ''}`} aria-label={`Ball ${i + 1}`} aria-pressed={s.ball === i} disabled={s.phase !== 'aim'} onClick={() => g.pick(i)}><Pic n={`s-ball-${b}`} /></button>)}<button className={`fun-chip${s.rails ? ' on' : ''}`} aria-label="Side rails" aria-pressed={s.rails} onClick={() => g.rails()}><Pic n="s-rails" /></button></div>}</div>;
}
