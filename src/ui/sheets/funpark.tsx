import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { sfx } from '../../audio/sfx';
import { MAX_PHOTOS } from '../../game/save';
import { store, useSave } from '../../store';
import type { FunCard, Park } from '../../world/rides';
import { Pic, type SheetProps } from '../App';
import { download } from '../Camera';
import { ItemThumb, WearThumb } from '../Thumb';

/** Prizes, ride photos and the glitter bar of the amusement park. */
export default function Funpark({ w, close, props }: SheetProps): ReactNode {
  const p = props as Park | undefined; useEffect(() => { if (!p) close(); }, [p, close]); return p ? <Card p={p} w={w} close={close} /> : null;
}
function Card({ p, w, close }: { p: Park; w: SheetProps['w']; close: () => void }): ReactNode { const { c } = useSyncExternalStore(p.card.sub, p.card.get); return !c ? null : c.kind === 'prize' ? <Prize c={c} close={close} /> : c.kind === 'photo' ? <Photo url={c.url} w={w} close={close} /> : <Glitter close={close} />; }
/** Three nice things on the counter. However it closes, the one with the pink edge is hers. */
function Prize({ c, close }: { c: Extract<FunCard, { kind: 'prize' }>; close: () => void }): ReactNode {
  const [on, set] = useState(c.ids[0]!); const at = useRef(on); at.current = on; const here = useRef(false); useEffect(() => { here.current = true; return () => { here.current = false; setTimeout(() => { if (!here.current) c.take(at.current); }, 60); }; }, [c]); return <><h2>Pick a prize!</h2><div className="fpk">{c.ids.map((i) => <button key={i} aria-label={i.replace(/^item:(own-|kid-)?/, '').replace(/-/g, ' ')} aria-pressed={on === i} onClick={() => { sfx.pop(); set(i); }}>{i.startsWith('item:') ? <ItemThumb id={i.slice(5)} /> : <WearThumb id={i} />}</button>)}</div><div className="row"><button className="done" onClick={close}>Take it</button></div></>;
}
function Photo({ url, w, close }: { url: string; w: SheetProps['w']; close: () => void }): ReactNode {
  const [kept, setKept] = useState(false); const [full, setFull] = useState(false); const keep = (): void => { const l = store.get().album; if (l.length >= MAX_PHOTOS) { setFull(true); sfx.nope(); return; } store.set({ album: [...l, url] }); setKept(true); sfx.sparkle(); };
  return <><h2>{full ? 'Your album is full' : kept ? 'In your album!' : 'What a photo!'}</h2><div className="fpk"><img src={url} alt="Your photo" /></div><div className="row">{full ? <button className="done" onClick={() => { close(); setTimeout(() => w.sheet('phone', { tab: 'camera' }), 60); }}>Open album</button> : <button className="done" onClick={kept ? close : keep}>{kept ? 'All done' : 'Keep it'}</button>}<button className="soft" aria-label="Download" onClick={() => { sfx.tap(); download(url); }}><Pic n="save" /></button></div></>;
}
const BITS = [[0, 'fp-none'], [1, 'heart'], [2, 'star'], [3, 'fp-gem'], [5, 'fp-bow'], [6, 'fp-flower'], [8, 'fp-gold'], [9, 'fp-fly'], [10, 'fp-glitter']] as const;
/** Sparkle for her cheeks, on her at once and free. */
function Glitter({ close }: { close: () => void }): ReactNode { useSave(); const { look } = store; return <><h2>Glitter bar</h2><div className="fpk small">{BITS.map(([n, pic]) => <button key={n} aria-label={!n ? 'Nothing' : pic.replace('fp-', '')} aria-pressed={look.sticker === n} onClick={() => { sfx.sparkle(); store.wear({ ...look, sticker: n }); }}><Pic n={pic} /></button>)}</div><div className="row"><button className="done" onClick={close}>All done</button></div></>; }
