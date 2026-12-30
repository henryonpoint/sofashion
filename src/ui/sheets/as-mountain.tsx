import { useState, type ReactNode } from 'react';
import { sfx } from '../../audio/sfx';
import { MAX_PHOTOS } from '../../game/save';
import { store, useSave } from '../../store';
import { Pic, type SheetProps } from '../App';
import './as-mountain.css';

/** From the mountains: photos to keep in the album, or, when all six frames at home are full, which painting makes room. */
export default function Mountain({ w, close, props }: SheetProps): ReactNode {
  const { urls = [], over } = props as { urls?: string[]; over?: (n: number) => void }; const { album, paintings } = useSave(); const [full, setFull] = useState(false); const kept = (u: string): boolean => album.includes(u);
  if (over) return <><h2>Which one makes room?</h2><div className="ammt six">{paintings.map((u, i) => <button key={i} aria-label={`Painting ${i + 1}`} onClick={() => { close(); over(i); }}><img src={u} alt="" /></button>)}</div><div className="row" style={{ justifyContent: 'center' }}><button className="soft" onClick={close}>Keep them all</button></div></>;
  const keep = (u: string): void => { const l = store.get().album; if (l.includes(u)) { sfx.undo(); store.set({ album: l.filter((q) => q !== u) }); return; } if (l.length >= MAX_PHOTOS) { setFull(true); sfx.nope(); return; } store.set({ album: [...l, u] }); sfx.sparkle(); };
  return <><h2>{urls.length > 1 ? 'Keep your favorites' : 'Keep this photo?'}</h2><div className="ammt">{urls.map((u) => <button key={u.slice(-60)} aria-label="Keep this photo" aria-pressed={kept(u)} onClick={() => keep(u)}><img src={u} alt="" /><i><Pic n={kept(u) ? 'heart' : 'save'} /></i></button>)}</div>{full && <p style={{ textAlign: 'center' }}>Your album is full.</p>}<div className="row" style={{ justifyContent: 'center' }}>{full && <button className="soft" onClick={() => { close(); setTimeout(() => w.sheet('phone', { tab: 'camera' }), 60); }}>Open album</button>}<button className="done" onClick={close}>Done</button></div></>;
}
