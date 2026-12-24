import type { ReactNode } from 'react';
import { sfx } from '../../audio/sfx';
import type { SheetProps } from '../App';
import { Pic } from '../App';
import { TRAVEL } from '../../data/travel';
import { myHomes } from '../../game/homes';
import { useSave } from '../../store';

export default function MapSheet({ w, close }: SheetProps): ReactNode {
  const here = w.place?.def.id; const homes = myHomes(useSave()).filter((h) => h.id !== 'home').map((h) => ({ to: h.id, name: h.name, icon: h.icon })); const list = [...TRAVEL.slice(0, 1), ...homes, ...TRAVEL.slice(1)];
  return <><h2>Where to?</h2><div className="opts"><div className="grid">{list.map((p) => <button key={p.to} aria-pressed={here === p.to} onClick={() => { sfx.pop(); close(); if (here !== p.to) void w.go(p.to); }}><i className="big"><Pic n={p.icon} /></i><span>{p.name}</span></button>)}</div></div></>;
}
