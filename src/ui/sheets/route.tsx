import type { ReactNode } from 'react';
import { sfx } from '../../audio/sfx';
import { STOPS } from '../../game/subway';
import { Pic, type SheetProps } from '../App';
import './route.css';

export interface RouteProps { at: string; ride: (to: string) => void }
/** The picture map in the station: tap a stop and the train comes. */
export default function Route({ close, props }: SheetProps): ReactNode {
  const r = props as RouteProps | undefined; if (!r) return null;
  return <div className="route"><div className="route-map">
    <svg className="lines" viewBox="0 0 324 240" aria-hidden="true">
      <path d="M190 240c10-50 60-70 134-66v66z" fill="#d6f0ff" /><path d="M176 240c16-52 70-76 148-72" fill="none" stroke="#ffe3a6" strokeWidth="9" />
      <g fill="#d5f2d3"><circle cx="30" cy="196" r="26" /><circle cx="130" cy="214" r="20" /><circle cx="22" cy="150" r="14" /></g>
      <g fill="#f6e3f4"><rect x="100" y="8" width="20" height="38" rx="4" /><rect x="124" y="18" width="24" height="28" rx="4" /><rect x="152" y="4" width="16" height="42" rx="4" /><rect x="196" y="22" width="22" height="24" rx="4" /></g>
      <g fill="none" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round"><path d="M62 58h84l40 24h76" stroke="#ff5a92" /><path d="M62 58v72l20 20v28" stroke="#2fae85" /><path d="M82 178h76l34 14h58" stroke="#3f8fe8" /><path d="M262 82v64l-12 14v32" stroke="#ffc02e" /></g>
      <g transform="translate(118 58)"><rect x="-13" y="-8" width="26" height="16" rx="6" fill="#7a4fd0" /><rect x="-9" y="-4" width="7" height="6" rx="1.500" fill="#fff" /><rect x="2" y="-4" width="7" height="6" rx="1.500" fill="#fff" /></g>
    </svg>
    {STOPS.map((s) => <button key={s.id} className="stop" style={{ left: `${s.x / 3.24}%`, top: `${s.y / 2.4}%`, ['--c' as string]: s.col }} disabled={s.id === r.at} aria-label={s.id === r.at ? `${s.name}, you are here` : s.name} onClick={() => { sfx.sparkle(); close(); r.ride(s.id); }}><span><Pic n={s.icon} /></span><b>{s.name}</b></button>)}
  </div></div>;
}
