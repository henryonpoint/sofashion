import { useEffect, useState, useSyncExternalStore, type ReactNode } from 'react';
import { sfx } from '../../audio/sfx';
import { MAX_PHOTOS } from '../../game/save';
import { BACKS, EXTRAS, type BoothGame } from '../../places/mallup';
import { store } from '../../store';
import { Pic, type SheetProps } from '../App';
import { download } from '../Camera';
import { WearThumb } from '../Thumb';
import './mall.css';

/** The photo booth: a color behind her, something silly to wear, three flashes, and a strip for the album. */
export default function Booth({ w, close, props }: SheetProps): ReactNode {
  const g = props as BoothGame | undefined; useEffect(() => { if (!g) close(); return () => g?.stop(); }, [g, close]); return g ? <Inside g={g} w={w} close={close} /> : null;
}
function Inside({ g, w, close }: { g: BoothGame; w: SheetProps['w']; close: () => void }): ReactNode {
  const s = useSyncExternalStore(g.s.sub, g.s.get); const [kept, setKept] = useState(false); const [full, setFull] = useState(false); useEffect(() => { setKept(false); setFull(false); }, [s.strip]);
  const keep = (): void => { if (!s.strip || kept) return; const l = store.get().album; if (l.length >= MAX_PHOTOS) { setFull(true); sfx.nope(); return; } store.set({ album: [...l, s.strip] }); setKept(true); sfx.sparkle(); };
  if (s.strip) return <><h2>{kept ? 'In your album!' : 'So cute!'}</h2><div className="ml-mid">{full ? <p className="ml-full">Your album is full.</p> : <img className="ml-strip" src={s.strip} alt="Your photo strip" />}</div><div className="row">{full ? <button className="done" onClick={() => { close(); setTimeout(() => w.sheet('phone', { tab: 'camera' }), 60); }}>Open album</button> : <button className="done" disabled={kept} onClick={keep}>Keep it</button>}<button className="soft" onClick={() => { sfx.pop(); g.again(); }}>Again</button><button className="soft" aria-label="Download" onClick={() => { sfx.tap(); download(s.strip!); }}><Pic n="save" /></button></div></>;
  if (s.count) return <><h2>Smile!</h2><div className="ml-mid"><span key={s.count} className="ml-count">{s.count}</span></div></>;
  return <><h2>Photo booth</h2><div className="ml-mid"><div className="ml-cols">{BACKS.map((c, i) => <button key={c} aria-label={`Background ${i + 1}`} aria-pressed={s.back === i} style={{ background: c }} onClick={() => g.back(i)} />)}</div><div className="ml-extras">{EXTRAS.map((e) => <button key={e.id} aria-label={e.id.replace(/-/g, ' ')} aria-pressed={s.on.includes(e.id)} onClick={() => g.wear(e.id)}><WearThumb id={e.id} /></button>)}</div></div>
    <div className="row"><button className="done" onClick={() => g.shoot()}>Take photos</button></div></>;
}
