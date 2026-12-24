import { useEffect, useState, type ReactNode } from 'react';
import { sfx } from '../../audio/sfx';
import { DRINKS, drinkOf, EMPTY, openToppings, priceOf, SIZES, TREATS, treatOf, type Order } from '../../game/cafe';
import type { MenuCtl } from '../../places/cafe';
import { useSave } from '../../store';
import { Pic, type SheetProps } from '../App';
import { cupArt, toppingArt, treatArt } from '../art/cafe';
import './cafe.css';

export const Draw = ({ s }: { s: string }): ReactNode => <svg className="draw" viewBox="0 0 32 32" aria-hidden="true" dangerouslySetInnerHTML={{ __html: s }} />;
/** The menu in pictures: a drink made her way, a treat, or both. */
export default function CafeMenu({ close, props }: SheetProps): ReactNode {
  const ctl = props as MenuCtl | undefined; const save = useSave(); const [o, setO] = useState<Order>({ ...EMPTY, size: 'm' }); const [tab, setTab] = useState<'drink' | 'treat'>('drink');
  useEffect(() => { if (!ctl) close(); }, [ctl, close]);
  const put = (x: Partial<Order>): void => { sfx.pop(); setO({ ...o, ...x }); }; const d = o.drink ? drinkOf(o.drink) : null; const t = o.treat ? treatOf(o.treat) : null; const some = !!(d || t); const price = save.free ? 0 : priceOf(o);
  return <div className="cafe-sheet">
    <div className="cafe-tabs" role="tablist">
      <button role="tab" aria-selected={tab === 'drink'} onClick={() => { sfx.tap(); setTab('drink'); }}><Draw s={cupArt({ ...o, size: 'l', drink: o.drink || 'latte' })} /><b>Drinks</b></button>
      <button role="tab" aria-selected={tab === 'treat'} onClick={() => { sfx.tap(); setTab('treat'); }}><Draw s={treatArt(o.treat || 'donut', o.col)} /><b>Treats</b></button>
    </div>
    <div className="opts">
      {tab === 'drink' ? <>
        <div className="grid">{DRINKS.map((x) => <button key={x.id} aria-pressed={o.drink === x.id} onClick={() => (o.drink === x.id ? (sfx.undo(), setO({ ...o, drink: '', top: '' })) : put({ drink: x.id, top: o.top === 'heart' || o.top === 'leaf' || o.top === 'cat' ? '' : o.top }))}><Draw s={cupArt({ size: 'l', drink: x.id, top: '' })} /><span>{x.name}</span></button>)}</div>
        {d && <><h3>On top</h3><div className="cafe-row">{openToppings(2).filter((x) => !x.odd && (!x.art || d.hot)).map((x) => <button key={x.id} aria-label={x.name} title={x.name} aria-pressed={(o.top || 'none') === x.id} onClick={() => put({ top: x.id })}><Draw s={toppingArt(x.id, d.id)} /></button>)}</div>
          <h3>Size</h3><div className="cafe-row">{SIZES.map((x) => <button key={x.id} aria-label={x.name} title={x.name} aria-pressed={o.size === x.id} onClick={() => put({ size: x.id })}><Draw s={cupArt({ size: x.id, drink: d.id, top: '' })} /></button>)}</div></>}
      </> : <>
        <div className="grid three">{TREATS.map((x) => <button key={x.id} aria-pressed={o.treat === x.id} onClick={() => (o.treat === x.id ? (sfx.undo(), setO({ ...o, treat: '', col: 0 })) : put({ treat: x.id, col: 0 }))}><Draw s={treatArt(x.id, o.treat === x.id ? o.col : 0)} /><span>{x.name}</span></button>)}</div>
        {t && <><h3>Color</h3><div className="dots">{t.cols.map((c, i) => <button key={i} aria-label={`Color ${i + 1}`} aria-pressed={o.col === i} style={{ background: c[0] }} onClick={() => put({ col: i })} />)}</div></>}
      </>}
    </div>
    <div className="cafe-foot">
      <div className="cafe-pick" aria-live="polite">{d && <Draw s={cupArt(o)} />}{t && <Draw s={treatArt(o.treat, o.col)} />}{!some && <span>Pick something yummy</span>}</div>
      <button className="done" disabled={!some} onClick={() => { ctl?.order(o); close(); }}>Order{some && price > 0 && <> <Pic n="coin" />{price}</>}</button>
    </div>
  </div>;
}
