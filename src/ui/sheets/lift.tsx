import { useEffect, useRef, useState, type ReactNode } from 'react';
import { sfx } from '../../audio/sfx';
import { DESKS, FLOORS, levelOf } from '../../game/work';
import { useSave } from '../../store';
import { Pic, type SheetProps } from '../App';
import './lift.css';

/** The panel inside the elevator: one round button for each floor she can go to, and how many stars the next one needs. */
export default function Lift({ close, props }: SheetProps): ReactNode {
  const { here, pick, leave } = props as { here: string; pick: (id: string) => void; leave: () => void };
  const s = useSave(); const level = levelOf(s.work, s.free); const [no, setNo] = useState(''); const done = useRef(false); const at = useRef(0);
  // Closing the panel without choosing a floor lets her out again.
  useEffect(() => { at.current++; const n = at.current; return () => { setTimeout(() => { if (!done.current && n === at.current) leave(); }, 0); }; }, []); // eslint-disable-line
  const press = (id: string, open: boolean): void => { if (!open) { sfx.nope(); setNo(''); setTimeout(() => setNo(id), 20); return; } done.current = true; close(); pick(id); };
  return <><h2>Which floor?</h2><div className="opts"><div className="lift-panel">{[...FLOORS].reverse().map((f) => {
    const need = f.desk === undefined ? 0 : DESKS[f.desk]!.need; const open = f.desk === undefined || f.desk <= level; if (f.desk !== undefined && f.desk > level + 1) return null;
    return <button key={f.id} className={`${here === f.id ? 'here' : ''} ${open ? '' : 'shut-floor'} ${no === f.id ? 'no' : ''}`} aria-label={open ? f.name : `${f.name}: ${need - s.work} more stars at work`} onClick={() => press(f.id, open)}>
      <span className="lift-pic"><Pic n={f.icon} />{!open && <em><Pic n="k-lock" /></em>}</span><b>{f.name}</b>{!open && <span className="lift-stars">{Array.from({ length: need }, (_, i) => <i key={i} className={i < s.work ? 'on' : ''}><Pic n="star" /></i>)}</span>}
    </button>;
  })}</div></div></>;
}
