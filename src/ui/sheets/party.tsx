import { useMemo, useState, type ReactNode } from 'react';
import { sfx } from '../../audio/sfx';
import { HOLIDAYS } from '../../world/festive';
import { comingUp } from '../../game/holidays';
import { myHomes } from '../../game/homes';
import { firstPlan, fromPlan, guestsFrom, moveTo, priceOf, roomFor, theme, themesFor, toggle, toPlan, type FoodKind, type PartyPlan } from '../../game/party';
import { store, useSave } from '../../store';
import { Pic, type SheetProps } from '../App';
import { Guest } from '../PartyFace';
import './party.css';

let last: PartyPlan | null = null;
/** Plan a party. Everything is chosen already, so the big button is enough; every row can be changed with one tap. */
export default function PartySheet({ w, close, props }: SheetProps): ReactNode {
  const s = useSave(); const homes = myHomes(s); const here = homes.find((h) => h.id === (props as { home?: string } | undefined)?.home) ?? homes.find((h) => h.id === w.place?.def.id) ?? homes.find((h) => s.owned.at(-1) === `home:${h.id}`) ?? homes[0]!;
  const [p, set] = useState<PartyPlan>(() => { const old = last && homes.some((h) => h.id === last!.home) && last.home === here.id ? fromPlan(toPlan(last), s) : null; const q = old ?? firstPlan(s, here.id); const x = (props as { who?: string } | undefined)?.who; return !x || q.who.includes(x) || !guestsFrom(s).includes(x) ? q : { ...q, who: [x, ...q.who].slice(0, roomFor(q.home)) }; }); const [no, setNo] = useState(0);
  const change = (n: PartyPlan): void => { last = n; set(n); }; const t = theme(p.theme); const most = roomFor(p.home); const cost = priceOf(p, s.free); const coming = useMemo(() => comingUp(HOLIDAYS, new Date())[0]!, []); const cols = t.id === 'holiday' ? coming.palettes : t.cols;
  const cooked = Object.keys(s.cooked).length; const foods: [FoodKind, string, string][] = [...(cooked ? [['cooked', 'kt-hat', 'My cooking'] as [FoodKind, string, string]] : []), ['potluck', 'pt-potluck', 'Potluck'], ['snacks', 's-pizza', 'Snacks']]; const food = foods.some((f) => f[0] === p.food) ? p.food : 'potluck';
  const go = (): void => {
    const n = { ...p, food }; if (!n.who.length) { sfx.nope(); return; } if (cost > s.coins) { sfx.nope(); setNo(no + 1); return; }
    if (cost) { store.set({ coins: s.coins - cost }); sfx.coin(); } else sfx.pop(); last = null; store.set({ plan: toPlan(n) }); close(); w.busy = false; void w.go(n.home);
  };
  return <div className="pt-plan"><h2>Plan a party</h2>
    <div className="pt-rows">
      <div className="pt-row themes" role="group" aria-label="Kind of party">{themesFor(p.home).map((x) => <button key={x.id} aria-pressed={x.id === t.id} onClick={() => { sfx.tap(); change({ ...p, theme: x.id, col: 0 }); }}><i style={{ background: `linear-gradient(150deg, ${(x.id === 'holiday' ? coming.palettes : x.cols)[0]!.dots.slice(0, 2).join(', ')})` }}><Pic n={x.id === 'holiday' ? coming.pic : x.pic} /></i><b>{x.id === 'holiday' ? coming.name : x.name}</b>{!!s.parties[x.id] && <em aria-label="Given before"><Pic n="star" /></em>}</button>)}</div>
      <div className="pt-row who" role="group" aria-label={`Guests, up to ${most}`}><span className="pt-count"><b>{p.who.length}</b>/{most}</span>{guestsFrom(s).map((id) => { const on = p.who.includes(id); return <button key={id} aria-pressed={on} className={!on && p.who.length >= most ? 'full' : ''} onClick={() => { const n = toggle(p, id); if (n === p) sfx.nope(); else if (on) sfx.tap(); else sfx.pop(); change(n); }}><Guest id={id} size={54} name />{on && <em><Pic n="check" /></em>}</button>; })}</div>
      <div className="pt-row chips" role="group" aria-label="Food">{foods.map(([id, pic, name]) => <button key={id} aria-pressed={food === id} onClick={() => { sfx.tap(); change({ ...p, food: id }); }}><Pic n={pic} />{name}{id === 'snacks' && !s.free && <small>15<Pic n="coin" /></small>}</button>)}</div>
      <div className="pt-row chips" role="group" aria-label="Decorations"><button aria-pressed={!p.big} onClick={() => { sfx.tap(); change({ ...p, big: false }); }}><Pic n="pt-simple" />Simple</button><button aria-pressed={p.big} onClick={() => { sfx.tap(); change({ ...p, big: true }); }}><Pic n="pt-more" />Lots{!s.free && <small>{t.more}<Pic n="coin" /></small>}</button><span className="pt-cols">{cols.map((c, i) => <button key={c.id} aria-label={c.name} aria-pressed={p.col % cols.length === i} onClick={() => { sfx.tap(); change({ ...p, col: i }); }} style={{ background: `conic-gradient(${c.dots.map((d, k) => `${d} ${k * 120}deg ${(k + 1) * 120}deg`).join(', ')})` }} />)}</span></div>
      {homes.length > 1 && <div className="pt-row homes-in" role="group" aria-label="Where">{homes.map((h) => <button key={h.id} aria-pressed={h.id === p.home} onClick={() => { sfx.tap(); change(moveTo(p, h.id)); }}><i><Pic n={h.icon} /></i><b>{h.name}</b></button>)}</div>}
    </div>
    <div className="pt-go"><span className="pt-dress"><Pic n="hanger" />{t.dress}</span><button key={no} className={`done${no ? ' no' : ''}`} disabled={!p.who.length} onClick={go}><Pic n="pt-party" />{cost > s.coins ? <>{cost - s.coins}<Pic n="coin" />to go</> : <>Let’s party{cost > 0 && <small>{cost}<Pic n="coin" /></small>}</>}</button></div>
  </div>;
}
