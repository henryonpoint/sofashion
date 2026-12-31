import { useState, type ReactNode } from 'react';
import { sfx } from '../../audio/sfx';
import { GIFTS, got, open, PAGES, STAMPS, waiting } from '../../game/mt-passport';
import { store, useSave } from '../../store';
import { Pic, type SheetProps } from '../App';
import { WearThumb } from '../Thumb';
import './mt-passport.css';

/** The Montana passport: a page for each place, a picture stamp for each adventure, and small gifts along the way. */
export default function MtPassport({ close }: SheetProps): ReactNode {
  const { season } = useSave(); const [gift, setGift] = useState<{ wear: string; coins: number; how: 'wear' | 'coins' } | null>(null); const n = got(store.did); const next = waiting(store.did); const lawn = store.did('mt:lawn') || (season !== 'winter' && !store.did('mt:skate'));
  if (gift) return <><h2>For you!</h2><div className="mvpp-gift"><div className="big">{gift.how === 'wear' ? <WearThumb id={gift.wear} /> : <Pic n="coin" />}</div><p><Pic n="coin" />{gift.how === 'wear' ? gift.coins : gift.coins * 2}<Pic n="star" />2</p></div><div className="row"><button className="done" onClick={() => { sfx.pop(); setGift(null); }}>Thank you</button></div></>;
  return <><h2>Mountain passport</h2><div className="opts mvpp">
    <div className="bar" role="img" aria-label={`${n} of ${STAMPS.length} stamps`}><i style={{ width: `${n / STAMPS.length * 100}%` }} />{GIFTS.map((g) => { const did = store.did(`mt-gift:${g.n}`); return <button key={g.n} aria-label={`Gift for ${g.n} stamps`} className={`${did ? 'did' : ''}${next?.n === g.n ? ' now' : ''}`} style={{ left: `${g.n / STAMPS.length * 100}%` }} onClick={() => { if (next?.n !== g.n) { sfx.tap(); return; } const how = open(g); if (how) { sfx.star(); setGift({ wear: g.wear, coins: g.coins, how }); } }}><Pic n={did ? 'heart' : 'gift'} /></button>; })}</div>
    <div className="pages">{PAGES.map((p) => <section key={p.id} style={{ background: p.tint }} aria-label={p.name}><h3><Pic n={p.pic} />{p.name}</h3><div>{p.stamps.map((s, i) => { const on = store.did(`mt:${s.id}`); return <figure key={s.id} className={on ? 'on' : ''} style={{ '--t': `${(i * 37 % 7) - 3}deg` } as React.CSSProperties} aria-label={`${s.name}${on ? ', stamped' : ''}`}><i><Pic n={s.id === 'skate' && lawn ? 'mv-s-lawn' : `mv-s-${s.id}`} /></i><figcaption>{s.name}</figcaption></figure>; })}</div></section>)}</div>
  </div><div className="row"><button className="done" onClick={close}>Done</button></div></>;
}
