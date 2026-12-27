import { useEffect, useState, useSyncExternalStore, type ReactNode } from 'react';
import type { ArchCtl } from '../../places/fr-champs';
import type { Shape } from '../../world/france/fireworks';
import { Pic, type SheetProps } from '../App';
import './fr-arch.css';

const KINDS: [Shape, string, string][] = [['bloom', 'fc-bloom', 'Flower'], ['heart', 'fc-heart', 'Heart'], ['star', 'fc-star', 'Star'], ['willow', 'fc-willow', 'Gold rain'], ['flag', 'fc-flag', 'Flag colors']];
/** Fireworks over the arch: every button sends one up, the big one all of them. */
export default function Arch({ close, props }: SheetProps): ReactNode {
  const c = props as ArchCtl | undefined; useEffect(() => { if (!c) close(); return () => c?.stop(); }, [c, close]); return c ? <Sky c={c} /> : null;
}
function Sky({ c }: { c: ArchCtl }): ReactNode {
  const s = useSyncExternalStore(c.sub, c.get); const [last, set] = useState('');
  return <div className="fr-arch"><div className="row" role="group" aria-label="Fireworks">{KINDS.map(([k, pic, name]) => <button key={k} aria-label={name} className={last === k ? 'on' : ''} onClick={() => { set(k); c.fire(k); }}><Pic n={pic} /></button>)}</div>
    <button className="done" disabled={s.finale} onClick={() => c.finale()}><Pic n="fc-spark" />Grand finale</button></div>;
}
