import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { sfx } from '../../audio/sfx';
import { atHome, basket, MORE, offer, pages, REGIONS, tintOf } from '../../game/kitchen';
import { amount, canCook, ingredient, isStaple, missing, RECIPES, recipe, type Recipe } from '../../game/pantry';
import { useSave } from '../../store';
import type { BookCtl } from '../../world/kitchen';
import { Pic, type SheetProps } from '../App';
import './recipes.css';

const Hats = ({ n }: { n: number }): ReactNode => <span className="kt-hats" role="img" aria-label={`${n} of 3 hats`}>{[1, 2, 3].map((i) => <i key={i} className={i <= n ? 'on' : ''}><Pic n="kt-hat" /></i>)}</span>;
/** The dish that stands for a part of the world. */
const FACE: Record<typeof REGIONS[number]['id'], string> = { europe: 'margherita', americas: 'tacos', africa: 'jollof', 'middle-east': 'shakshuka', asia: 'ramen', oceania: 'pavlova' };
const tint = (r: Recipe): CSSProperties => ({ '--tint': tintOf(r.region) }) as CSSProperties;

/** The recipe book: all dishes as pictures, one dish with what it needs, and what is in the fridge. */
export default function Recipes({ close, props }: SheetProps): ReactNode {
  const ctl = props as (BookCtl & { food?: boolean }) | undefined; const s = useSave(); const [id, setId] = useState(ctl?.at ?? ''); const [food, setFood] = useState(!!ctl?.food); const [region, setRegion] = useState(''); const [now, setNow] = useState(false); const [by, setBy] = useState(''); const top = useRef<HTMLDivElement>(null); const seen = useRef(0);
  useEffect(() => { if (!ctl) close(); }, [ctl, close]); useEffect(() => { top.current?.scrollTo(0, id ? 0 : seen.current); }, [id, food]); if (!ctl) return null;
  const one = id ? recipe(id) : undefined; const show = (r: Recipe): void => { sfx.pop(); seen.current = top.current?.scrollTop ?? 0; setId(r.id); };
  if (one) return <Page key={one.id} r={one} ctl={ctl} close={close} back={() => { sfx.tap(); setId(''); }} ideas={() => { sfx.pop(); setId(''); setFood(false); setBy(''); setRegion(''); setNow(true); }} />;
  const list = pages(s.pantry, { region, now, with: by, done: s.done }); const done = RECIPES.filter((r) => s.cooked[r.id]).length; const mine = atHome(s.pantry);
  return <div className="kt-book">
    <div className="kt-tabs" role="tablist">
      <button role="tab" aria-selected={!food} onClick={() => { sfx.tap(); setFood(false); }}><Pic n="kt-book" /><b>Recipes</b><em>{done}/{RECIPES.length}</em></button>
      <button role="tab" aria-selected={food} onClick={() => { sfx.tap(); setFood(true); }}><Pic n="kt-fridge" /><b>My food</b></button>
    </div>
    {!food && <div className="subs kt-subs">
      {by && <button aria-pressed="true" onClick={() => { sfx.undo(); setBy(''); }}><Pic n={`i-${by}`} />{ingredient(by)?.name}</button>}
      <button aria-pressed={now} onClick={() => { sfx.tap(); setNow(!now); }}><Pic n="check" />Can make now</button>
      <button aria-pressed={!region && !now && !by} onClick={() => { sfx.tap(); setRegion(''); setNow(false); setBy(''); }}>All</button>
      {REGIONS.map((r) => <button key={r.id} aria-pressed={region === r.id} onClick={() => { sfx.tap(); setRegion(region === r.id ? '' : r.id); }}><i style={{ background: r.tint }}><Pic n={`r-${FACE[r.id]}`} /></i>{r.name}</button>)}
    </div>}
    <div className="opts" ref={top}>
      {food ? (mine.length ? <div className="kt-food">{mine.map(({ id: i, n }) => <button key={i} onClick={() => { sfx.pop(); setBy(i); setNow(false); setRegion(''); setFood(false); }}><Pic n={`i-${i}`} /><span>{ingredient(i)?.name}</span><em>{n}</em></button>)}</div> : <div className="kt-none"><Pic n="kt-fridge" /><b>All empty</b><button className="done" onClick={() => { sfx.pop(); setFood(false); }}><Pic n="kt-book" />Pick a recipe</button></div>)
        : list.length ? <div className="kt-cards">{list.map((r) => { const lack = missing(s.pantry, r.needs).length; const n = s.cooked[r.id] ?? 0; return <button key={r.id} style={tint(r)} className={lack ? '' : 'can'} aria-label={`${r.name}, ${r.from}${lack ? `, ${lack} missing` : ', ready to cook'}${n ? `, cooked ${n} times` : ''}`} onClick={() => show(r)}>
          <span className="kt-dish"><Pic n={`r-${r.id}`} /></span>{!lack && <span className="kt-ok"><Pic n="check" /></span>}{n > 0 && <span className="kt-n"><Pic n="kt-eat" />{n}</span>}<b>{r.name}</b><small>{r.from}</small><Hats n={r.level} />
        </button>; })}</div> : <div className="kt-none"><Pic n="kt-bag" /><b>Nothing here yet</b><button className="done" onClick={() => { sfx.pop(); setNow(false); setBy(''); setRegion(''); }}><Pic n="kt-book" />See all</button></div>}
    </div>
  </div>;
}

/** One dish. */
function Page({ r, ctl, close, back, ideas }: { r: Recipe; ctl: BookCtl; close: () => void; back: () => void; ideas: () => void }): ReactNode {
  const s = useSave(); const [more, setMore] = useState<Record<string, number>>({}); const [add, setAdd] = useState(false); const [shake, setShake] = useState(''); const lack = missing(s.pantry, r.needs); const ready = canCook(s.pantry, r); const list = basket(s.pantry, r, more); const o = offer(s, list); const n = s.cooked[r.id] ?? 0; const coming = ctl.coming(); const cost = (c: number): ReactNode => (s.free ? <>Free</> : <><Pic n="coin" />{c}</>);
  const step = (id: string, d: number): void => { const v = Math.max(0, Math.min(MORE, (more[id] ?? 0) + d)); if (v === (more[id] ?? 0)) return; if (d > 0) sfx.pop(); else sfx.undo(); setMore({ ...more, [id]: v }); };
  const poor = !ready && !o.canRun; const no = (k: string): void => { sfx.undo(); setShake(''); requestAnimationFrame(() => setShake(k)); };
  return <div className="kt-page" style={tint(r)}>
    <div className="opts">
      <div className="kt-hero"><button className="round kt-back" aria-label="All recipes" onClick={back}><Pic n="kt-book" /></button><Pic n={`r-${r.id}`} /><div><h2>{r.name}</h2><p>{r.from}</p><Hats n={r.level} />{n > 0 && <em><Pic n="kt-eat" />Cooked {n}×</em>}</div></div>
      <div className="kt-needs">{r.needs.map((id) => { const no = lack.includes(id); const x = more[id] ?? 0; const have = amount(s.pantry, id); return <div key={id} className={no ? 'no' : ''} role="img" aria-label={`${ingredient(id)?.name}, ${no ? 'missing' : 'at home'}`}><Pic n={`i-${id}`} /><span>{ingredient(id)?.name}</span>{no ? <i className="kt-miss" /> : <i className="kt-have"><Pic n="check" /></i>}{!isStaple(id) && Number.isFinite(have) && have > 1 && <u>{have}</u>}
        {add && !isStaple(id) && <span className="kt-step"><button aria-label={`Less ${ingredient(id)?.name}`} disabled={!x} onClick={() => step(id, -1)}>−</button><b>{(no ? 1 : 0) + x}</b><button aria-label={`More ${ingredient(id)?.name}`} disabled={x >= MORE} onClick={() => step(id, 1)}>+</button></span>}</div>; })}</div>
      {!coming && <button className="kt-more" aria-pressed={add} onClick={() => { sfx.tap(); if (add) setMore({}); setAdd(!add); }}>{add ? 'Just what I need' : 'Add more'}</button>}
    </div>
    <div className="kt-foot">
      {coming ? <div className="kt-wait"><Pic n="kt-bike" /><b>On its way</b></div> : <>
        {ready && <button className="done kt-start" onClick={() => { sfx.pop(); close(); ctl.cook(r.id); }}><Pic n="kt-cook" />Cook</button>}
        {(!ready || list.length > 0) && <div className={ready ? 'kt-two low' : 'kt-two'}>
          {/* She may also go with too few coins: there is always something she can buy, or earn on the way. */}
          {!ready && <button className={`kt-way${o.canRun ? '' : ' far'}${shake === 'run' ? ' shake' : ''}`} onClick={() => { if (!o.canRun) { no('run'); return; } close(); ctl.run(r.id); }}><Pic n="kt-run" /><b>Run to the store</b><em>{cost(o.run)}</em><small>&nbsp;</small></button>}
          <button className={`kt-way${o.canBring ? '' : ' far'}${shake === 'bring' ? ' shake' : ''}`} onClick={() => { if (!o.canBring) { no('bring'); return; } if (ctl.deliver(r.id, list)) close(); }}><Pic n="kt-bike" /><b>Deliver</b><em>{cost(o.bring)}</em><small>{s.free ? <>&nbsp;</> : <><Pic n="coin" />{o.goods} + <Pic n="kt-bike" />{o.fee}</>}</small></button>
        </div>}
        {poor && <div className="kt-poor"><span className="kt-purse"><Pic n="coin" />{s.coins}</span><button onClick={ideas}><Pic n="check" />Can make now</button><button onClick={() => { sfx.pop(); close(); ctl.go('cafe'); }}><Pic n="coin" />Earn coins</button></div>}
      </>}
    </div>
  </div>;
}
