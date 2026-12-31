import { useState, type ReactNode } from 'react';
import { sfx } from '../../audio/sfx';
import type { SheetProps } from '../App';
import { Pic } from '../App';
import { AREAS, areaOf, ASIAN_HOME_PIN, FRENCH_HOME_PIN, HOME_PIN, ITALIAN_HOME_PIN, MONTANA_HOME_PIN, type Spot } from '../../data/travel';
import { myHomes, regionOf, type Region } from '../../game/homes';
import { myCar } from '../../game/cars';
import { useSave } from '../../store';
import { canDrive, driveTo } from '../../world/drive/into';
import './map.css';

const TABS: [Region, string, string][] = [['home', 'street', 'Home town'], ['france', 'f-eiffel', 'Paris'], ['italy', 'i-lemon', 'Amalfi'], ['asia', 'as-lantern', 'Lantern Bay'], ['montana', 'mt-peak', 'Montana']];
/** How she likes to get there, kept while she plays. */
let byCar = false;
/** The town from above. A pin shows what is there; a picture below goes straight to it. */
export default function MapSheet({ w, close }: SheetProps): ReactNode {
  const here = w.place?.def.id ?? 'home'; const mine = areaOf(here); const [at, look] = useState(mine); const [far, fly] = useState<Region>(regionOf(here)); const back = regionOf(here);
  const save = useSave(); const [car, take] = useState(byCar); const homes: Spot[] = myHomes(save).filter((h) => regionOf(h.id) === far).map((h) => ({ to: h.id, name: h.name, icon: h.icon }));
  const pins = [...AREAS.filter((a) => (a.city ?? 'home') === far).map((a) => ({ id: a.to, name: a.name, icon: a.icon, x: a.x, y: a.y, col: a.col })), { id: 'home', name: 'Home', icon: 'home', ...(far === 'france' ? FRENCH_HOME_PIN : far === 'italy' ? ITALIAN_HOME_PIN : far === 'asia' ? ASIAN_HOME_PIN : far === 'montana' ? MONTANA_HOME_PIN : HOME_PIN) }];
  const a = AREAS.find((q) => q.to === at); const list: Spot[] = a ? [{ to: a.to, name: a.name, icon: a.icon }, ...a.spots, ...(a.home ? [a.home] : [])] : homes;
  // By car only within the same country and to another part of it: Paris is still a flight. In Italy the coast road is the drive.
  const own = !!myCar(save) && back !== 'italy' && back !== 'asia' && back !== 'montana' && !/drive$/.test(here) && list.some((q) => canDrive(here, q.to)); const drives = (to: string): boolean => own && car && canDrive(here, to);
  const go = (to: string): void => { sfx.pop(); close(); if (here === to) return; if (drives(to)) driveTo(w, to); else void w.go(to); };
  const how = (c: boolean): void => { sfx.tap(); byCar = c; take(c); };
  const turn = (f: Region): void => { sfx.whoosh(); fly(f); look(f === back ? mine : f === 'france' ? 'fr-champs' : f === 'italy' ? 'it-village' : f === 'asia' ? 'as-neon' : f === 'montana' ? 'mt-village' : 'street'); };
  return <><h2>Where to?</h2>
    <div className="tm-tabs" role="tablist">{TABS.map(([f, pic, name]) => <button key={f} role="tab" aria-selected={far === f} onClick={() => turn(f)}><Pic n={pic} />{name}</button>)}</div>
    <div className="opts townmap"><div className="tm">
    {far === 'france' ? <France /> : far === 'italy' ? <Italy /> : far === 'asia' ? <Asia /> : far === 'montana' ? <Montana /> : <svg viewBox="0 0 360 226" aria-hidden="true">
      <rect width="360" height="226" fill="#dff3cf" />
      <path d="M284 0c-8 40 6 70 22 96 14 24 26 40 54 46V0z" fill="#ffe9b8" /><path d="M318 0c-6 36 2 60 14 80 8 14 16 24 28 28V0z" fill="#8fdcf2" /><path d="M334 22q5-5 10 0t10 0M338 58q5-5 10 0t10 0" stroke="#fff" strokeWidth="2.500" fill="none" strokeLinecap="round" />
      <path d="M0 0h96C92 40 70 84 34 104 20 112 8 112 0 110z" fill="#cbe7a4" /><path d="M6 24h50M4 34h46M2 94h26" stroke="#b1d583" strokeWidth="5" strokeLinecap="round" /><ellipse cx="82" cy="24" rx="15" ry="8" fill="#8fdcf2" />
      <path d="M108 226c0-40 28-62 66-62s62 26 60 62z" fill="#b4e29a" /><ellipse cx="204" cy="208" rx="16" ry="8" fill="#8fdcf2" />
      <path d="M118 0h156c-2 30 4 56 14 84 4 22-10 60-50 66-40 4-74-6-104-22-18-30-20-80-16-128z" fill="#f3e6fa" />
      <g fill="#e2d0f2"><rect x="128" y="24" width="14" height="44" rx="3" /><rect x="146" y="36" width="12" height="32" rx="3" /><rect x="232" y="26" width="12" height="58" rx="3" /></g>
      <ellipse cx="262" cy="86" rx="25" ry="17" fill="#b4e29a" /><path d="M243 80h38v12h-38z" fill="#c07a63" /><path d="M241 80l4-7h34l4 7z" fill="#7a86a3" /><path d="M257 62h10v30h-10z" fill="#b4644f" /><path d="M256 62l6-13 6 13z" fill="#7dbfa8" /><path d="M262 92v11M250 100l12-8 12 8" stroke="#ecd9b8" strokeWidth="3" fill="none" />
      <g fill="none" strokeLinecap="round" strokeLinejoin="round"><path d="M44 66C44 110 60 140 90 142S136 104 160 102s50 28 80 28 50-2 84-6V60Q300 34 266 30M196 36c-4 26-14 50-36 66M240 130c-20 20-40 40-68 56M240 130c16 14 28 34 40 58" stroke="#fff" strokeWidth="11" /><path d="M44 66C44 110 60 140 90 142S136 104 160 102s50 28 80 28 50-2 84-6V60Q300 34 266 30M196 36c-4 26-14 50-36 66M240 130c-20 20-40 40-68 56M240 130c16 14 28 34 40 58" stroke="#e9cfe6" strokeWidth="1.800" strokeDasharray="5 6" /></g>
      <g fill="#7cc46a"><circle cx="20" cy="150" r="10" /><circle cx="34" cy="160" r="8" /><circle cx="128" cy="204" r="9" /><circle cx="142" cy="214" r="7" /><circle cx="50" cy="196" r="11" /><circle cx="118" cy="164" r="7" /><circle cx="228" cy="176" r="7" /><circle cx="336" cy="168" r="10" /><circle cx="324" cy="206" r="8" /></g>
      <g><path d="M22 192l9-8 9 8v12H22z" fill="#fff" /><path d="M19 193l12-11 12 11z" fill="#ff8fb8" /><path d="M74 198l8-7 8 7v11H74z" fill="#fff" /><path d="M71 199l11-10 11 10z" fill="#7fb8f0" /></g>
    </svg>}
    {pins.map((q) => <button key={q.id} className={q.id === mine && far === back ? 'tm-pin me' : 'tm-pin'} style={{ left: `${q.x / 3.6}%`, top: `${q.y / 2.26}%`, ['--c' as string]: q.col }} aria-pressed={q.id === at} aria-label={q.id === mine ? `${q.name}, you are here` : q.name} onClick={() => { sfx.tap(); look(q.id); }}><span><Pic n={q.icon} /></span><b>{q.name}</b></button>)}
  </div>
  {!list.length && <button className="tm-none" onClick={() => { sfx.pop(); close(); w.sheet('homes', { at: far === 'italy' ? 'it-village' : far === 'asia' ? 'as-neon' : far === 'montana' ? 'mt-village' : 'fr-champs' }); }}><Pic n="key" />{far === 'italy' ? 'Find a home by the sea' : far === 'asia' ? 'Find a home in Lantern Bay' : far === 'montana' ? 'Find a home in the mountains' : 'Find a home in Paris'}</button>}
  {own && <div className="tm-how" role="radiogroup" aria-label="How to get there"><button role="radio" aria-checked={!car} onClick={() => how(false)}><Pic n="shoe" />Go now</button><button role="radio" aria-checked={car} onClick={() => how(true)}><Pic n="c-key" />Drive there</button></div>}
  <div className="grid" key={at}>{list.map((p) => <button key={p.to} aria-pressed={here === p.to} onClick={() => go(p.to)}><i className="big"><Pic n={p.icon} /></i><span>{p.name}</span></button>)}</div></div></>;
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

/** The coast from above: mountains, lemon terraces, the village in its bay and the winding road with the lookout, down to the tower. */
const Italy = (): ReactNode => <svg viewBox="0 0 360 226" aria-hidden="true">
  <rect width="360" height="226" fill="#49c8d6" />
  <path d="M0 156c24 12 46 4 58-18 10-20 30-26 48-16 20 12 44 14 62 8 26-10 30 26 60 30 26 4 34-20 60-16 30 4 40 34 72 30V0H0z" fill="#7fe0e0" />
  <path d="M0 144c22 12 40 2 50-18 12-22 34-28 54-16 20 10 40 12 58 4 30-12 36 24 64 30 26 4 34-20 62-16 28 4 40 32 72 28V0H0z" fill="#ffeec4" /><path d="M0 136c20 10 34 0 44-18 14-24 38-28 60-14 18 10 38 10 56 2 34-14 42 24 68 30 26 4 34-20 62-16 28 4 40 30 70 26V0H0z" fill="#a9d78c" />
  <path d="M0 0h360v44c-30-8-46 10-74 6s-40-22-70-12-44 6-70-2-50 14-78 10S30 34 0 48z" fill="#c9bfae" /><path d="M20 22l16-16 16 18zM92 24l18-20 20 20zM182 20l18-16 18 18zM268 28l20-22 20 24zM326 24l14-16 14 16z" fill="#e2dacb" />
  <g stroke="#86bd6c" strokeWidth="3" fill="none" strokeLinecap="round"><path d="M176 62q26-8 48 4M180 72q24-6 44 4M252 74q30-4 50 10M256 84q26-2 44 10M20 74q20-10 40-4M22 84q18-8 34-4" /></g>
  <g fill="#ffd93b"><circle cx="190" cy="66" r="2.600" /><circle cx="204" cy="65" r="2.600" /><circle cx="216" cy="70" r="2.600" /><circle cx="268" cy="79" r="2.600" /><circle cx="282" cy="83" r="2.600" /><circle cx="294" cy="90" r="2.600" /><circle cx="34" cy="78" r="2.600" /><circle cx="48" cy="77" r="2.600" /></g>
  <g fill="none" strokeLinecap="round" strokeLinejoin="round"><path d="M14 118c22 2 24-34 54-38s50 14 74 14 36-12 56 2 22 24 46 26 34-18 58-12 26 24 44 24" stroke="#fff" strokeWidth="10" /><path d="M14 118c22 2 24-34 54-38s50 14 74 14 36-12 56 2 22 24 46 26 34-18 58-12 26 24 44 24" stroke="#e2bfa0" strokeWidth="1.800" strokeDasharray="5 6" /></g>
  <g><path d="M98 66h11v12H98zM168 60h10v13h-10z" fill="#ffb39a" /><path d="M112 58h10v14h-10zM164 82h11v9h-11z" fill="#fff4e0" /><path d="M104 86h12v9h-12z" fill="#ffe3a8" /><path d="M96 66l7.500-6 7.500 6zM110 58l7-6 7 6zM166 60l7-6 7 6zM162 82l7.500-6 7.500 6zM102 86l8-6 8 6z" fill="#e0784a" /></g>
  <g fill="#4f9f56"><path d="M236 92l4-18 4 18zM316 92l4-18 4 18zM326 98l3-14 3 14zM80 62l3-14 3 14z" /></g>
  <path d="M336 146h14v18h-14z" fill="#eacb9a" /><path d="M334 142h4v4h3v-4h4v4h3v-4h4v7h-18z" fill="#f6dfb6" />
  <g><path d="M96 166l12-22v22z" fill="#fff" /><path d="M94 166l-8-15v15z" fill="#ff8f7a" /><path d="M82 168h30l-5 7H87zM210 192h22l-4 6h-14z" fill="#e8636f" /><path d="M221 190l9-17v17z" fill="#fff" /></g>
  <path d="M20 190q6-5 12 0t12 0M140 180q6-5 12 0t12 0M270 186q6-5 12 0t12 0M60 212q6-5 12 0t12 0M300 208q6-5 12 0t12 0M176 214q6-5 12 0t12 0" stroke="#fff" strokeWidth="2.200" fill="none" strokeLinecap="round" />
</svg>;

/** Lantern Bay from above: stone peaks in the mist, a green valley with a round pond, towers in evening colors, and the harbor with its island. */
const Asia = (): ReactNode => <svg viewBox="0 0 360 226" aria-hidden="true">
  <rect width="360" height="226" fill="#f8e3ee" />
  <path d="M0 0h112c10 40-4 78 14 112 12 26 40 60 34 114H0z" fill="#bfe3b0" /><path d="M0 0h100c4 34-12 74-42 92-20 10-42 8-58 4z" fill="#a5d6bd" />
  <path d="M6 84V44q8-16 16 0v40zM28 78V26q9-18 18 0v52zM54 82V40q8-15 16 0v42zM78 62V28q7-13 14 0v34z" fill="#6fa893" /><path d="M6 50q8-22 16 0l-4 6-5-4zM28 32q9-24 18 0l-5 7-5-5zM54 46q8-21 16 0l-5 6-5-4zM78 34q7-19 14 0l-4 6-5-5z" fill="#4f9f6a" /><path d="M0 70q14-9 28 0t28 0 28 0M10 86q14-8 28 0t28 0" stroke="#fff" strokeWidth="6" fill="none" strokeLinecap="round" opacity=".8" />
  <ellipse cx="62" cy="152" rx="22" ry="12" fill="#8fdcf2" /><path d="M46 150q16-13 32 0" stroke="#e0504a" strokeWidth="4" fill="none" strokeLinecap="round" /><path d="M16 178h50M10 190h62M18 202h50" stroke="#a3cf90" strokeWidth="5" strokeLinecap="round" /><g fill="#ffb3d1"><circle cx="30" cy="132" r="9" /><circle cx="42" cy="138" r="7" /><circle cx="112" cy="152" r="8" /><circle cx="102" cy="160" r="6" /></g>
  <path d="M292 0c-14 34 2 54-10 82-10 24-38 30-34 58 4 26-26 40-60 48-20 4-26 20-26 38h198V0z" fill="#7fd6ec" /><path d="M306 0c-12 36 0 58-12 86-10 22-32 32-30 58 2 28-30 44-62 52-14 4-18 16-18 30h176V0z" fill="#58c0e4" />
  <path d="M284 180c2-22 22-40 44-36 20 2 34 14 32 34-2 18-26 24-44 22-20-2-32-6-32-20z" fill="#ffeec4" /><path d="M290 178c4-18 20-32 40-28 16 4 26 12 26 26-4 14-24 18-40 16-16 0-26-4-26-14z" fill="#8fce80" />
  <rect x="128" y="34" width="13" height="30" rx="3" fill="#f7a8cf" /><path d="M131 40h7M131 47h7M131 54h7" stroke="#fff" strokeWidth="2" opacity=".75" /><rect x="144" y="22" width="12" height="42" rx="3" fill="#c9a6f2" /><path d="M147 28h6M147 35h6M147 42h6" stroke="#fff" strokeWidth="2" opacity=".75" /><rect x="178" y="30" width="12" height="36" rx="3" fill="#9fc4f7" /><path d="M181 36h6M181 43h6M181 50h6" stroke="#fff" strokeWidth="2" opacity=".75" /><rect x="194" y="20" width="14" height="46" rx="3" fill="#f7a8cf" /><path d="M197 26h8M197 33h8M197 40h8" stroke="#fff" strokeWidth="2" opacity=".75" /><rect x="212" y="38" width="12" height="30" rx="3" fill="#ffd08a" /><path d="M215 44h6M215 51h6M215 58h6" stroke="#fff" strokeWidth="2" opacity=".75" /><rect x="228" y="18" width="12" height="48" rx="3" fill="#9fc4f7" /><path d="M231 24h6M231 31h6M231 38h6" stroke="#fff" strokeWidth="2" opacity=".75" /><rect x="244" y="32" width="11" height="34" rx="3" fill="#c9a6f2" /><path d="M247 38h5M247 45h5M247 52h5" stroke="#fff" strokeWidth="2" opacity=".75" /><rect x="142" y="112" width="13" height="28" rx="3" fill="#ffd08a" /><path d="M145 118h7M145 125h7M145 132h7" stroke="#fff" strokeWidth="2" opacity=".75" /><rect x="158" y="104" width="12" height="36" rx="3" fill="#9fc4f7" /><path d="M161 110h6M161 117h6M161 124h6" stroke="#fff" strokeWidth="2" opacity=".75" /><rect x="234" y="112" width="13" height="30" rx="3" fill="#f7a8cf" /><path d="M237 118h7M237 125h7M237 132h7" stroke="#fff" strokeWidth="2" opacity=".75" />
  <g fill="none" strokeLinecap="round" strokeLinejoin="round"><path d="M46 50C40 88 62 116 92 118S132 72 164 74 172 134 206 140 236 86 266 84" stroke="#fff" strokeWidth="11" /><path d="M46 50C40 88 62 116 92 118S132 72 164 74 172 134 206 140 236 86 266 84" stroke="#e9b3d0" strokeWidth="1.800" strokeDasharray="5 6" /><path d="M274 96C296 106 316 120 318 144" stroke="#fff" strokeWidth="2.600" strokeDasharray="2 7" /></g>
  <g><path d="M300 60h32l-6 9h-20z" fill="#e8636f" /><path d="M314 58V34q16 6 15 24zM311 58V38q-10 6-10 20z" fill="#ffcf6a" /><path d="M222 196h26l-5 8h-16z" fill="#2f9c7a" /><path d="M227 188h15v8h-15z" fill="#fff" /></g>
  <path d="M326 24q6-5 12 0t12 0M322 96q6-5 12 0t12 0M252 206q6-5 12 0t12 0M206 216q6-5 12 0t12 0M330 212q6-5 12 0t12 0" stroke="#fff" strokeWidth="2.200" fill="none" strokeLinecap="round" />
</svg>;

/** Montana from above: snowy peaks and a ski run, the village in the pines, a river with a ranch, colored springs, and a wide golden valley. */
const Montana = (): ReactNode => <svg viewBox="0 0 360 226" aria-hidden="true">
  <rect width="360" height="226" fill="#cfe6b4" /><path d="M0 0h360v44q-60 22-120 8T120 46 0 70z" fill="#cfe4fb" /><path d="M262 110q50-26 98-16v132H250q-20-60 12-116z" fill="#f0d998" /><path d="M282 176q30-10 60 0M272 196q36-10 70 0" stroke="#e0c178" strokeWidth="5" fill="none" strokeLinecap="round" />
  <path d="M-8 96L46 10l34 52 20-26 44 48-30 14z" fill="#8c9bcc" /><path d="M46 10l34 52-12 2-10-12-10 12-14-10-12 4z" fill="#fff" /><path d="M100 36l18 20-9 2-9-8-10 8-5-3z" fill="#fff" /><path d="M170 58l34-46 22 30 14-16 34 40z" fill="#a5b2da" /><path d="M204 12l16 22-9 4-8-8-10 8-5-4zM240 26l15 18-8 2-7-7-7 5-5-5z" fill="#fff" /><path d="M284 62l28-38 40 46z" fill="#a5b2da" /><path d="M312 24l15 18-9 3-7-7-9 6-5-3z" fill="#fff" />
  <path d="M50 34q-12 20 2 34t0 32" stroke="#fff" strokeWidth="7" fill="none" strokeLinecap="round" /><path d="M74 58L104 96" stroke="#7a86a3" strokeWidth="1.600" /><g fill="#ff5a92"><rect x="80" y="66" width="7" height="6" rx="2" /><rect x="93" y="83" width="7" height="6" rx="2" /></g>
  <path d="M150 226c-4-30 20-34 18-56s34-18 48-32 6-30 32-34" stroke="#62c1e8" strokeWidth="12" fill="none" strokeLinecap="round" /><path d="M150 220c-2-24 20-32 18-50s34-18 48-32" stroke="#fff" strokeWidth="1.800" fill="none" strokeDasharray="7 9" strokeLinecap="round" />
  <ellipse cx="268" cy="112" rx="20" ry="11" fill="#f08a3c" /><ellipse cx="268" cy="112" rx="15" ry="8" fill="#ffd95e" /><ellipse cx="268" cy="112" rx="10" ry="5" fill="#2fb6d0" /><path d="M212 74q-4-12 0-24M217 74V44M222 74q4-12 0-24" stroke="#fff" strokeWidth="4" fill="none" strokeLinecap="round" />
  <g fill="none" strokeLinecap="round" strokeLinejoin="round"><path d="M48 66C56 100 88 92 116 104S140 154 180 158 206 100 240 92 278 138 310 142M116 104C96 124 84 150 84 176" stroke="#fff" strokeWidth="11" /><path d="M48 66C56 100 88 92 116 104S140 154 180 158 206 100 240 92 278 138 310 142M116 104C96 124 84 150 84 176" stroke="#c9b8a0" strokeWidth="1.800" strokeDasharray="5 6" /></g>
  <path d="M18 118l5.2 -14.3 5.2 14.3zM30 124l4.4 -12.1 4.4 12.1zM8 136l4.8 -13.2 4.8 13.2zM26 146l5.2 -14.3 5.2 14.3zM44 132l4 -11 4 11zM128 146l4.8 -13.2 4.8 13.2zM140 152l4 -11 4 11zM146 64l4.8 -13.2 4.8 13.2zM158 70l4 -11 4 11zM170 60l4.4 -12.1 4.4 12.1zM40 204l5.2 -14.3 5.2 14.3zM54 212l4 -11 4 11zM126 206l5.2 -14.3 5.2 14.3zM140 212l4.4 -12.1 4.4 12.1zM236 206l4.8 -13.2 4.8 13.2zM250 212l4 -11 4 11zM290 64l4.4 -12.1 4.4 12.1zM302 58l5.2 -14.3 5.2 14.3zM338 196l4.8 -13.2 4.8 13.2zM326 204l4 -11 4 11z" fill="#4a9468" /><g fill="#6b4632"><ellipse cx="280" cy="184" rx="7" ry="4.500" /><ellipse cx="296" cy="190" rx="7" ry="4.500" /><ellipse cx="336" cy="172" rx="6" ry="4" /></g>
</svg>;
