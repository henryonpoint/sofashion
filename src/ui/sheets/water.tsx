import { useState, type CSSProperties, type ReactNode } from 'react';
import { sfx } from '../../audio/sfx';
import type { Worn } from '../../game/outfit';
import { MAX_PHOTOS } from '../../game/save';
import { drinkName, FRUITS } from '../../game/slides';
import { store, useSave } from '../../store';
import { Pic, type SheetProps } from '../App';
import { download } from '../Camera';
import './water.css';

interface Suited { which: Worn; on: boolean; own: boolean }
export type WaterSheet =
  | { kind: 'photo'; url: string }
  | { kind: 'rings'; rings: { id: string; name: string; pic: string }[]; pick(n: number): void }
  | { kind: 'juice'; mix(l: number[]): void; done(l: number[]): void }
  | { kind: 'food'; list: { id: string; name: string; pic: string; price: number }[]; buy(id: string): void }
  | { kind: 'suit'; now(): Suited; list: { id: string; col: number; name: string; c: string[]; stripes?: boolean; own: boolean }[]; wear(o: Worn | null): void }
  | { kind: 'shop'; list: { id: string; name: string; pic: string; price: number; cols?: string[]; own: boolean }[]; buy(id: string, col: number): Promise<'home' | 'full' | 'worn' | 'poor'> };

const Price = ({ n }: { n: number }): ReactNode => (n ? <span className="wt-price">{n}<Pic n="coin" /></span> : <span className="wt-price">Free</span>);
/** Everything one chooses at the water park: rings, juice, snacks, swimwear, the shop, and the photo from a slide. */
export default function Water({ w, close, props }: SheetProps): ReactNode {
  const s = props as WaterSheet; useSave(); if (!s) return null;
  if (s.kind === 'photo') return <Photo url={s.url} w={w} close={close} />;
  if (s.kind === 'rings') return <><h2>Pick a ring</h2><div className="wt-body wt-six">{s.rings.map((r, i) => <button key={r.id} onClick={() => { sfx.pop(); close(); s.pick(i); }}><Pic n={r.pic} />{r.name}</button>)}</div></>;
  if (s.kind === 'food') return <><h2>Snack stand</h2><div className="wt-body wt-four">{s.list.map((f) => <button key={f.id} disabled={store.get().coins < f.price} onClick={() => { close(); s.buy(f.id); }}><Pic n={f.pic} />{f.name}<Price n={f.price} /></button>)}</div></>;
  if (s.kind === 'juice') return <Juice s={s} close={close} />;
  if (s.kind === 'suit') return <Suit s={s} close={close} />;
  return <Shop s={s} />;
}
function Photo({ url, w, close }: { url: string; w: SheetProps['w']; close: () => void }): ReactNode {
  const [kept, setKept] = useState(() => store.get().album.includes(url)); const [full, setFull] = useState(false); const keep = (): void => { const l = store.get().album; if (l.length >= MAX_PHOTOS) { setFull(true); sfx.nope(); return; } store.set({ album: [...l, url] }); setKept(true); sfx.sparkle(); };
  return <><h2>{kept ? 'In your album!' : 'Splash photo'}</h2><div className="wt-body wt-mid">{full ? <p>Your album is full.</p> : <img src={url} alt="You on the slide" />}</div><div className="row wt-row">{full ? <button className="done" onClick={() => { close(); setTimeout(() => w.sheet('phone', { tab: 'camera' }), 60); }}>Open album</button> : <button className="done" disabled={kept} onClick={keep}>Keep it</button>}<button className="soft" aria-label="Download" onClick={() => { sfx.tap(); download(url); }}><Pic n="save" /></button></div></>;
}
function Juice({ s, close }: { s: Extract<WaterSheet, { kind: 'juice' }>; close: () => void }): ReactNode {
  const [l, set] = useState<number[]>([]); const put = (n: number[]): void => { set(n); s.mix(n); };
  return <><h2>{l.length ? drinkName(l) : 'Mix a juice'}</h2><div className="wt-body wt-four wt-fruit">{FRUITS.map((f, i) => <button key={f.id} disabled={l.length > 2} style={{ '--c': f.c } as CSSProperties} onClick={() => { sfx.drop(); put([...l, i]); }}><i />{f.name}</button>)}</div><div className="row wt-row"><button className="done" disabled={!l.length} onClick={() => { close(); s.done(l); }}>Drink it</button><button className="soft" disabled={!l.length} onClick={() => { sfx.undo(); put([]); }}>Start over</button></div></>;
}
function Suit({ s, close }: { s: Extract<WaterSheet, { kind: 'suit' }>; close: () => void }): ReactNode {
  const [, again] = useState(0); const n = s.now(); const wear = (o: Worn | null): void => { s.wear(o); again((x) => x + 1); };
  return <><h2>Swimwear</h2><div className="wt-body wt-suits">{n.own ? <p>You came in your own swimsuit.</p> : s.list.map((g) => <button key={`${g.id}${g.col}`} aria-pressed={n.on && n.which.id === g.id && n.which.col === g.col} aria-label={`${g.name}, color ${g.col + 1}`} onClick={() => wear({ id: g.id, col: g.col })}><i style={{ background: g.stripes ? `linear-gradient(transparent 62%, ${g.c[1]} 62%), repeating-linear-gradient(${g.c[0]} 0 4px, ${g.c[1]} 4px 8px)` : `linear-gradient(${g.c[0]} 62%, ${g.c[1] ?? g.c[0]} 62%)` }} />{g.own ? 'Yours' : 'Free loan'}</button>)}</div><div className="row wt-row"><button className="done" onClick={() => { sfx.pop(); close(); }}>Ready</button><button className="soft" disabled={!n.on} onClick={() => { wear(null); close(); }}>My clothes</button></div></>;
}
function Shop({ s }: { s: Extract<WaterSheet, { kind: 'shop' }> }): ReactNode {
  const [i, pick] = useState(0); const [col, setCol] = useState(0); const [said, say] = useState(''); const it = s.list[i]!; const buy = async (): Promise<void> => { const r = await s.buy(it.id, col); say({ home: 'On its way home!', full: 'No room at home', worn: 'Looks great!', poor: 'Not enough coins' }[r]); };
  return <><h2>{said || 'Pool shop'}</h2><div className="wt-body wt-four">{s.list.map((g, n) => <button key={g.id} aria-pressed={n === i} onClick={() => { sfx.tap(); pick(n); setCol(0); say(''); }}><Pic n={g.pic} />{g.name}{store.has(g.price && g.cols ? `item:${g.id}` : g.id, g.price) ? <span className="wt-price">{g.price ? 'Yours' : 'Free'}</span> : <Price n={g.price} />}</button>)}</div>
    <div className="row wt-row">{it.cols && <div className="wt-dots">{it.cols.map((c, n) => <button key={c + String(n)} aria-label={`Color ${n + 1}`} aria-pressed={col === n} style={{ background: c }} onClick={() => { sfx.tap(); setCol(n); }} />)}</div>}<button className="done" onClick={() => void buy()}>{it.cols ? 'Send home' : 'Put on'}</button></div></>;
}
