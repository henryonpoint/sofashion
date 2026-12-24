import { useEffect, type ReactNode } from 'react';
import { cropOf } from '../../game/farm';
import type { SeedCtl } from '../../places/cottage';
import type { SheetProps } from '../App';
import { cropArt } from '../art/farm';
import { Draw } from './cafemenu';
import './cafe.css';
import './farm.css';

/** What to plant: the four things that grow in this season. */
export default function Seeds({ close, props }: SheetProps): ReactNode {
  const ctl = props as SeedCtl | undefined; useEffect(() => { if (!ctl) close(); }, [ctl, close]); if (!ctl) return null;
  return <><h2>Plant something</h2><div className="opts"><div className="farm-crates seeds">{ctl.crops.map((id) => <button key={id} aria-label={cropOf(id).name} title={cropOf(id).name} onClick={() => { close(); ctl.pick(id); }}><Draw s={cropArt(id)} /></button>)}</div></div></>;
}
