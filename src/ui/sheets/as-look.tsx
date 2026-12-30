import { useState, type ReactNode } from 'react';
import { sfx } from '../../audio/sfx';
import { MAX_PHOTOS } from '../../game/save';
import { store, useSave } from '../../store';
import { Pic, type SheetProps } from '../App';
import './as-look.css';

/** The photo from the dress house: one tap keeps it in her album. */
export default function LookPhoto({ w, close, props }: SheetProps): ReactNode {
  const { url } = props as { url: string }; const kept = useSave().album.includes(url); const [full, setFull] = useState(false);
  const keep = (): void => { const { album } = store.get(); if (kept) { sfx.undo(); store.set({ album: album.filter((q) => q !== url) }); } else if (album.length >= MAX_PHOTOS) { setFull(true); sfx.nope(); } else { store.set({ album: [...album, url] }); sfx.sparkle(); } };
  return <><h2>{kept ? 'In your album!' : full ? 'Your album is full' : 'Keep this photo?'}</h2><div className="aylook"><button aria-label="Keep this photo" aria-pressed={kept} onClick={keep}><img src={url} alt="" /><i><Pic n={kept ? 'heart' : 'save'} /></i></button></div><div className="row" style={{ justifyContent: 'center' }}>{full && !kept ? <button className="done" onClick={() => { close(); setTimeout(() => w.sheet('phone', { tab: 'camera' }), 60); }}>Open album</button> : <button className="done" onClick={close}>Done</button>}</div></>;
}
