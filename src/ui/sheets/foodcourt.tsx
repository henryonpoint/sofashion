import { useEffect, useSyncExternalStore, type ReactNode } from 'react';
import { sfx } from '../../audio/sfx';
import { GUESTS, LAYERS, LOOKS, TALLEST, type Layer } from '../../game/burger';
import type { FoodGame, JobGame, OrderGame } from '../../places/mallup';
import { useSave } from '../../store';
import { MENU } from '../../view/food';
import { Pic, type SheetProps } from '../App';
import './mall.css';

/** The panels of the food court: choosing what goes on the tray, and helping out at the burger counter. */
export default function FoodCourt({ close, props }: SheetProps): ReactNode {
  const g = props as FoodGame | undefined; useEffect(() => { if (!g) close(); return () => g?.stop(); }, [g, close]); if (!g) return null;
  return g.game === 'order' ? <Order g={g} close={close} /> : <Job g={g} close={close} />;
}
function Order({ g, close }: { g: OrderGame; close: () => void }): ReactNode {
  const s = useSyncExternalStore(g.s.sub, g.s.get); const save = useSave(); const list = MENU[g.counter]; const sum = s.on.reduce((n, i) => n + list[i]!.price, 0); const poor = !save.free && sum > save.coins;
  return <><h2>What would you like?</h2><div className="ml-mid"><div className="ml-food">{list.map((d, i) => <button key={d.id} aria-label={d.name} disabled={s.on.length > 2} onClick={() => g.add(i)}><Pic n={d.pic} /><b>{d.price && !save.free ? <><Pic n="coin" />{d.price}</> : 'Free'}</b></button>)}</div></div>
    <div className="row"><button className="soft" disabled={!s.on.length} onClick={() => g.back()}>Undo</button><button className="done" disabled={!s.on.length || poor} onClick={() => { g.take(); close(); }}>{poor ? 'Too much' : 'Take it'}{sum > 0 && !save.free ? ` · ${sum}` : ''}</button></div></>;
}
/** One layer drawn flat, `y` from the top of a 32-wide picture. */
const slab = (k: Layer, y: number, key: number): ReactNode => { const c = LOOKS[k].c; return <g key={key} fill={c}>{k === 'lettuce' ? <path d={`M2 ${y}h28l-2 3-3-1.500-3 1.800-3-1.800-3 1.800-3-1.800-3 1.800-3-1.800-3 1.500z`} /> : k === 'cheese' ? <path d={`M3 ${y}h26l-6 2-5 2-5-2z`} /> : k === 'tomato' ? <><rect x="3.500" y={y} width="12" height="3" rx="1.200" /><rect x="16.500" y={y} width="12" height="3" rx="1.200" /></> : k === 'egg' ? <><rect x="2.500" y={y} width="27" height="3" rx="1.500" stroke="#e8d9c0" strokeWidth=".5" /><ellipse cx="17" cy={y + 1.2} rx="4.500" ry="1.800" fill="#ffb52e" /></> : k === 'onion' ? <g fill="none" stroke={c} strokeWidth="1.400"><ellipse cx="9" cy={y + 1.5} rx="5" ry="1.300" /><ellipse cx="22" cy={y + 1.5} rx="5" ry="1.300" /></g> : k === 'sauce' ? <path d={`M4 ${y}h24v2q-1 2.500-2 0h-7q-1 3.500-2.500 0H9q-1 2.500-2 0H4z`} /> : k === 'pickle' ? <><rect x="5" y={y} width="6" height="2.600" rx="1.200" /><rect x="13" y={y} width="6" height="2.600" rx="1.200" /><rect x="21" y={y} width="6" height="2.600" rx="1.200" /></> : <rect x="3" y={y} width="26" height="4.200" rx="2" />}</g>; };
const Want = ({ l }: { l: Layer[] }): ReactNode => <svg viewBox="1 1 30 29" role="img" aria-label={l.map((k) => LOOKS[k].name).join(', ')}><path d={`M3 ${24 - l.length * 3.4}c0-6 5-8 13-8s13 2 13 8z`} fill="#eeb267" />{l.map((k, i) => slab(k, 23.6 - (i + 1) * 3.4, i))}<path d="M3 24h26c0 4-2 5-5 5H8c-3 0-5-1-5-5z" fill="#eeb267" /></svg>;
const Hearts = ({ n }: { n: number }): ReactNode => <span className="ml-hearts" role="img" aria-label={`${n} of 3 hearts`}>{[0, 1, 2].map((i) => <i key={i} className={i < n ? 'on' : ''}><Pic n="heart" /></i>)}</span>;
function Job({ g, close }: { g: JobGame; close: () => void }): ReactNode {
  const s = useSyncExternalStore(g.s.sub, g.s.get);
  if (s.phase === 'end' && s.won) return <><h2>Great work!</h2><div className="ml-mid">{s.hearts.map((n, i) => <Hearts key={i} n={n} />)}<div className="ml-prize"><Pic n="coin" /><b>{s.won.coins}</b><Pic n="star" /><b>{s.won.stars}</b></div></div><div className="row"><button className="done" onClick={() => { sfx.tap(); g.again(); }}>Again</button><button className="soft" onClick={() => { sfx.tap(); close(); }}>All done</button></div></>;
  const off = s.phase !== 'make';
  return <><h2>{`Burger ${s.round + 1} of ${GUESTS}`}</h2><div className="ml-mid"><div className="ml-order"><div className="ml-card"><Want l={s.want} /></div>{off && <Hearts n={s.hearts.at(-1) ?? 0} />}</div>
    <div className="ml-bits">{LAYERS.map((k) => <button key={k} aria-label={LOOKS[k].name} disabled={off || s.made.length >= TALLEST} onClick={() => g.add(k)}><svg viewBox="1 4.5 30 10">{slab(k, 8, 0)}</svg></button>)}</div></div>
    <div className="row"><button className="soft" disabled={off || !s.made.length} onClick={() => g.undo()}>Undo</button><button className="done" disabled={off || !s.made.length} onClick={() => g.serve()}>Serve it</button></div></>;
}
