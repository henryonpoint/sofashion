import { useState, type ReactNode } from 'react';
import { sfx } from '../../audio/sfx';
import type { SheetProps } from '../App';
import { Pic } from '../App';
import { AREAS, areaOf, HOME_PIN, type Spot } from '../../data/travel';
import { myHomes } from '../../game/homes';
import { useSave } from '../../store';
import './map.css';

/** The town from above. A pin shows what is there; a picture below goes straight to it. */
export default function MapSheet({ w, close }: SheetProps): ReactNode {
  const here = w.place?.def.id ?? 'home'; const mine = areaOf(here); const [at, look] = useState(mine);
  const homes: Spot[] = myHomes(useSave()).map((h) => ({ to: h.id, name: h.name, icon: h.icon }));
  const pins = [...AREAS.map((a) => ({ id: a.to, name: a.name, icon: a.icon, x: a.x, y: a.y, col: a.col })), { id: 'home', name: 'Home', icon: 'home', ...HOME_PIN }];
  const a = AREAS.find((q) => q.to === at); const list: Spot[] = a ? [{ to: a.to, name: a.name, icon: a.icon }, ...a.spots] : homes;
  const go = (to: string): void => { sfx.pop(); close(); if (here !== to) void w.go(to); };
  return <><h2>Where to?</h2><div className="opts townmap"><div className="tm">
    <svg viewBox="0 0 360 226" aria-hidden="true">
      <rect width="360" height="226" fill="#dff3cf" />
      <path d="M284 0c-8 40 6 70 22 96 14 24 26 40 54 46V0z" fill="#ffe9b8" /><path d="M318 0c-6 36 2 60 14 80 8 14 16 24 28 28V0z" fill="#8fdcf2" /><path d="M334 22q5-5 10 0t10 0M338 58q5-5 10 0t10 0" stroke="#fff" strokeWidth="2.500" fill="none" strokeLinecap="round" />
      <path d="M0 0h96C92 40 70 84 34 104 20 112 8 112 0 110z" fill="#cbe7a4" /><path d="M6 24h50M4 34h46M2 94h26" stroke="#b1d583" strokeWidth="5" strokeLinecap="round" /><ellipse cx="82" cy="24" rx="15" ry="8" fill="#8fdcf2" />
      <path d="M108 226c0-40 28-62 66-62s62 26 60 62z" fill="#b4e29a" /><ellipse cx="204" cy="208" rx="16" ry="8" fill="#8fdcf2" />
      <path d="M118 0h156c-2 30 4 56 14 84 4 22-10 60-50 66-40 4-74-6-104-22-18-30-20-80-16-128z" fill="#f3e6fa" />
      <g fill="#e2d0f2"><rect x="128" y="24" width="14" height="44" rx="3" /><rect x="146" y="36" width="12" height="32" rx="3" /><rect x="232" y="26" width="12" height="58" rx="3" /><rect x="248" y="44" width="14" height="40" rx="3" /><rect x="264" y="60" width="10" height="26" rx="3" /></g>
      <g fill="none" strokeLinecap="round" strokeLinejoin="round"><path d="M44 66C44 110 60 140 90 142S136 104 160 102s50 28 80 28 50-2 84-6V60Q300 34 266 30M196 36c-4 26-14 50-36 66M240 130c-20 20-40 40-68 56M240 130c16 14 28 34 40 58" stroke="#fff" strokeWidth="11" /><path d="M44 66C44 110 60 140 90 142S136 104 160 102s50 28 80 28 50-2 84-6V60Q300 34 266 30M196 36c-4 26-14 50-36 66M240 130c-20 20-40 40-68 56M240 130c16 14 28 34 40 58" stroke="#e9cfe6" strokeWidth="1.800" strokeDasharray="5 6" /></g>
      <g fill="#7cc46a"><circle cx="20" cy="150" r="10" /><circle cx="34" cy="160" r="8" /><circle cx="128" cy="204" r="9" /><circle cx="142" cy="214" r="7" /><circle cx="50" cy="196" r="11" /><circle cx="118" cy="164" r="7" /><circle cx="228" cy="176" r="7" /><circle cx="336" cy="168" r="10" /><circle cx="324" cy="206" r="8" /></g>
      <g><path d="M22 192l9-8 9 8v12H22z" fill="#fff" /><path d="M19 193l12-11 12 11z" fill="#ff8fb8" /><path d="M74 198l8-7 8 7v11H74z" fill="#fff" /><path d="M71 199l11-10 11 10z" fill="#7fb8f0" /></g>
    </svg>
    {pins.map((q) => <button key={q.id} className={q.id === mine ? 'tm-pin me' : 'tm-pin'} style={{ left: `${q.x / 3.6}%`, top: `${q.y / 2.26}%`, ['--c' as string]: q.col }} aria-pressed={q.id === at} aria-label={q.id === mine ? `${q.name}, you are here` : q.name} onClick={() => { sfx.tap(); look(q.id); }}><span><Pic n={q.icon} /></span><b>{q.name}</b></button>)}
  </div>
  <div className="grid" key={at}>{list.map((p) => <button key={p.to} aria-pressed={here === p.to} onClick={() => go(p.to)}><i className="big"><Pic n={p.icon} /></i><span>{p.name}</span></button>)}</div></div></>;
}
