import { useState, type ReactNode } from 'react';
import { sfx } from '../../audio/sfx';
import { MAX_PHOTOS } from '../../game/save';
import { store, useSave } from '../../store';
import { Pic, type SheetProps } from '../App';
import './mt-slopes.css';

/** From the ski mountain: photos to keep in the album. */
export default function Slopes({ w, close, props }: SheetProps): ReactNode {
  const { urls = [] } = props as { urls?: string[] }; const { album } = useSave(); const [full, setFull] = useState(false); const kept = (u: string): boolean => album.includes(u);
  const keep = (u: string): void => { const l = store.get().album; if (l.includes(u)) { sfx.undo(); store.set({ album: l.filter((q) => q !== u) }); return; } if (l.length >= MAX_PHOTOS) { setFull(true); sfx.nope(); return; } store.set({ album: [...l, u] }); sfx.sparkle(); };
  return <><h2>{urls.length > 1 ? 'Keep your favorites' : 'Keep this photo?'}</h2><div className="msph">{urls.map((u, i) => <button key={i} aria-label="Keep this photo" aria-pressed={kept(u)} onClick={() => keep(u)}><img src={u} alt="" /><i><Pic n={kept(u) ? 'heart' : 'save'} /></i></button>)}</div>{full && <p style={{ textAlign: 'center' }}>Your album is full.</p>}<div className="row" style={{ justifyContent: 'center' }}>{full && <button className="soft" onClick={() => { close(); setTimeout(() => w.sheet('phone', { tab: 'camera' }), 60); }}>Open album</button>}<button className="done" onClick={close}>Done</button></div></>;
}
