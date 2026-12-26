import { useEffect, useState, useSyncExternalStore, type ReactNode } from 'react';
import { sfx } from '../../audio/sfx';
import { WEAR_STYLES } from '../../game/closet';
import { BALLOON, SHOW, type BalloonGame, type MallGame, type PianoGame, type ShowGame } from '../../places/mall';
import { useSave } from '../../store';
import type { Pose } from '../../view/poses';
import { Pic, type SheetProps } from '../App';
import './mall.css';

/** The panels of the atrium: the fashion show, the floor piano and the balloon cart. */
export default function MallFun({ close, props }: SheetProps): ReactNode {
  const g = props as MallGame | undefined; useEffect(() => { if (!g) close(); return () => g?.stop(); }, [g, close]); if (!g) return null;
  return g.game === 'show' ? <Show g={g} close={close} /> : g.game === 'piano' ? <Piano g={g} close={close} /> : <Balloon g={g} close={close} />;
}
const POSES: [Pose, string, string][] = [['wave', 'hand', 'Wave'], ['cheer', 'star', 'Cheer'], ['dance', 's-dance', 'Dance'], ['laugh', 'laugh', 'Laugh'], ['model', 'crown', 'Pose']];
function Show({ g, close }: { g: ShowGame; close: () => void }): ReactNode {
  const s = useSyncExternalStore(g.s.sub, g.s.get);
  if (s.phase === 'end') return <><h2>Bravo!</h2><div className="ml-mid"><div className="ml-prize"><Pic n="coin" /><b>{s.coins}</b><Pic n="star" /><b>1</b></div></div><div className="row"><button className="done" onClick={() => { sfx.tap(); g.again(); }}>Again</button><button className="soft" onClick={() => { sfx.tap(); close(); }}>All done</button></div></>;
  const dots = <span className="ml-dots" role="img" aria-label={`Look ${s.look + 1} of ${SHOW.looks}`}>{Array.from({ length: SHOW.looks }, (_, i) => <i key={i} className={i <= s.look ? 'on' : ''} />)}</span>;
  if (s.phase === 'pose') return <><h2>Strike a pose {dots}</h2><div className="ml-mid ml-five">{POSES.map(([p, n, name]) => <button key={p} aria-label={name} onClick={() => g.pose(p)}><Pic n={n} /></button>)}</div><div className="row"><button className="done" disabled={s.poses < SHOW.poses} onClick={() => { sfx.tap(); g.next(); }}>{s.look + 1 < SHOW.looks ? 'Next look' : 'Take a bow'}</button></div></>;
  return <><h2>Pick a look {dots}</h2><div className={`ml-mid ml-three${s.phase === 'walk' ? ' off' : ''}`}>{s.styles.map((id) => <button key={id} disabled={s.phase === 'walk'} onClick={() => g.pick(id)}><Pic n={`s-${id}`} /><b>{WEAR_STYLES.find((q) => q.id === id)?.name}</b></button>)}</div></>;
}
function Piano({ g, close }: { g: PianoGame; close: () => void }): ReactNode {
  const s = useSyncExternalStore(g.s.sub, g.s.get);
  return <><h2>Floor piano</h2><div className="ml-mid ml-keys">{Array.from({ length: 10 }, (_, i) => <button key={i} aria-label={`Key ${i + 1}`} className={`k${i % 7}`} onPointerDown={(e) => { e.preventDefault(); g.key(i); }} onClick={(e) => { if (e.detail === 0) g.key(i); }} />)}</div><div className="row"><button className="done" disabled={s.song} onClick={() => g.song()}>Dance a song</button><button className="soft" onClick={() => { sfx.tap(); close(); }}>All done</button></div></>;
}
const SHAPE = ['<circle cx="16" cy="14" r="11"/>', '<path d="M16 28C-1 17 3 4 10 4c4 0 6 3 6 5 0-2 2-5 6-5 7 0 11 13-6 24z"/>', '<path d="m16 2 4 9 10 1-7.500 6.500 2.300 9.800L16 23l-8.800 5.300 2.300-9.800L2 12l10-1z"/>'];
function Balloon({ g, close }: { g: BalloonGame; close: () => void }): ReactNode {
  const [n, setN] = useState(0); const [c, setC] = useState<string>(BALLOON.cols[0]); const free = useSave().free;
  return <><h2>Balloons</h2><div className="ml-mid"><div className="ml-three small">{BALLOON.shapes.map((name, i) => <button key={name} aria-label={name} aria-pressed={n === i} onClick={() => { sfx.tap(); setN(i); }}><span className="pic" dangerouslySetInnerHTML={{ __html: `<svg viewBox="0 0 32 32" fill="${c}">${SHAPE[i]}</svg>` }} /><b>{i && !free ? <><Pic n="coin" />{BALLOON.price}</> : 'Free'}</b></button>)}</div>
    <div className="ml-cols">{BALLOON.cols.map((k, i) => <button key={k} aria-label={`Color ${i + 1}`} aria-pressed={c === k} style={{ background: k }} onClick={() => { sfx.tap(); setC(k); }} />)}</div></div>
    <div className="row"><button className="done" onClick={() => { g.take(n, c); close(); }}>Take it</button></div></>;
}
