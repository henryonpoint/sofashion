import { useEffect, useSyncExternalStore, type ReactNode } from 'react';
import { sfx } from '../../audio/sfx';
import { JOB_PAY, SHELVES, sum, toFind } from '../../game/market';
import { ingredient } from '../../game/pantry';
import { store } from '../../store';
import type { ShopCtl, ShopState } from '../../world/shopping';
import { Pic, type SheetProps } from '../App';
import './basket.css';

const none: ShopState = { mode: 'shelf', shelf: '', cart: [], list: [], phase: 'scan', n: 0, job: [], at: 0, coins: 0 };
/** Shopping: the finger takes things from the shelf in the picture above. Here are the list, the cart, the sum and the way on. */
export default function BasketSheet({ close, props }: SheetProps): ReactNode {
  const ctl = props as ShopCtl | undefined; const s = useSyncExternalStore(ctl?.sub ?? (() => () => {}), ctl?.get ?? (() => none)); const me = useSyncExternalStore(store.sub, store.get);
  useEffect(() => { if (!ctl) { close(); return; } ctl.onClose(close); return () => ctl.stop(); }, [ctl, close]); if (!ctl) return null;
  const need = toFind(s.list, s.cart, me.pantry); const total = sum(ctl.store, s.cart, me.free); const short = me.free ? 0 : Math.max(0, total - me.coins); const kinds = [...new Set(s.cart)]; const name = (id: string): string => ingredient(id)?.name ?? id;
  const price = (n: number): ReactNode => (me.free ? null : <span className="sum"><b>{n}</b><Pic n="coin" /></span>);
  const chips = <div className="chips">{kinds.map((id) => { const n = s.cart.filter((x) => x === id).length; return <button key={id} aria-label={`Put back ${name(id)}`} onClick={() => ctl.back(s.cart.lastIndexOf(id))}><Pic n={`i-${id}`} />{n > 1 && <b>{n}</b>}<i aria-hidden="true">×</i></button>; })}</div>;
  const list = s.list.length > 0 && <div className="chips list" aria-label="Your list">{s.list.map((id) => <span key={id} title={name(id)} className={need.includes(id) ? '' : 'ok'}><Pic n={`i-${id}`} /></span>)}</div>;
  const all = need.length > 0 && <button className="all" onClick={() => ctl.all()}><Pic n="k-sparkle" />Everything on my list</button>;
  if (s.mode === 'job') { const over = s.at >= s.job.length; return <div className="basket"><h3>{over ? 'All stocked' : 'Drop each thing in its box'}</h3><div className="steps">{s.job.map((id, i) => <span key={i} className={i < s.at ? 'ok' : i === s.at ? 'now' : ''}>{i < s.at ? <Pic n={`i-${id}`} /> : null}</span>)}</div>{over ? <><p className="won">+{JOB_PAY}<Pic n="coin" /></p><div className="foot"><button className="soft" onClick={() => ctl.job()}>Again</button><button className="done" onClick={() => { sfx.pick(); close(); }}>Done</button></div></> : null}</div>; }
  if (s.mode === 'done') return <div className="basket"><h3>All packed</h3><div className="big"><Pic n="gs-bag" /></div><div className="foot">{me.errand && <button className="soft" onClick={() => { sfx.tap(); close(); }}>Stay a while</button>}{me.errand ? <button className="done" onClick={() => { ctl.home(); close(); }}><Pic n={`r-${me.errand.recipe}`} />Home to cook</button> : <button className="done" onClick={() => { sfx.pick(); close(); }}>Done</button>}</div></div>;
  if (s.mode === 'till') return <div className="basket"><h3>{s.phase === 'scan' ? 'Beep, beep' : short ? `${short} more ${short === 1 ? 'coin' : 'coins'} needed` : 'Ready to pay'}<span className="gap" />{price(sum(ctl.store, s.cart.slice(0, s.phase === 'scan' ? s.n : s.cart.length), me.free))}</h3>
    {s.phase === 'pay' && short > 0 && <p className="tip">Tap a thing to put it back.</p>}{s.phase === 'pay' ? chips : <div className="chips">{s.cart.slice(0, s.n).map((id, i) => <span key={i}><Pic n={`i-${id}`} /></span>)}</div>}
    {s.phase === 'pay' && <div className="foot">{short > 0 && ctl.store === 'grocery' && <button className="soft" onClick={() => ctl.job()}><Pic n="gs-stock" />Earn coins</button>}<button className="done" disabled={short > 0} onClick={() => ctl.pay()}>{me.free ? 'Take it home' : <>Pay {total}<Pic n="coin" /></>}</button></div>}</div>;
  if (s.mode === 'cart') return <div className="basket"><h3>My cart<span className="gap" />{kinds.length > 0 && price(total)}</h3>{list}{all}{kinds.length ? chips : s.list.length ? null : <p className="tip">Nothing in it yet. Tap a shelf to fill it.</p>}{kinds.length > 0 && <div className="foot"><button className="done" onClick={() => ctl.till()}><Pic n="gs-till" />Check out</button></div>}</div>;
  const sh = SHELVES[ctl.store].find((x) => x.id === s.shelf);
  return <div className="basket">
    <div className="aisle"><button className="turn" aria-label="Shelf before" onClick={() => ctl.step(-1)}>‹</button><h3 style={{ background: sh?.col }}>{sh?.name}</h3><button className="turn" aria-label="Next shelf" onClick={() => ctl.step(1)}>›</button></div>
    {list}
    {all}
    {kinds.length > 0 && <div className="roomy">{chips}</div>}
    <div className="foot">{ctl.store === 'market' && <button className="soft" onClick={() => ctl.taste()}><Pic n="yum" />Taste</button>}<span className="incart" aria-label="Your cart"><Pic n={ctl.store === 'market' ? 'gs-basket' : 'gs-cart'} /><b>{me.free ? s.cart.length : total}</b>{!me.free && <Pic n="coin" />}</span>{s.cart.length > 0 && <button className="soft go" aria-label="Check out" onClick={() => ctl.till()}><Pic n="gs-till" /></button>}<button className="done" onClick={() => { sfx.pick(); close(); }}>Done</button></div>
  </div>;
}
