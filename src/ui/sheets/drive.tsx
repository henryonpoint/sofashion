import type { ReactNode } from 'react';
import { sfx } from '../../audio/sfx';
import type { Driving } from '../../world/drive';
import type { SheetProps } from '../App';
import { Pic } from '../App';

/** Where to? One tap and the car finds the way by itself. */
export default function DriveSheet({ close, props }: SheetProps): ReactNode {
  const { d } = props as { d: Driving };
  return <><h2>Drive me to</h2><div className="opts"><div className="grid">{d.map.stops.map((s) => <button key={s.id} aria-pressed={d.way?.to === s} onClick={() => { sfx.pop(); d.goTo(s); close(); }}><i className="big"><Pic n={s.icon} /></i><span>{s.name}</span></button>)}</div></div></>;
}
