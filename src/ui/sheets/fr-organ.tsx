import { useEffect, useSyncExternalStore, type ReactNode } from 'react';
import { KEYS, type Organ } from '../../world/france/versailles';
import { Pic, type SheetProps } from '../App';
import './fr-organ.css';

const NAMES = ['Pink', 'Orange', 'Yellow', 'Green', 'Teal', 'Blue', 'Purple', 'Lilac'];
/** The water organ: every key is a fountain. A finger may slide across them, and nothing can sound wrong. */
export default function FrOrgan({ close, props }: SheetProps): ReactNode {
  const g = props as Organ | undefined; useEffect(() => { if (!g) close(); return () => g?.stop(); }, [g, close]); return g ? <Keys g={g} close={close} /> : null;
}
function Keys({ g, close }: { g: Organ; close: () => void }): ReactNode {
  const s = useSyncExternalStore(g.s.sub, g.s.get); const under = (e: { clientX: number; clientY: number }): number => { const b = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>('[data-key]'); return b ? Number(b.dataset.key) : -1; }; let last = -1;
  return <div className="organ">
    <div className="organ-keys" onPointerDown={(e) => { last = under(e); if (last >= 0) g.key(last); }} onPointerMove={(e) => { if (!e.buttons) return; const i = under(e); if (i >= 0 && i !== last) g.key(i); if (i >= 0) last = i; }}>
      {KEYS.map((c, i) => <button key={c} data-key={i} className={s.on === i ? 'on' : ''} style={{ ['--c' as string]: c }} aria-label={`${NAMES[i]} fountain`} onClick={(e) => { if (!e.detail) g.key(i); }}><i key={s.on === i ? s.n : -1} /></button>)}
    </div>
    <div className="organ-row"><button className="soft" disabled={s.show} onClick={() => g.show()}><Pic n="fh-organ" />Water show</button><button className="done" onClick={close}>Done</button></div>
  </div>;
}
