import { useState, type ReactNode } from 'react';
import { sfx } from '../../audio/sfx';
import type { SheetProps } from '../App';
import { Pic } from '../App';
import { AREAS, areaOf, FRENCH_HOME_PIN, HOME_PIN, type Spot } from '../../data/travel';
import { inFrance, myHomes } from '../../game/homes';
import { myCar } from '../../game/cars';
import { useSave } from '../../store';
import { canDrive, driveTo } from '../../world/drive/into';
import './map.css';

/** How she likes to get there, kept while she plays. */
let byCar = false;
/** The town from above. A pin shows what is there; a picture below goes straight to it. */
export default function MapSheet({ w, close }: SheetProps): ReactNode {
  const here = w.place?.def.id ?? 'home'; const mine = areaOf(here); const [at, look] = useState(mine); const [far, fly] = useState(inFrance(here));
  const save = useSave(); const [car, take] = useState(byCar); const homes: Spot[] = myHomes(save).filter((h) => inFrance(h.id) === far).map((h) => ({ to: h.id, name: h.name, icon: h.icon }));
  const pins = [...AREAS.filter((a) => (a.city === 'france') === far).map((a) => ({ id: a.to, name: a.name, icon: a.icon, x: a.x, y: a.y, col: a.col })), { id: 'home', name: 'Home', icon: 'home', ...(far ? FRENCH_HOME_PIN : HOME_PIN) }];
  const a = AREAS.find((q) => q.to === at); const list: Spot[] = a ? [{ to: a.to, name: a.name, icon: a.icon }, ...a.spots] : homes;
  // By car only within the same country and to another part of it: Paris is still a flight.
  const own = !!myCar(save) && !/drive$/.test(here) && list.some((q) => canDrive(here, q.to)); const drives = (to: string): boolean => own && car && canDrive(here, to);
  const go = (to: string): void => { sfx.pop(); close(); if (here === to) return; if (drives(to)) driveTo(w, to); else void w.go(to); };
  const how = (c: boolean): void => { sfx.tap(); byCar = c; take(c); };
  const turn = (f: boolean): void => { sfx.whoosh(); fly(f); look(f === inFrance(here) ? mine : f ? 'fr-champs' : 'street'); };
  return <><h2>Where to?</h2>
    <div className="tm-tabs" role="tablist"><button role="tab" aria-selected={!far} onClick={() => turn(false)}><Pic n="street" />Home town</button><button role="tab" aria-selected={far} onClick={() => turn(true)}><Pic n="f-eiffel" />Paris</button></div>
    <div className="opts townmap"><div className="tm">
    {far ? <France /> : <svg viewBox="0 0 360 226" aria-hidden="true">
      <rect width="360" height="226" fill="#dff3cf" />
      <path d="M284 0c-8 40 6 70 22 96 14 24 26 40 54 46V0z" fill="#ffe9b8" /><path d="M318 0c-6 36 2 60 14 80 8 14 16 24 28 28V0z" fill="#8fdcf2" /><path d="M334 22q5-5 10 0t10 0M338 58q5-5 10 0t10 0" stroke="#fff" strokeWidth="2.500" fill="none" strokeLinecap="round" />
      <path d="M0 0h96C92 40 70 84 34 104 20 112 8 112 0 110z" fill="#cbe7a4" /><path d="M6 24h50M4 34h46M2 94h26" stroke="#b1d583" strokeWidth="5" strokeLinecap="round" /><ellipse cx="82" cy="24" rx="15" ry="8" fill="#8fdcf2" />
      <path d="M108 226c0-40 28-62 66-62s62 26 60 62z" fill="#b4e29a" /><ellipse cx="204" cy="208" rx="16" ry="8" fill="#8fdcf2" />
      <path d="M118 0h156c-2 30 4 56 14 84 4 22-10 60-50 66-40 4-74-6-104-22-18-30-20-80-16-128z" fill="#f3e6fa" />
      <g fill="#e2d0f2"><rect x="128" y="24" width="14" height="44" rx="3" /><rect x="146" y="36" width="12" height="32" rx="3" /><rect x="232" y="26" width="12" height="58" rx="3" /><rect x="248" y="44" width="14" height="40" rx="3" /><rect x="264" y="60" width="10" height="26" rx="3" /></g>
      <g fill="none" strokeLinecap="round" strokeLinejoin="round"><path d="M44 66C44 110 60 140 90 142S136 104 160 102s50 28 80 28 50-2 84-6V60Q300 34 266 30M196 36c-4 26-14 50-36 66M240 130c-20 20-40 40-68 56M240 130c16 14 28 34 40 58" stroke="#fff" strokeWidth="11" /><path d="M44 66C44 110 60 140 90 142S136 104 160 102s50 28 80 28 50-2 84-6V60Q300 34 266 30M196 36c-4 26-14 50-36 66M240 130c-20 20-40 40-68 56M240 130c16 14 28 34 40 58" stroke="#e9cfe6" strokeWidth="1.800" strokeDasharray="5 6" /></g>
      <g fill="#7cc46a"><circle cx="20" cy="150" r="10" /><circle cx="34" cy="160" r="8" /><circle cx="128" cy="204" r="9" /><circle cx="142" cy="214" r="7" /><circle cx="50" cy="196" r="11" /><circle cx="118" cy="164" r="7" /><circle cx="228" cy="176" r="7" /><circle cx="336" cy="168" r="10" /><circle cx="324" cy="206" r="8" /></g>
      <g><path d="M22 192l9-8 9 8v12H22z" fill="#fff" /><path d="M19 193l12-11 12 11z" fill="#ff8fb8" /><path d="M74 198l8-7 8 7v11H74z" fill="#fff" /><path d="M71 199l11-10 11 10z" fill="#7fb8f0" /></g>
    </svg>}
    {pins.map((q) => <button key={q.id} className={q.id === mine && far === inFrance(here) ? 'tm-pin me' : 'tm-pin'} style={{ left: `${q.x / 3.6}%`, top: `${q.y / 2.26}%`, ['--c' as string]: q.col }} aria-pressed={q.id === at} aria-label={q.id === mine ? `${q.name}, you are here` : q.name} onClick={() => { sfx.tap(); look(q.id); }}><span><Pic n={q.icon} /></span><b>{q.name}</b></button>)}
  </div>
  {!list.length && <button className="tm-none" onClick={() => { sfx.pop(); close(); w.sheet('homes', { at: 'fr-champs' }); }}><Pic n="key" />Find a home in Paris</button>}
  {own && <div className="tm-how" role="radiogroup" aria-label="How to get there"><button role="radio" aria-checked={!car} onClick={() => how(false)}><Pic n="shoe" />Go now</button><button role="radio" aria-checked={car} onClick={() => how(true)}><Pic n="c-key" />Drive there</button></div>}
  <div className="grid" key={at}>{list.map((p) => <button key={p.to} aria-pressed={here === p.to} onClick={() => go(p.to)}><i className="big"><Pic n={p.icon} />{drives(p.to) && <i className="tm-car"><Pic n="c-key" /></i>}</i><span>{p.name}</span></button>)}</div></div></>;
}

/** Paris from above: the river with its islands, the wide avenue with the arch, gardens, the hill, the palace and the lavender. */
const France = (): ReactNode => <svg viewBox="0 0 360 226" aria-hidden="true">
  <rect width="360" height="226" fill="#f6ead6" />
  <path d="M0 0h92c4 34-14 72-46 92-18 10-34 12-46 10z" fill="#d6c0f0" /><path d="M4 18h62M2 34h66M2 82h40" stroke="#b795e2" strokeWidth="6" strokeLinecap="round" />
  <path d="M0 114c40-16 92-10 112 14s4 70-24 98H0z" fill="#bfe0a2" /><path d="M20 206h70M54 172v50" stroke="#e6f2d4" strokeWidth="5" strokeLinecap="round" /><path d="M36 196h40v16H36z" fill="#8fd4ee" />
  <path d="M168 84h66l8 36h-70z" fill="#a9d78c" /><circle cx="318" cy="118" r="42" fill="#dcebc0" />
  <path d="M96 226c-4-44 14-52 50-46 44 8 50-34 96-34 46 0 60 34 118 30" stroke="#8fd4ee" strokeWidth="19" fill="none" /><path d="M118 184q6-5 12 0t12 0M286 162q6-5 12 0t12 0" stroke="#fff" strokeWidth="2.200" fill="none" strokeLinecap="round" />
  <g stroke="#d9c3a2" strokeWidth="5"><path d="M178 154v26M214 136v24M276 146v26" /></g>
  <g fill="#e3cfae"><rect x="96" y="20" width="16" height="14" rx="2" /><rect x="118" y="16" width="20" height="14" rx="2" /><rect x="146" y="22" width="18" height="14" rx="2" /><rect x="176" y="40" width="20" height="14" rx="2" /><rect x="206" y="26" width="16" height="14" rx="2" /><rect x="290" y="24" width="20" height="14" rx="2" /><rect x="320" y="40" width="16" height="14" rx="2" /><rect x="180" y="196" width="20" height="14" rx="2" /><rect x="282" y="196" width="18" height="14" rx="2" /><rect x="312" y="204" width="20" height="14" rx="2" /></g>
  <g fill="#8d9baa"><path d="M96 20h16l-3-6H99zM118 16h20l-3-6h-14zM146 22h18l-3-6h-12zM176 40h20l-3-6h-14zM206 26h16l-3-6h-10zM290 24h20l-3-6h-14zM320 40h16l-3-6h-10zM180 196h20l-3-6h-14zM282 196h18l-3-6h-12zM312 204h20l-3-6h-14z" /></g>
  <g fill="none" strokeLinecap="round" strokeLinejoin="round"><path d="M40 48C38 90 46 128 74 136S120 152 146 152 122 84 146 62 176 100 200 104 230 66 262 62 290 116 318 126" stroke="#fff" strokeWidth="11" /><path d="M40 48C38 90 46 128 74 136S120 152 146 152 122 84 146 62 176 100 200 104 230 66 262 62 290 116 318 126" stroke="#e2bfa0" strokeWidth="1.800" strokeDasharray="5 6" /></g>
  <g fill="#7cc46a"><circle cx="176" cy="92" r="6" /><circle cx="230" cy="112" r="6" /><circle cx="236" cy="92" r="5" /><circle cx="22" cy="150" r="8" /><circle cx="112" cy="116" r="6" /><circle cx="340" cy="92" r="7" /><circle cx="294" cy="94" r="5" /></g>
</svg>;
