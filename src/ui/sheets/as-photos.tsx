import { useState, type ReactNode } from 'react';
import { sfx } from '../../audio/sfx';
import { MAX_PHOTOS } from '../../game/save';
import { store, useSave } from '../../store';
import { Pic, type SheetProps } from '../App';
import './as-photos.css';

/** The photos from the ferry, the light show and the island: tap the ones to keep in the album. */
export default function BayPhotos({ w, close, props }: SheetProps): ReactNode {
  const { urls } = props as { urls: string[] }; const album = useSave().album; const [full, setFull] = useState(false); const kept = (u: string): boolean => album.includes(u);
  const keep = (u: string): void => { if (kept(u)) { sfx.undo(); store.set({ album: store.get().album.filter((q) => q !== u) }); return; } if (store.get().album.length >= MAX_PHOTOS) { setFull(true); sfx.nope(); return; } store.set({ album: [...store.get().album, u] }); sfx.sparkle(); };
  return <><h2>{urls.length > 1 ? 'Keep your favorites' : kept(urls[0]!) ? 'In your album!' : 'Keep this photo?'}</h2><div className={`asph ${urls.length > 1 ? '' : 'one'}`}>{urls.map((u) => <button key={u.slice(-60)} aria-label="Keep this photo" aria-pressed={kept(u)} onClick={() => keep(u)}><img src={u} alt="" /><i><Pic n={kept(u) ? 'heart' : 'save'} /></i></button>)}</div>{full && <p style={{ textAlign: 'center' }}>Your album is full.</p>}<div className="row" style={{ justifyContent: 'center' }}>{full ? <button className="done" onClick={() => { close(); setTimeout(() => w.sheet('phone', { tab: 'camera' }), 60); }}>Open album</button> : <button className="done" onClick={close}>Done</button>}</div></>;
}
