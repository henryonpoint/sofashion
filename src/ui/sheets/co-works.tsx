import { useState, type ReactNode } from 'react';
import { sfx } from '../../audio/sfx';
import { workItem } from '../../game/painting';
import { MAX_PHOTOS } from '../../game/save';
import { CLASS_NAME, type ClassId } from '../../game/works';
import { store, useSave } from '../../store';
import { sendHome } from '../../world/deliver';
import { Pic, type SheetProps } from '../App';
import './co-works.css';

/** A frame of hers that hangs, or waits in a box, in any of her homes. */
const there = (id: ClassId): boolean => Object.values(store.get().rooms).some((r) => r.items.some((i) => i.item === workItem(id) || i.pack?.some((q) => q.item === workItem(id))));
/** The two pictures beside a door in the Old Hall, large. One button puts a picture in her album, the other one sends it home in a frame. */
export default function MyWorks({ close, props }: SheetProps): ReactNode {
  const { ids } = props as { ids: ClassId[] }; const { works, framed, album } = useSave(); const [full, setFull] = useState(''); const [busy, setBusy] = useState(false);
  const keep = (u: string): void => { if (album.includes(u)) { sfx.undo(); store.set({ album: store.get().album.filter((q) => q !== u) }); return; } if (album.length >= MAX_PHOTOS) { setFull('Your album is full.'); sfx.nope(); return; } store.set({ album: [...store.get().album, u] }); sfx.sparkle(); };
  const home = async (id: ClassId): Promise<void> => {
    const u = works[id]; if (!u || busy) return; if (framed[id] === u && there(id)) { sfx.pop(); return; } setBusy(true); const was = framed[id]; store.set({ framed: { ...store.get().framed, [id]: u } }); // the picture first, so that no frame is ever empty
    const ok = there(id) || await sendHome(workItem(id), 0).catch(() => false); if (ok) { sfx.sparkle(); setFull(''); } else { const f = { ...store.get().framed }; if (was) f[id] = was; else delete f[id]; store.set({ framed: f }); sfx.nope(); setFull('The box at home is full.'); } setBusy(false);
  };
  return <><h2>{ids.length > 1 ? 'My work' : CLASS_NAME[ids[0]!]}</h2>
    <div className={`cow ${ids.length > 1 ? '' : 'one'}`}>{ids.map((id) => { const u = works[id]; if (!u) return null; const hangs = framed[id] === u && there(id); const kept = album.includes(u); return <figure key={id}><img src={u} alt={CLASS_NAME[id]} /><div>
      <button aria-label="Keep in album" aria-pressed={kept} onClick={() => keep(u)}><Pic n={kept ? 'heart' : 'save'} /></button><button aria-label={hangs ? 'It is at home' : 'Frame it for home'} aria-pressed={hangs} onClick={() => void home(id)}><Pic n={hangs ? 'co-framed' : 'home'} /></button></div></figure>; })}</div>
    {full && <p style={{ textAlign: 'center' }}>{full}</p>}<div className="row" style={{ justifyContent: 'center' }}><button className="done" onClick={close}>Done</button></div></>;
}
