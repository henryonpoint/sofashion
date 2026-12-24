import type { ReactNode } from 'react';
import { sfx } from '../../audio/sfx';
import type { SheetProps } from '../App';
import { Pic } from '../App';
import { TRAVEL } from '../../data/travel';

export default function MapSheet({ w, close }: SheetProps): ReactNode {
  const here = w.place?.def.id;
  return <><h2>Where to?</h2><div className="opts"><div className="grid">{TRAVEL.map((p) => <button key={p.to} aria-pressed={here === p.to} onClick={() => { sfx.pop(); close(); if (here !== p.to) void w.go(p.to); }}><i className="big"><Pic n={p.icon} /></i><span>{p.name}</span></button>)}</div></div></>;
}
