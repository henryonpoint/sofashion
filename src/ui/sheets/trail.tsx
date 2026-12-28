import type { ReactNode } from 'react';
import { sfx } from '../../audio/sfx';
import { SPOTS } from '../../world/ride/map';
import type { Trail } from '../../world/ride/trail';
import type { SheetProps } from '../App';
import { Pic } from '../App';

/** Where to? The horse knows the way. */
export default function TrailSheet({ close, props }: SheetProps): ReactNode {
  const { t } = props as { t: Trail };
  return <><h2>Ride to</h2><div className="opts"><div className="grid">{SPOTS.map((s) => <button key={s.id} aria-pressed={t.way?.to === s} onClick={() => { sfx.pop(); t.goTo(s); close(); }}><i className="big"><Pic n={s.icon} /></i><span>{s.name}</span></button>)}</div></div></>;
}
