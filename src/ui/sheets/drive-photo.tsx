import { useState, type ReactNode } from 'react';
import { sfx } from '../../audio/sfx';
import { MAX_PHOTOS } from '../../game/save';
import { store, useSave } from '../../store';
import type { SheetProps } from '../App';

/** A photo from the road: keep it in the album, or not. */
export default function DrivePhoto({ w, close, props }: SheetProps): ReactNode {
  const { url } = props as { url: string }; const album = useSave().album; const kept = album.includes(url); const [full, setFull] = useState(false);
  const keep = (): void => { if (kept) { close(); return; } if (album.length >= MAX_PHOTOS) { setFull(true); sfx.nope(); return; } store.set({ album: [...album, url] }); sfx.sparkle(); setTimeout(close, 500); };
  return <><h2>{kept ? 'In your album!' : 'Keep this photo?'}</h2><div style={{ display: 'grid', placeItems: 'center', flex: 1, minHeight: 0 }}><img src={url} alt="" style={{ height: 'clamp(150px,38vh,330px)', borderRadius: 16, rotate: '-2deg', boxShadow: '0 4px 0 #f2a3c2' }} /></div>{full && <p style={{ textAlign: 'center' }}>Your album is full.</p>}
    <div className="row" style={{ justifyContent: 'center' }}><button className="soft" onClick={close}>No, thanks</button>{full ? <button className="done" onClick={() => { close(); setTimeout(() => w.sheet('phone', { tab: 'camera' }), 60); }}>Open album</button> : <button className="done" onClick={keep}>Keep</button>}</div></>;
}
