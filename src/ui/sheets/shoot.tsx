import { useEffect, useRef, useState, type ReactNode } from 'react';
import { sfx } from '../../audio/sfx';
import { BACKS, hearts, LIGHTS, newMood, STANCES, type Mood } from '../../game/shoot';
import { jobDone } from '../../world/jobs';
import { Pic, type SheetProps } from '../App';
import './shoot.css';

export interface ShootProps { set: (m: Mood) => void; snap: (m: Mood) => string; shapes: string[]; done: (hearts: number) => void }
const SHOTS = 3;
/** Photo director: three pictures. The mood board asks for a look; every picture is a good one. */
export default function Shoot({ close, props }: SheetProps): ReactNode {
  const { set, snap, shapes, done } = props as ShootProps; const [want, setWant] = useState<Mood>(() => newMood(null)); const [m, setM] = useState<Mood>(() => newMood(want)); const [shots, setShots] = useState<{ src: string; n: number }[]>([]); const busy = useRef(false); const [flash, setFlash] = useState(0);
  useEffect(() => { set(m); }, [m, set]);
  const choose = (q: Partial<Mood>): void => { const k = { ...m, ...q }; if (hearts(k, want) > hearts(m, want)) sfx.sparkle(); else sfx.tap(); setM(k); };
  const shoot = (): void => { if (busy.current) return; busy.current = true; sfx.snip(); setFlash(flash + 1); const n = hearts(m, want); const l = [...shots, { src: snap(m), n }]; setShots(l); setTimeout(() => { if (n) sfx.star(); else sfx.pop(); }, 180); if (l.length < SHOTS) setTimeout(() => { setWant(newMood(want)); busy.current = false; }, 900); else setTimeout(() => { sfx.coin(); jobDone('shoot', l.reduce((a, s) => a + s.n, 0)); }, 800); };
  if (shots.length === SHOTS) { const all = shots.reduce((a, s) => a + s.n, 0); return <><h2>What a shoot!</h2><div className="opts shoot-end"><div className="strip">{shots.map((s, i) => <figure key={i} style={{ rotate: `${[-4, 2, 5][i]}deg` }}><img src={s.src} alt={`Photo ${i + 1}`} /><Hearts n={s.n} /></figure>)}</div></div><div className="row"><button className="done" onClick={() => { sfx.pop(); close(); done(all); }}>Bravo!</button></div></>; }
  const rows: [string, 'light' | 'back' | 'pose', ReactNode[]][] = [
    ['Light', 'light', LIGHTS.map((l) => <i key={l.id} className="bulb" style={{ background: `radial-gradient(circle,#fff 15%,${l.c} 60%)` }} />)], ['Backdrop', 'back', BACKS.map((c) => <i key={c} className="roll" style={{ background: c }} />)], ['Pose', 'pose', shapes.map((s, i) => <img key={i} src={s} alt="" />)],
  ];
  return <><h2>{`Photo ${shots.length + 1} of ${SHOTS}`}</h2><div className="opts shoot"><div className="mood" aria-label="Mood board"><i className="pin" /><div key={shots.length} style={{ background: `radial-gradient(circle at 50% 30%,#ffffffcc,transparent 62%),${BACKS[want.back]}` }}><img src={shapes[want.pose]} alt={STANCES[want.pose]} /></div><span><i className="bulb" style={{ background: `radial-gradient(circle,#fff 15%,${LIGHTS[want.light]!.c} 60%)` }} /><Hearts n={hearts(m, want)} /></span></div>
    <div className="knobs">{rows.map(([name, k, l]) => <div key={k} role="group" aria-label={name}>{l.map((x, i) => <button key={i} aria-label={`${name} ${i + 1}`} aria-pressed={m[k] === i} onClick={() => choose({ [k]: i })}>{x}</button>)}</div>)}</div>
  </div><div className="row"><button className="done shutter" onClick={shoot}><Pic n="k-camera" />Click!</button></div>{flash > 0 && <i key={flash} className="shoot-flash" />}</>;
}
const Hearts = ({ n }: { n: number }): ReactNode => <b className="hearts" aria-label={`${n} of 3 hearts`}>{[0, 1, 2].map((i) => <i key={i} className={i < n ? 'on' : ''}><Pic n="heart" /></i>)}</b>;
